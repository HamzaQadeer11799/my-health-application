import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, MoreThan, Not, Repository } from 'typeorm';
import { VitalSample } from '@common/database/entities/vital-sample.entity';
import { ComputeBaselineDto } from './dto/compute-baseline.dto';
import { BaselineSnapshot } from '@common/database/entities/baseline-snapshot.entity';
import { BaselinePercentile } from '@common/database/entities/baseline-percentile.entity';
import { median } from '@common/utils';
import { HeartRateContext, HRDomainType, ParameterEnum } from '@common/database/entities/enums';
import { ILogger } from '@common/logger/logger.interface';
import { AnomalyRisk, User } from '@common/database/entities';
import { COOLDOWN_MAP, getAgeTier, HRR } from '@common/constants/utils';
import { HighHRRest, LowHRRest } from '@common/config/anomaly.config';
import { HeartRateDomainRule } from '@common/database/entities/hr-domain-rules.entity';
import { HeartRateBaseline } from '@common/database/entities/heart-rate-baseline.entity';
import {
  RestingHeartRateBaseline,
  WalkingHeartRateRange,
} from '@common/constants/static.heart.rate.constant';
import { DailyFeelingStatus } from '@common/database/entities/daily_feeling_status.entity';
import { FeelingDto } from './dto/feeling.dto';
// import { Cron } from '@nestjs/schedule';
import { FcmService } from '../firebase/firebase.service';
// import { Cron, CronExpression } from '@nestjs/schedule';
import { AlertDTO } from './dto/alert.dto';
import { CacheService } from '@common/cache/cache.service';
import { UserCustomBaseline } from '@common/database/entities/user-custom-baseline.entity';
import { CreateOrUpdateBaselineDto } from './dto';
// import { Cron } from '@nestjs/schedule';

@Injectable()
export class BaselineService {
  constructor(
    @InjectRepository(VitalSample)
    private readonly vitalRepo: Repository<VitalSample>,
    @InjectRepository(BaselineSnapshot)
    private readonly snapshotRepo: Repository<BaselineSnapshot>,
    @InjectRepository(BaselinePercentile)
    private readonly percentileRepo: Repository<BaselinePercentile>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(HeartRateDomainRule)
    private readonly hrDomainRuleRepo: Repository<HeartRateDomainRule>,
    @InjectRepository(HeartRateBaseline)
    private readonly heartRateBaselineRepo: Repository<HeartRateBaseline>,
    @InjectRepository(DailyFeelingStatus)
    private readonly feelingRepo: Repository<DailyFeelingStatus>,
    @Inject('LOGGER_SERVICE') private readonly logger: ILogger,

    @InjectRepository(UserCustomBaseline)
    private readonly customeBaseLineRepo: Repository<UserCustomBaseline>,
    private fcmService: FcmService,
    private cacheService: CacheService,
  ) {}

  /**
   * FINAL 30-DAY ROLLING BASELINE ENGINE (OPTION A)
   *
   * Rules:
   * 0–6 days  => STATIC (validTo = now + (7 - days))
   * 7–29 days => IF previous baseline = 30-day → COMPUTE 30-day
   *              ELSE → COMPUTE 7-day (validTo = now + (30 - days))
   * >= 30 days => COMPUTE 30-day (validTo = now + 30 days)
   *
   * GLOBAL RULE:
   * If a baseline exists AND validTo > now → DO NOT create a new one.
   */
  async computeUserBaseline(dto: ComputeBaselineDto) {
    const { userId } = dto;
    const now = new Date();

    try {
      //
      // 1️⃣ Existing valid baseline → RETURN IT (Option A)
      //
      const existing = await this.snapshotRepo.findOne({
        where: { userId, validTo: MoreThan(now) },
        order: { validTo: 'DESC' },
      });

      if (existing) {
        return {
          success: true,
          message: 'Existing valid baseline returned',
          snapshotId: existing.id,
        };
      }

      //
      // 2️⃣ Rolling 30-day window
      //
      const rollingStart = new Date(now.getTime() - 30 * 86400000);

      const vitals = await this.vitalRepo.find({
        where: { userId, recordedAt: Between(rollingStart, now) },
      });

      // unique days with any vitals
      const vitalDays = Array.from(
        new Set(vitals.map((v) => v.recordedAt.toISOString().slice(0, 10))),
      );

      const totalRollingDays = vitalDays.length;

      //
      // 3️⃣ Fetch feelings
      //
      // const feelingRows = await this.feelingRepo.find({ where: { userId } });
      // const feelingMap = Object.fromEntries(feelingRows.map((f) => [f.date, f]));

      //
      // 4️⃣ Determine WELL days
      //
      // const wellDays = vitalDays.filter((d) => {
      //   const feeling = feelingMap[d];
      //   return feeling && feeling.isWell === true;
      // });

      const completedWellDays = vitalDays.length;
      const remainingWellDays = Math.max(0, 7 - completedWellDays);
      //
      // 3️⃣ Fetch previous baseline for comparison and copying
      //
      const lastBaseline = await this.snapshotRepo.findOne({
        where: { userId },
        order: { validTo: 'DESC' },
      });

      //
      //
      // 5️⃣ STATIC MODE → Requires 7 WELL DAYS
      //
      //
      if (totalRollingDays < 7) {
        const validTo = new Date(now.getTime() + remainingWellDays * 86400000);

        if (lastBaseline) {
          return this.copyBaseline(lastBaseline, now, validTo);
        }

        return this.createStaticBaseline(userId, 'static', validTo);
      }

      //
      // 6️⃣ RULE: 7–29 days → 7-day OR 30-day depending on previous baseline
      //
      if (totalRollingDays >= 7 && totalRollingDays < 30) {
        const hasPreviousBaseline = !!lastBaseline;

        //
        // CASE A — Previous baseline exists → ALWAYS 30-day baseline
        //
        if (hasPreviousBaseline && lastBaseline.snapshotType != 'static') {
          const validTo = new Date(now.getTime() + 30 * 86400000);
          return this.computeWindowBaseline(
            userId,
            '30-day',
            rollingStart, // last 30 days
            now,
            validTo,
          );
        }

        //
        // CASE B — No previous baseline → compute exact-days baseline
        //
        const since = new Date(now.getTime() - totalRollingDays * 86400000);
        const remainingDays = 30 - totalRollingDays;
        const validTo = new Date(now.getTime() + remainingDays * 86400000);

        return this.computeWindowBaseline(userId, `${totalRollingDays}-day`, since, now, validTo);
      }

      //
      // 7️⃣ ≥ 30 days → ALWAYS compute 30-day
      //
      if (totalRollingDays >= 30) {
        const validTo = new Date(now.getTime() + 30 * 86400000);
        return this.computeWindowBaseline(userId, '30-day', rollingStart, now, validTo);
      }

      return { success: false, message: 'Unexpected baseline condition' };
    } catch (err) {
      this.logger.error(
        `❌ Error computing baseline for user ${dto.userId}: ${err.message}`,
        BaselineService.name,
      );
      return { success: false, message: 'Error computing baseline' };
    }
  }

  /**
   * Create static fallback baseline
   */
  private async createStaticBaseline(userId: string, label = 'static', validTo: Date) {
    const snapshot = await this.snapshotRepo.save(
      this.snapshotRepo.create({
        userId,
        user: { id: userId },
        snapshotType: label,
        validFrom: new Date(),
        validTo,
        metadata: { source: 'static' },
      }),
    );

    return {
      success: true,
      snapshotId: snapshot.id,
      message: 'Static baseline created',
    };
  }

  /**
   * Compute percentile-based dynamic baseline (7-day or 30-day)
   */
  async computeWindowBaseline(
    userId: string,
    label: string,
    since: Date,
    validFrom: Date,
    validTo: Date,
  ) {
    const vitals = await this.vitalRepo.find({
      where: { userId, recordedAt: Between(since, new Date()) },
      order: { recordedAt: 'ASC' },
    });
    let filteredVitals = vitals;
    if (!vitals.length) {
      return this.createStaticBaseline(userId, label, validTo);
    }
    // ✅ Apply feeling logic ONLY for static baseline
    if (label === 'static') {
      const feelingRows = await this.feelingRepo.find({ where: { userId } });
      const feelingMap = Object.fromEntries(feelingRows.map((f) => [f.date, f]));

      filteredVitals = vitals.filter((v) => {
        const d = v.recordedAt.toISOString().slice(0, 10);
        const feeling = feelingMap[d];
        return feeling && feeling.isWell === true;
      });

      if (!filteredVitals.length) {
        return this.createStaticBaseline(userId, label, validTo);
      }
    }
    const grouped = filteredVitals.reduce((acc, v) => {
      acc[v.parameter] = acc[v.parameter] || [];
      acc[v.parameter].push(Number(v.value));
      return acc;
    }, {});

    const snapshot = await this.snapshotRepo.save(
      this.snapshotRepo.create({
        userId,
        user: { id: userId },
        snapshotType: label,
        validFrom,
        validTo,
      }),
    );

    const params = [
      ParameterEnum.HEART_RATE_VARIABILITY,
      ParameterEnum.RESPIRATORY_RATE,
      ParameterEnum.SPO2,
      ParameterEnum.RESTING_HEART_RATE,
      ParameterEnum.TEMPERATURE,
    ];

    const percentile = (arr: number[], p: number) => arr[Math.floor((p / 100) * (arr.length - 1))];

    for (const p of params) {
      const values = grouped[p] ?? [];
      if (values.length < 5) continue;

      values.sort((a, b) => a - b);

      await this.percentileRepo.save(
        this.percentileRepo.create({
          baselineSnapshotId: snapshot.id,
          baselineSnapshot: {
            id: snapshot.id,
          },
          parameter: p,
          p10: percentile(values, 10),
          p25: percentile(values, 25),
          median: median(values),
          p75: percentile(values, 75),
          p90: percentile(values, 90),
          sampleCount: values.length,
        }),
      );
    }

    return {
      success: true,
      snapshotId: snapshot.id,
      message: `${label} baseline computed`,
    };
  }

  /**
   * Copy previous baseline into a new snapshot with new validity
   */
  async copyBaseline(prevBaseline, validFrom: Date, validTo: Date) {
    const newSnapshot = await this.snapshotRepo.save({
      userId: prevBaseline.userId,
      snapshotType: prevBaseline.snapshotType,
      user: { id: prevBaseline.userId },
      validFrom,
      validTo,
      metadata: { copiedFrom: prevBaseline.id },
    });

    const percentiles = await this.percentileRepo.find({
      where: { baselineSnapshotId: prevBaseline.id },
    });

    for (const row of percentiles) {
      await this.percentileRepo.save({
        baselineSnapshotId: newSnapshot.id,
        baselineSnapshot: {
          id: newSnapshot.id,
        },
        parameter: row.parameter,
        p10: row.p10,
        p25: row.p25,
        median: row.median,
        p75: row.p75,
        p90: row.p90,
        sampleCount: row.sampleCount,
      });
    }

    return {
      success: true,
      snapshotId: newSnapshot.id,
      message: 'Baseline copied',
    };
  }

  async getUserBaselines(userId: string) {
    try {
      // Parallel database queries - fetch all data at once
      const [user, userSnapshot, customBaseline] = await Promise.all([
        this.userRepo.findOne({ where: { id: userId } }),
        this.snapshotRepo.findOne({
          where: {
            userId,
            validTo: MoreThan(new Date()),
          },
          relations: ['percentiles'],
          order: { validTo: 'DESC' },
        }),
        this.customeBaseLineRepo.findOne({
          where: {
            userId,
            // status: true,
          },
        }),
      ]);

      // Early return if user not found
      if (!user) {
        throw new NotFoundException('User not found');
      }

      // Compute derived fields
      user.computeDerivedFields();
      const { ageYears, bmi, bmiCategory, gender } = user;

      // Validate age
      if (!ageYears) {
        throw new NotFoundException('Age information missing');
      }

      // Calculate values
      const genderKey = gender?.toLowerCase() === 'male' ? 'Male' : 'Female';
      const ageTier = getAgeTier(ageYears);
      const hrMax = 208 - 0.7 * ageYears;

      // Fetch domain rules in parallel now that we have gender/ageTier/bmiCategory
      const [lowHRRule, highHRRule, walingHr, restingHr] = await Promise.all([
        this.hrDomainRuleRepo.findOne({
          where: {
            gender, // Cast if needed based on your enum
            ageTier,
            bmiCategory,
            domainType: HRDomainType.LOW,
          },
          select: ['risky', 'critical'],
        }),
        this.hrDomainRuleRepo.findOne({
          where: {
            gender,
            ageTier,
            bmiCategory,
            domainType: HRDomainType.HIGH,
          },
          select: ['risky', 'critical'],
        }),
        this.heartRateBaselineRepo.findOne({
          where: {
            gender,
            ageGroup: ageTier,
            bmiCategory,
            context: HeartRateContext.WALKING,
          },
          select: ['minHR', 'maxHR'],
        }),
        this.heartRateBaselineRepo.findOne({
          where: {
            gender,
            ageGroup: ageTier,
            bmiCategory,
            context: HeartRateContext.RESTING,
          },
          select: ['staticBaseline'],
        }),
      ]);

      // Fallback to constants if DB rules don't exist
      // Find heart rate percentile and calculate HRR
      const heartRatePercentile = userSnapshot?.percentiles?.find(
        (p) => p.parameter === ParameterEnum.RESTING_HEART_RATE,
      );
      const staticBaseline = {
        restingHr: restingHr ?? RestingHeartRateBaseline?.[genderKey][ageTier][bmiCategory] ?? null,
        walkingHr: walingHr ?? WalkingHeartRateRange?.[genderKey][ageTier][bmiCategory] ?? null,
      };
      const domainRules = {
        lowHR: this.formatRule(
          lowHRRule ?? LowHRRest?.[genderKey]?.[ageTier]?.[bmiCategory] ?? null,
          heartRatePercentile?.median ?? staticBaseline?.restingHr?.staticBaseline ?? 0,
          true,
        ),
        highHR: this.formatRule(
          highHRRule ?? HighHRRest?.[genderKey]?.[ageTier]?.[bmiCategory] ?? null,
          heartRatePercentile?.median ?? staticBaseline?.restingHr?.staticBaseline ?? 0,
          false,
        ),
      };

      let hrr = 0;
      if (userSnapshot?.percentiles && userSnapshot?.percentiles?.length > 0) {
        delete staticBaseline.restingHr;
        hrr = hrMax - (heartRatePercentile?.median ?? 0);
      } else {
        hrr = hrMax - (restingHr?.staticBaseline ?? 0);
      }
     type VitalsDaysProgress = { remainingDays: number | null; completedDays: number | null } | {};

    let vitalsDaysProgress: VitalsDaysProgress = 
      userSnapshot?.snapshotType != 'static'
        ? { remainingDays: null, completedDays: null }
        : {};
      if (userSnapshot?.snapshotType == 'static') {
       const count = await this.vitalRepo
        .createQueryBuilder('vital')
        .where('vital.user_id = :userId', { userId })
        .select('DATE(vital.recorded_At)', 'date')
        .groupBy('DATE(vital.recorded_At)')
        .getRawMany();


        const numberOfGroups = count.length;

        vitalsDaysProgress = {
          remainingDays: Math.max(0, 7 - numberOfGroups),
          completedDays: Math.min(7, numberOfGroups),
        };
      }
      return {
        data: {
          baseline: userSnapshot,
          customBaseline: customBaseline || {},
          domainRules,
          hrMax,
          bmi,
          bmiCategory,
          age: ageYears,
          gender: genderKey,
          hrr,
          hrrThreshold: HRR,
          staticBaseline,
          vitalsDaysProgress,
        },
      };
    } catch (error) {
      this.logger.error(`Error:getUserBaseline ${JSON.stringify(error)}`, BaselineService.name);
      throw error; // 🔥 REQUIRED
    }
  }

  formatRule(rule: any, baseline: number, low: boolean) {
    if (!rule) return null;

    const getValue = (hr: number) => {
      const percent = Math.abs(hr) / 100;

      if (low) {
        // LOW HR → baseline - (baseline * percent)
        return baseline - baseline * percent;
      } else {
        // HIGH HR → baseline + (baseline * percent)
        return baseline + baseline * percent;
      }
    };

    const riskyHr = rule.risky?.hr ?? rule.risky ?? null;
    const criticalHr = rule.critical?.hr ?? rule.critical ?? null;

    return {
      risky: riskyHr == null ? null : getValue(riskyHr),
      critical: criticalHr == null ? null : getValue(criticalHr),
    };
  }

  async submitDailyFeeling(dto: FeelingDto, user: User) {
    const today = new Date().toISOString().slice(0, 10);

    const existing = await this.feelingRepo.findOne({
      where: { userId: user.id, date: today },
    });

    // ❌ Block multiple submissions in the same day
    if (existing && existing.isWell !== null) {
      throw new BadRequestException('Daily feeling already submitted for today');
    }

    // 🟢 First submission OR response to notification
    if (existing) {
      existing.isWell = dto.isWell;
      existing.notificationSent = true;

      return this.feelingRepo.save(existing);
    }

    // 🟢 First-ever record for today
    return this.feelingRepo.save(
      this.feelingRepo.create({
        userId: user.id,
        date: today,
        isWell: dto.isWell,
        notificationSent: true,
      }),
    );
  }

  // @Cron(CronExpression.EVERY_10_MINUTES)
  async sendFeelingReminder() {
    const today = new Date().toISOString().slice(0, 10);
    const now = new Date();

    if (!this.isAfterTenAM(now)) return;
    const users = await this.userRepo
      .createQueryBuilder('u')
      .where('u.fcmToken IS NOT NULL')
      .andWhere('u.isWatchConnected = true')
      .andWhere(
        `
      NOT EXISTS (
        SELECT 1
        FROM baseline_snapshots bs
        WHERE bs.user_id::uuid = u.id
        AND bs.snapshot_type <> 'static'
      )
    `,
      )
      .getMany();
    for (const user of users) {
      // ❌ Skip if personalized baseline exists
      if (await this.hasPersonalizedBaseline(user.id)) continue;

      // ❌ Skip if still in first 24h of vitals
      if (await this.isInFirst24Hours(user.id)) continue;
      console.log(user.email);
      const feeling = await this.feelingRepo.findOne({
        where: { userId: user.id, date: today },
      });

      // 🟢 First reminder
      if (!feeling) {
        await this.sendReminder(user);

        await this.feelingRepo.save({
          userId: user.id,
          date: today,
          isWell: null,
          notificationSent: true,
          notificationSentAt: now,
        });

        continue;
      }

      // 🟡 Follow-up reminder
      // if (
      //   feeling.isWell === null &&
      //   feeling.notificationSentAt &&
      //   now.getTime() - feeling.notificationSentAt.getTime() >= 60 * 60 * 1000
      // ) {
      //   await this.sendReminder(user);

      //   await this.feelingRepo.update(feeling.id, {
      //     notificationSentAt: now,
      //   });
      // }
    }
  }

  async sendReminder(user: User, payload?: AlertDTO) {
    if (user?.fcmToken) {
      const type = payload?.type ?? 'regular';
      const allowed = await this.canSendAlert(user.id, type);

      if (!allowed) {
        console.log(`⏳ Cooldown active → user ${user.id}, type ${type}`);

        throw new HttpException(
          {
            success: false,
            message: 'Cooldown active',
          },
          HttpStatus.TOO_MANY_REQUESTS, // 429
        );
      }
      const isCritical = payload?.type === AnomalyRisk.CRITICAL;

      await this.fcmService.sendPush(
        user?.deviceType || 'android',
        user?.fcmToken,
        payload?.title || 'How are you feeling today?',
        payload?.body || 'Please let us know if you feel well or unwell.',
        {
          type: payload?.type ?? 'regular',
        },
        {
          priority: isCritical ? 'high' : 'normal',
          isCritical,
        },
      );
    }
  }

  private isAfterTenAM(now: Date): boolean {
    const nineAM = new Date(now);
    nineAM.setUTCHours(5, 0, 0, 0);
    return now >= nineAM;
  }

  async canSendAlert(userId: string, type: string): Promise<boolean> {
    const cooldown: number = COOLDOWN_MAP[type] ?? COOLDOWN_MAP.regular;
    const key = `cooldown:${userId}:${type}`;

    return this.cacheService.setIfNotExists(key, 1, cooldown);
  }

  async upsertCustomBaseline(userId: string, dto: CreateOrUpdateBaselineDto) {
    let baseline = await this.customeBaseLineRepo.findOne({
      where: { userId },
    });

    if (!baseline) {
      baseline = this.customeBaseLineRepo.create({
        userId,
        parameter: ParameterEnum.RESTING_HEART_RATE,
        min: dto.min,
        max: dto.max,
        isCustom: true,
      });
    } else {
      baseline.min = dto.min;
      baseline.max = dto.max;
      baseline.status = true;
    }

    const saved = await this.customeBaseLineRepo.save(baseline);

    return {
      parameter: saved.parameter,
      min: saved.min,
      max: saved.max,
      isCustom: true,
    };
  }

  async statusUpdateCustomBaseline(userId: string) {
    const baseline = await this.customeBaseLineRepo.findOne({
      where: { userId },
    });

    if (!baseline) {
      throw new NotFoundException('Custom baseline not found for this user');
    }

    baseline.status = !baseline.status;

    const updatedBaseline = await this.customeBaseLineRepo.save(baseline);

    return {
      data: updatedBaseline,
      message: 'Custom baseline status updated successfully',
    };
  }

  async hasPersonalizedBaseline(userId: string): Promise<boolean> {
    const personalize = await this.snapshotRepo.findOne({
      where: {
        userId,
        snapshotType: Not('static'),
      },
    });
    return personalize ? true : false;
  }
  async hasAnsweredFeelingToday(userId: string, today: string) {
    const feeling = await this.feelingRepo.findOne({
      where: { userId, date: today },
    });

    return feeling?.isWell !== null;
  }

  async isInFirst24Hours(userId: string): Promise<boolean> {
    const firstVital = await this.vitalRepo
      .createQueryBuilder('vs')
      .select('vs.recordedAt')
      .where('vs.userId = :userId', { userId })
      .orderBy('vs.recordedAt', 'ASC')
      .limit(1)
      .getOne();

    if (!firstVital) {
      return false;
    }

    return Date.now() - firstVital.recordedAt.getTime() < 24 * 60 * 60 * 1000;
  }
}
