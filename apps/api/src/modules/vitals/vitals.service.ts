import { ParameterEnum } from '@common/database/entities/enums';
import { VitalSample } from '@common/database/entities/vital-sample.entity';
import { median } from '@common/utils';
import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, MoreThan } from 'typeorm';
import { GetVitalTrendsDto } from './dto';
import { BaselineSnapshot } from '@common/database/entities/baseline-snapshot.entity';
import { ILogger } from '@common/logger/logger.interface';
import { User } from '@common/database/entities';
// import { Cron, CronExpression } from '@nestjs/schedule';
import { CacheService } from '@common/cache/cache.service';
import { FcmService } from '@modules/firebase/firebase.service';
import { Product } from '@common/database/entities/product.entity';
@Injectable()
export class VitalsService {
  constructor(
    @Inject('LOGGER_SERVICE') private readonly logger: ILogger,
    @InjectRepository(VitalSample)
    private readonly vitalRepo: Repository<VitalSample>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(BaselineSnapshot)
    private readonly baselineSnapshotRepo: Repository<BaselineSnapshot>,
    private readonly cacheService: CacheService,
    private fcmService: FcmService,
  ) {}

  // 🩺 Get the most recent vitals
  async getLatestVitals(userId: string) {
    const parameters = [
      ParameterEnum.HEART_RATE,
      ParameterEnum.RESTING_HEART_RATE,
      ParameterEnum.HEART_RATE_VARIABILITY,
      ParameterEnum.RESPIRATORY_RATE,
      ParameterEnum.SPO2,
      ParameterEnum.TEMPERATURE,
    ];

    const results: Record<string, any> = {};
    for (const param of parameters) {
      const latest = await this.vitalRepo.findOne({
        where: { userId, parameter: param },
        order: { recordedAt: 'DESC' },
      });
      if (latest) {
        results[param] = {
          value: latest.value,
          unit: this.getUnit(param),
          timestamp: latest.recordedAt,
        };
      }
    }
    return results;
  }

  // 📊 Compute 7-day baseline summary
  async getBaselineSummary(userId: string) {
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const parameters = [
      ParameterEnum.RESTING_HEART_RATE,
      ParameterEnum.HEART_RATE_VARIABILITY,
      ParameterEnum.RESPIRATORY_RATE,
      ParameterEnum.SPO2,
      ParameterEnum.TEMPERATURE,
    ];

    const summary: Record<string, any> = {};
    for (const param of parameters) {
      const samples = await this.vitalRepo.find({
        where: { userId, parameter: param, recordedAt: Between(since, new Date()) },
      });
      if (samples.length > 0) {
        const values = samples.map((v) => v.value);
        summary[param] = {
          value: +median(values).toFixed(1),
          unit: this.getUnit(param),
        };
      }
    }
    return summary;
  }

  /**
   * 📈 Get user vital trends (weekly, monthly, yearly)
   */
  async getVitalTrends(parameter: ParameterEnum, query: GetVitalTrendsDto, userId: string) {
    const { period } = query;

    this.logger.log(
      `📊 Fetching ${parameter} trends for user=${userId}, period=${period}`,
      VitalsService.name,
    );

    try {
      if (!userId || !parameter) {
        throw new BadRequestException('userId and parameter are required');
      }

      // 🕒 Determine time window
      const days =
        period === 'weekly' ? 7 : period === 'monthly' ? 30 : period === 'yearly' ? 365 : 7;

      const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
      const now = new Date();

      const startOfToday = new Date();
      startOfToday.setHours(0, 0, 0, 0);

      const endOfToday = new Date();
      endOfToday.setHours(23, 59, 59, 999);

      // 🧮 Aggregate vitals (ONE RECORD PER DAY)
      const [dailyVitals, todayMinMax, latestBaseline] = await Promise.all([
        this.vitalRepo
          .createQueryBuilder('vital')
          .select([
            'DATE(vital.recordedAt) as "recordedAt"',
            'AVG(vital.value) as "value"',
            'MIN(vital.value) as "min"',
            'MAX(vital.value) as "max"',
          ])
          .where('vital.userId = :userId', { userId })
          .andWhere('vital.parameter = :parameter', { parameter })
          .andWhere('vital.recordedAt BETWEEN :since AND :now', { since, now })
          .groupBy('DATE(vital.recordedAt)')
          .orderBy('DATE(vital.recordedAt)', 'ASC')
          .getRawMany(),

        this.vitalRepo
          .createQueryBuilder('vital')
          .select('MIN(vital.value)', 'min')
          .addSelect('MAX(vital.value)', 'max')
          .where('vital.userId = :userId', { userId })
          .andWhere('vital.parameter = :parameter', { parameter })
          .andWhere('vital.recordedAt BETWEEN :startOfToday AND :endOfToday', {
            startOfToday,
            endOfToday,
          })
          .getRawOne(),

        // 🧠 Retrieve baseline snapshot
        this.baselineSnapshotRepo.findOne({
          where: { user: { id: userId }, validTo: MoreThan(now) },
          relations: ['percentiles'],
          order: { computedAt: 'DESC' },
        }),
      ]);

      // 🧹 Normalize chart response
      const chart = dailyVitals.map((v) => ({
        parameter,
        value: Number(v.value),
        min: Number(v.min),
        max: Number(v.max),
        recordedAt: new Date(v.recordedAt),
      }));

      const minToday = todayMinMax?.min ?? null;
      const maxToday = todayMinMax?.max ?? null;

      const parameterBaseline =
        latestBaseline?.percentiles?.find((p) => p.parameter === parameter) ?? null;

      const baselineMedian = parameterBaseline?.median ?? null;

      // ✅ Final response (UNCHANGED SHAPE)
      const response = {
        parameter,
        unit: this.getUnit(parameter),
        period,
        chart,
        baseline: baselineMedian,
        min: minToday ?? 0,
        max: maxToday ?? 0,
      };

      this.logger.log(
        `✅ Trend generated for ${parameter} | days=${days}, baseline=${baselineMedian}, samples=${chart.length}`,
        VitalsService.name,
      );

      return response;
    } catch (err) {
      this.logger.error(
        `❌ Error fetching trends for ${parameter}: ${err.message}`,
        VitalsService.name,
      );
      throw new BadRequestException(`Failed to fetch ${parameter} trends`);
    }
  }

  /**
   * 🎯 Returns the unit for a given parameter
   */
  private getUnit(parameter: string): string {
    switch (parameter) {
      case ParameterEnum.HEART_RATE:
      case ParameterEnum.RESTING_HEART_RATE:
        return 'BPM';
      case ParameterEnum.HEART_RATE_VARIABILITY:
        return 'ms';
      case ParameterEnum.RESPIRATORY_RATE:
        return 'min';
      case ParameterEnum.SPO2:
        return '%';
      case ParameterEnum.TEMPERATURE:
        return '°C';
      default:
        return '';
    }
  }

  async getVitalsByUserAndProduct(userId: string, productId: string, parameter?: ParameterEnum) {
    try {
      if (!userId || !productId) {
        throw new BadRequestException('userId and productId are required');
      }

      this.logger.log(
        `📈 Fetching vitals for user=${userId}, product=${productId}${parameter ? `, parameter=${parameter}` : ''}`,
        VitalsService.name,
      );

      const query = this.vitalRepo
        .createQueryBuilder('vital')
        .where('vital.userId = :userId', { userId })
        .andWhere('vital.productId = :productId', { productId })
        .orderBy('vital.recordedAt', 'DESC')
        .limit(500);

      if (parameter) query.andWhere('vital.parameter = :parameter', { parameter });

      const vitals = await query.getMany();
      return { success: true, total: vitals.length, vitals };
    } catch (error) {
      this.logger.error(
        `❌ Error fetching vitals for user=${userId}, product=${productId}: ${error.message}`,
        VitalsService.name,
      );
      throw new BadRequestException('Failed to fetch vitals');
    }
  }

  async isHealthDataAvailable(user: User) {
    try {
      const userId = user.id;
      const [vitals, lastVitalDate, userExists, mysentryProduct] = await Promise.all([
        this.vitalRepo
          .createQueryBuilder('vital')
          .where('vital.userId = :userId', { userId })

          .orderBy('vital.recordedAt', 'DESC')
          .getMany(),
        // ✅ Get only the last recorded vital
        this.vitalRepo
          .createQueryBuilder('vital')
          .select('vital.recordedAt', 'recordedAt') // select only the date
          .where('vital.userId = :userId', { userId })
          .orderBy('vital.recordedAt', 'DESC')
          .getRawOne(),

        this.userRepo.findOne({
          where: { id: userId },
          relations: ['userProducts'],
        }),
        this.productRepo.findOne({ where: { name: 'my-sentry' } }),
      ]);
      const isHealthDataAvailable = vitals && vitals.length > 0 ? true : false;
      const user_products = userExists?.userProducts?.length
        ? userExists.userProducts.map((up) => ({
            product_id: up.productId,
          }))
        : mysentryProduct
          ? [
              {
                product_id: mysentryProduct.id,
              },
            ]
          : [];

      const isProfileComplete = userExists ? this.isProfileComplete(userExists) : false;
      return {
        user_products,
        isHealthDataAvailable,
        isProfileComplete,
        lastVitalDate: lastVitalDate?.recordedAt || null,
      };
    } catch (error) {
      this.logger.error(
        `❌ Error fetching vitals for user=${user?.id}, ${error.message}`,
        VitalsService.name,
      );
      throw new BadRequestException('Failed to fetch vitals');
    }
  }
  /**
   * Check whether a user's profile is fully completed.
   * This uses the User entity fields filled by your create/update logic.
   */
  private isProfileComplete(user: User): boolean {
    const hasPersonalInfo = !!user.dob && !!user.gender;

    const hasHealthMetrics = !!user.heightCm && !!user.weightKg && !!user.bloodType;

    const hasOccupation =
      !!user.occupation && !!user.occupation.category && !!user.occupation.title;

    return hasPersonalInfo && hasHealthMetrics && hasOccupation;
  }

  // @Cron(CronExpression.EVERY_MINUTE)
  async detectInactiveUsers() {
    const users = await this.cacheService.getSetMembers('vital:active_users');

    for (const userId of users) {
      const exists = await this.cacheService.exists(`vital:last_seen:${userId}`);

      if (!exists) {
        await this.notifyIfAllowed(userId);
        // await this.cacheService.removeFromSet('vital:active_users', userId);
      }
    }
  }

  async notifyIfAllowed(userId: string) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user || !user.fcmToken) return;
    const ttl = parseInt(process.env.VITAL_INACTIVITY_MINUTES ?? '600', 10);
    const allowed = await this.cacheService.setIfNotExists(`vital:cooldown:${userId}`, true, ttl);

    if (!allowed) return;
    this.logger.log(`🔔 User ${userId} inactive for ${ttl} seconds - sending notification`);
    await this.fcmService.sendPush(
      user?.deviceType || 'ios',
      user?.fcmToken,
      '⚠️ Health Monitoring Paused',
      'We’re not receiving your health data. \nPlease keep the app open and running in the background to continue monitoring.',
      {
        type: 'VITAL_INACTIVITY',
      },
      {
        priority: 'normal',
        isCritical: false,
      },
    );
  }
}
