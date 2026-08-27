import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AnomalyEvent, AnomalyRisk } from '@common/database/entities/anomaly-event.entity';
import { VitalSample } from '@common/database/entities/vital-sample.entity';
import { NotificationService } from '@modules/notification/notification.service';
import { BaselineSnapshot } from '@common/database/entities/baseline-snapshot.entity';
import { ILogger } from '@common/logger/logger.interface';
import { AnomalyDetectionMode } from '@common/enums/anomaly-detection-mode.enum';
import { anomalyRules, HighHRRest, LowHRRest } from '@common/config/anomaly.config';
import { User } from '@common/database/entities';
import { getAge, getAgeAdjustment, getAgeTier, getBMICategory, HRR } from '@common/constants/utils';
import { ParameterEnum } from '@common/database/entities/enums';

@Injectable()
export class AnomalyDetectionService {
  constructor(
    @InjectRepository(AnomalyEvent)
    private readonly anomalyRepo: Repository<AnomalyEvent>,
    @InjectRepository(VitalSample)
    private readonly vitalRepo: Repository<VitalSample>,
    @InjectRepository(BaselineSnapshot)
    private readonly baselineRepo: Repository<BaselineSnapshot>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly notificationService: NotificationService,
    @Inject('LOGGER_SERVICE') private readonly logger: ILogger,
  ) {}

  async detect(userId: string): Promise<AnomalyEvent[]> {
    try {
      // 🧩 1. Load user + supporting data
      const user = await this.userRepo.findOne({ where: { id: userId } });
      if (!user) throw new Error(`User not found: ${userId}`);

      const baselineSnapshots = await this.baselineRepo.find({
        where: { user: { id: userId } },
        relations: ['percentiles'],
        order: { computedAt: 'DESC' },
      });

      const latestSnapshot = baselineSnapshots[0];
      const baselineMap = latestSnapshot
        ? Object.fromEntries(latestSnapshot.percentiles.map((p) => [p.parameter, p]))
        : {};

      const vitals = await this.vitalRepo.find({
        where: { userId, isUsed: false, parameter: ParameterEnum.HEART_RATE },
        order: { recordedAt: 'ASC' },
        take: 500,
      });

      const events: AnomalyEvent[] = [];

      // 🧮 Compute user context
      const age = user?.dob ? getAge(user.dob) : 0;
      if (age == 0) {
        return [];
      }
      const bmi =
        user.weightKg && user.heightCm ? user.weightKg / (user.heightCm / 100) ** 2 : null;
      const bmiCategory = bmi != null ? getBMICategory(bmi) : 'Unknown';
      const genderKey = user.gender?.toLowerCase() === 'male' ? 'Male' : 'Female';
      const ageTier = getAgeTier(age);
      const ageFactor = getAgeAdjustment(age);
      const hrMax = 208 - 0.7 * age;

      this.logger.log(
        `🧠 Detecting anomalies for ${userId} | Age: ${ageTier}, Gender: ${genderKey}, BMI: ${bmi} (${bmiCategory}), AgeFactor=${ageFactor}`,
        AnomalyDetectionService.name,
      );

      // 🧩 2. Group vitals per parameter
      const grouped = vitals.reduce(
        (acc, v) => {
          acc[v.parameter] = acc[v.parameter] || [];
          acc[v.parameter].push(v);
          return acc;
        },
        {} as Record<string, VitalSample[]>,
      );

      // 🧠 3. Iterate parameters
      for (const [parameter, samples] of Object.entries(grouped)) {
        const rule = anomalyRules.find((r) => r.parameter === parameter);
        if (!rule) continue;

        const bStats = baselineMap[parameter];

        let min: number | null = null;
        let max: number | null = null;
        let baseline: number | null = null;

        // ⚙️ 3.1 Determine baseline dynamically
        if (bStats) {
          switch (rule.mode) {
            case AnomalyDetectionMode.P10_P90:
              min = bStats.p10;
              max = bStats.p90;
              baseline = (bStats.p10 + bStats.p90) / 2;
              break;
            case AnomalyDetectionMode.P25_P75:
              min = bStats.p25;
              max = bStats.p75;
              baseline = (bStats.p25 + bStats.p75) / 2;
              break;
            case AnomalyDetectionMode.MEDIAN:
            default:
              min = bStats.median * 0.8;
              max = bStats.median * 1.2;
              baseline = bStats.median;
              break;
          }
        }

        if (!baseline) {
          this.logger.warn(
            `⚠️ No baseline for ${parameter}, skipping`,
            AnomalyDetectionService.name,
          );
          continue;
        }

        // 💓 4. Detect anomalies
        for (const vital of samples) {
          const value = vital.value;
          const deviationPct = ((value - baseline) / baseline) * 100;
          const adjustedDeviation = deviationPct; // keep raw deviation for fairness

          let detectedRisk: AnomalyRisk | null = null;
          let appliedRule: any = null;
          let domainType: 'HighHRRest' | 'LowHRRest' | null = null;

          // Determine if heart rate is above or below baseline
          const isHigh = value > baseline;

          //HRR calculation
          const hrr = hrMax - baseline;
          const hrrPercentage = ((value - baseline) / hrr) * 100;
          this.logger.log(
            `HRMax :${hrMax} HRR :${hrr} HRR% ${hrrPercentage} currentvital ${value}`,
            AnomalyDetectionService.name,
          );
          // 🧩 4.1 Apply domain rules only for heartRate
          if (parameter === ParameterEnum.HEART_RATE) {
            domainType = isHigh ? 'HighHRRest' : 'LowHRRest';
            // Select the proper dataset (separate configs)
            const domainRuleSet = domainType === 'HighHRRest' ? HighHRRest : LowHRRest;

            const domainRule = domainRuleSet?.[genderKey]?.[ageTier]?.[bmiCategory] ?? null;

            if (domainRule) {
              appliedRule = domainRule;
              const { risky, critical } = domainRule;

              this.logger.log(
                `📊 domainRule ${JSON.stringify(domainRule)}, domainType ${domainType}, adjustedDeviation=${adjustedDeviation.toFixed(
                  2,
                )}, deviationPct=${deviationPct.toFixed(2)}, baseline=${baseline}`,
                AnomalyDetectionService.name,
              );

              // Compare deviation directionally
              if (isHigh) {
                if (adjustedDeviation >= critical.hr) detectedRisk = AnomalyRisk.CRITICAL;
                else if (adjustedDeviation >= risky.hr) detectedRisk = AnomalyRisk.RISKY;
              } else {
                if (adjustedDeviation <= critical.hr) detectedRisk = AnomalyRisk.CRITICAL;
                else if (adjustedDeviation <= risky.hr) detectedRisk = AnomalyRisk.RISKY;
              }
            }
          } else {
            // 🧩 4.2 Static fallback for non-HR parameters
            if (Math.abs(adjustedDeviation) >= 45) detectedRisk = AnomalyRisk.CRITICAL;
            else if (Math.abs(adjustedDeviation) >= 30) detectedRisk = AnomalyRisk.RISKY;
          }

          // 🚨 5. Persist and notify
          if (isHigh && detectedRisk == AnomalyRisk.RISKY) {
            detectedRisk = hrrPercentage >= HRR.RISKY ? AnomalyRisk.RISKY : null;
          } else if (isHigh && detectedRisk == AnomalyRisk.CRITICAL) {
            detectedRisk = hrrPercentage >= HRR.CRITICAL ? AnomalyRisk.CRITICAL : null;
          }
          this.logger.log(`detectedRisk ${detectedRisk}`, AnomalyDetectionService.name);
          if (detectedRisk) {
            const event = this.anomalyRepo.create({
              userId,
              batchId: vital.batchId,
              parameters: { [parameter]: value },
              deviation: {
                [parameter]: {
                  min,
                  max,
                  baseline,
                  deviationPct: adjustedDeviation,
                  domainApplied: appliedRule ?? rule,
                },
              },
              detectedAt: vital.recordedAt,
              riskLevel: detectedRisk,
              triggeredBy: rule.mode,
              context: {
                source: 'engineRule',
                userContext: { age, gender: genderKey, bmiCategory },
              },
            });

            const saved = await this.anomalyRepo.save(event);
            events.push(saved);

            await this.notificationService.create({
              userId,
              channel: 'inapp',
              content: {
                title: `⚠️ ${parameter.toUpperCase()} anomaly detected`,
                message: `Detected ${detectedRisk.toUpperCase()} anomaly: ${value} vs baseline ${baseline} (${domainType})`,
                risk: detectedRisk,
                detectedAt: saved.detectedAt,
              },
              anomalyEventId: saved.id,
            });

            this.logger.log(
              `🚨 ${parameter} ${detectedRisk.toUpperCase()} anomaly | value=${value} baseline=${baseline} dev=${adjustedDeviation.toFixed(
                2,
              )}% | domainType=${domainType} HRR ${hrr},HRMAx ${hrMax}, HRR% ${hrrPercentage}`,
              AnomalyDetectionService.name,
            );
          }
          vital.isUsed = true;
          await this.vitalRepo.save(vital);
        }
      }

      return events;
    } catch (err) {
      this.logger.error(
        `❌ Anomaly detection failed for ${userId}: ${err.message}`,
        AnomalyDetectionService.name,
      );
      throw err;
    }
  }

  /**
   * Fetch all anomaly events for a given user.
   */
  async findAllByUser(userId: string) {
    return this.anomalyRepo.find({
      where: { userId },
      order: { detectedAt: 'DESC' },
    });
  }
}
