import { Entity, Column, ManyToOne, Index } from 'typeorm';
import { User } from '@common/database/entities/user.entity';
import { Device } from '@common/database/entities/device.entity';
import { DailyBatch } from '@common/database/entities/daily-batch.entity';
import { BaseEntity } from './base.entity';

/**
 * AnomalyEvent - stores detection events (risky / critical) with evidence.
 * - parameters: measured values that triggered the event
 * - baseline_reference: baseline snapshot id + medians used (for audit)
 * - deviation: computed deltas / percent changes
 */

export enum AnomalyRisk {
  LOW = 'low',
  RISKY = 'risky',
  CRITICAL = 'critical',
}

@Entity({ name: 'anomaly_events' })
@Index(['userId', 'detectedAt'])
@Index(['riskLevel'])
export class AnomalyEvent extends BaseEntity {
  @ManyToOne(() => User, (u) => u.anomalyEvents, { onDelete: 'CASCADE' })
  user: User;

  @Column({ name: 'user_id' })
  userId: string;

  // optional reference to the batch that contained the samples which triggered the event
  @ManyToOne(() => DailyBatch, { nullable: true, onDelete: 'SET NULL' })
  batch: DailyBatch | null;

  @Column({ name: 'batch_id', nullable: true, type: 'varchar' })
  batchId: string | null;

  // optional device reference (useful if multiple devices)
  @ManyToOne(() => Device, (d) => d.anomalyEvents, { nullable: true, onDelete: 'SET NULL' })
  device: Device | null;

  @Column({ type: 'varchar', name: 'device_id', nullable: true })
  deviceId: string | null;

  @Column({ type: 'timestamptz', name: 'detected_at' })
  detectedAt: Date;

  // e.g. { heartRate: 110, spo2: 89 }
  @Column({ type: 'jsonb', name: 'parameters' })
  parameters: Record<string, any>;

  // e.g. { baseline_snapshot_id: '...', median: { heartRate: 70 }, ... }
  @Column({ type: 'jsonb', name: 'baseline_reference', nullable: true })
  baselineReference: Record<string, any> | null;

  // e.g. { heartRate: { delta: 40, pct: 57 } }
  @Column({ type: 'jsonb', name: 'deviation', nullable: true })
  deviation: Record<string, any> | null;

  @Column({ type: 'enum', enum: AnomalyRisk, name: 'risk_level', default: AnomalyRisk.RISKY })
  riskLevel: AnomalyRisk;

  @Column({ type: 'varchar', nullable: true, name: 'triggered_by' })
  triggeredBy: string | null;

  @Column({ type: 'int', nullable: true, name: 'duration_seconds' })
  durationSeconds: number | null;

  @Column({ type: 'jsonb', nullable: true })
  context: Record<string, any> | null;

  @Column({ default: false })
  notified: boolean;

  // store user response (modal buttons, follow-up) as JSON
  @Column({ type: 'jsonb', name: 'user_response', nullable: true })
  userResponse: Record<string, any> | null;
}
