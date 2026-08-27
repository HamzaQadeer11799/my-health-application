import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DailyBatch } from '@common/database/entities/daily-batch.entity';
import { VitalSample } from '@common/database/entities/vital-sample.entity';
import { StepMinute } from '@common/database/entities/step-minute.entity';
import { SleepSegment } from '@common/database/entities/sleep-segment.entity';
import { AnomalyDetectionService } from '@modules/anomaly-detection/anomaly-detection.service';
import { BaselineService } from '@modules/baseline/baseline.service';
import { Inject } from '@nestjs/common';
import { ILogger } from '@common/logger/logger.interface';
import { ParameterEnum } from '@common/database/entities/enums';
import { CacheService } from '@common/cache/cache.service';

@Processor('parse_daily_batch')
export class ParseDailyBatchProcessor extends WorkerHost {
  constructor(
    @InjectRepository(DailyBatch)
    private readonly batchRepo: Repository<DailyBatch>,
    @InjectRepository(VitalSample)
    private readonly sampleRepo: Repository<VitalSample>,
    @InjectRepository(StepMinute)
    private readonly stepRepo: Repository<StepMinute>,
    @InjectRepository(SleepSegment)
    private readonly sleepRepo: Repository<SleepSegment>,
    private readonly anomalyService: AnomalyDetectionService,
    private readonly baselineService: BaselineService,
    private readonly cacheService: CacheService,
    @Inject('LOGGER_SERVICE') private readonly logger: ILogger,
  ) {
    super();
  }

  @OnWorkerEvent('ready')
  onReady() {
    console.log('✅ Worker ready for queue parse_daily_batch');
  }

  @OnWorkerEvent('active')
  onActive(job: Job) {
    console.log(`▶️ Started job ${job.id}`);
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job) {
    console.log(`✅ Job ${job.id} completed`);
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job, err: Error) {
    console.error(`❌ Job ${job.id} failed:`, err);
  }

  // 👇 This replaces @Process()
  async process(job: Job<{ batchId: string }>): Promise<void> {
    try {
      const { batchId } = job.data;
      const batch = await this.batchRepo.findOne({ where: { id: batchId } });
      if (!batch) throw new Error(`Batch not found: ${batchId}`);

      const raw = batch.rawJson;

      // --- Helper to insert parameterized samples (heartRate, spo2, etc.)
      const insertVitals = async (param: string, repo: any) => {
        this.logger.log(`Processing parameter: ${param}`);

        const readings = raw[param];
        if (!Array.isArray(readings)) {
          this.logger.warn(`⚠️ ${param} is not an array or missing for batch ${batch.id}`);
          return;
        }

        const inserts = readings
          .filter((r) => r.ts && !isNaN(new Date(r.ts as string).getTime()))
          .map((r) => ({
            userId: batch.userId,
            user: { id: batch.userId },
            productId: batch.productId,
            batchId: batch.id,
            parameter: param,
            value: Number(r.value),
            recordedAt: new Date(r.ts as string),
          }));

        if (inserts.length > 0) {
          await repo.save(inserts);
          this.logger.log(`✅ Saved ${inserts.length} ${param} records for batch ${batch.id}`);
        } else {
          this.logger.warn(`⚠️ No valid ${param} timestamps found for batch ${batch.id}`);
        }
      };

      // 🩺 Vitals (Heart rate, SpO₂, Respiratory rate)
      const vitalParams = [
        ParameterEnum.HEART_RATE,
        ParameterEnum.RESPIRATORY_RATE,
        ParameterEnum.SPO2,
        ParameterEnum.RESTING_HEART_RATE,
        ParameterEnum.HEART_RATE_VARIABILITY,
        ParameterEnum.TEMPERATURE,
      ];

      // Iterate and insert only for arrays that exist (avoid redundant checks)
      for (const param of vitalParams) {
        if (Array.isArray(raw[param])) {
          await insertVitals(param, this.sampleRepo);
        }
      }

      // 🚶 Steps
      if (Array.isArray(raw.steps)) {
        const items = raw.steps
          .filter((s) => s.ts && !isNaN(new Date(s.ts as string).getTime()))
          .map((s) => ({
            batchId: batch.id,
            userId: batch.userId,
            value: Number(s.value),
            user: {
              id: batch.userId,
            },
            recordedAt: new Date(s.ts as string),
          }));

        if (items.length > 0) await this.stepRepo.save(items);
      }

      // 💤 Sleep
      if (Array.isArray(raw.sleep)) {
        const items = raw.sleep
          .filter((s) => s.startTS && s.endTS && !isNaN(new Date(s.startTS as string).getTime()))
          .map((s) => ({
            batchId: batch.id,
            userId: batch.userId,
            user: {
              id: batch.userId,
            },
            startTs: new Date(s.startTS as string),
            endTs: new Date(s.endTS as string),
            stage: s.stage,
          }));

        if (items.length > 0) await this.sleepRepo.save(items);
      }

      // 💤 Sleep
      if (Array.isArray(raw.sleep)) {
        const items = raw.sleep
          .filter((s) => s.startTS && s.endTS && !isNaN(new Date(s.startTS as string).getTime()))
          .map((s) => ({
            batchId: batch.id,
            userId: batch.userId,
            user: {
              id: batch.userId,
            },
            startTs: new Date(s.startTS as string),
            endTs: new Date(s.endTS as string),
            stage: s.stage,
          }));

        if (items.length > 0) await this.sleepRepo.save(items);
      }
      batch.status = 'completed';
      await this.batchRepo.save(batch);
      console.log(`✅ Parsed batch ${batch.id} for user ${batch.userId}`);
      //cache the last vital timestamp for the user

      await Promise.all([
        this.cacheService.set(
          `vital:last_seen:${batch.userId}`,
          Date.now(),
          parseInt(process.env.VITAL_INACTIVITY_MINUTES ?? '600', 10),
        ),
        this.cacheService.addToSet('vital:active_users', batch.userId),
      ]);

      // --- Step 1️⃣: Recompute baseline
      await this.baselineService.computeUserBaseline({
        userId: batch.userId,
        days: 14,
      });
      console.log(`🧠 Baseline recomputed for ${batch.userId}`);

      // --- Step 3️⃣: Run anomaly detection
      // const anomalies = await this.anomalyService.detect(batch.userId);
      // if (anomalies.length > 0) {
      //   console.log(`⚠️ ${anomalies.length} anomalies detected for ${batch.userId}`);
      // } else {
      //   console.log(`✅ No anomalies for ${batch.userId}`);
      // }
    } catch (error) {
      this.logger.log(`Error:in Parse-daily-batch ${JSON.stringify(error)}`);
    }
  }
}
