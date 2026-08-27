import { Entity, Column, ManyToOne, OneToMany, Index, CreateDateColumn } from 'typeorm';
import { User } from '@common/database/entities/user.entity';
import { Device } from '@common/database/entities/device.entity';
import { VitalSample } from '@common/database/entities/vital-sample.entity';
import { StepMinute } from '@common/database/entities/step-minute.entity';
import { DaylightMinute } from '@common/database/entities/daylight-minute.entity';
import { SleepSegment } from '@common/database/entities/sleep-segment.entity';
import { Platform } from './enums';
import { BaseEntity } from './base.entity';

@Entity('daily_batches')
@Index(['userId', 'dayId'])
export class DailyBatch extends BaseEntity {
  @Column({ name: 'user_id' })
  userId: string;

  @Column({ name: 'product_id', nullable: true })
  productId?: string; // product linkage for multi-tenant apps

  @ManyToOne(() => User, (u) => u.dailyBatches, { onDelete: 'CASCADE' })
  user: User;

  @ManyToOne(() => Device, (d) => d.dailyBatches, { onDelete: 'SET NULL' })
  device?: Device;

  @Column({ nullable: true })
  source?: string;

  @Column({ type: 'enum', enum: Platform, nullable: true })
  platform?: Platform;

  @Column({ name: 'source_timezone', nullable: true })
  sourceTimezone?: string;

  @Column({ name: 'day_id', nullable: true })
  dayId?: string;

  @Column({ nullable: true })
  status?: string;

  @Column({ nullable: true })
  gate?: string;

  @Column({ nullable: true })
  version?: number;

  @Column({ nullable: true })
  action?: string;

  @Column({ name: 'generated_at_iso', nullable: true })
  generatedAt?: Date;

  @Column({ name: 'utc_range_start', nullable: true })
  utcRangeStart?: Date;

  @Column({ name: 'utc_range_end', nullable: true })
  utcRangeEnd?: Date;

  @Column({ nullable: true })
  checksum?: string;

  @Column({ name: 'raw_json', type: 'jsonb' })
  rawJson: any;

  @Column({ type: 'jsonb', nullable: true })
  summary?: any;

  @Column({ name: 'device_meta', type: 'jsonb', nullable: true })
  deviceMeta?: any;

  @CreateDateColumn({ name: 'ingested_at' })
  ingestedAt: Date;

  @Column({ name: 'steps_total', nullable: true })
  stepsTotal?: number;

  @Column({ name: 'rhr_bpm', nullable: true })
  rhrBpm?: number;

  @Column({ name: 'sleep_efficiency_pct', type: 'float', nullable: true })
  sleepEfficiency?: number;

  @Column({ name: 'hrv_sdnn_ms_median', type: 'float', nullable: true })
  hrvMedianMs?: number;

  @OneToMany(() => VitalSample, (s) => s.batch)
  samples: VitalSample[];

  @OneToMany(() => StepMinute, (s) => s.batch)
  stepMinutes: StepMinute[];

  @OneToMany(() => DaylightMinute, (s) => s.batch)
  daylightMinutes: DaylightMinute[];

  @OneToMany(() => SleepSegment, (s) => s.batch)
  sleepSegments: SleepSegment[];
}
