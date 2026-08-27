import { Entity, Column, ManyToOne, OneToMany, Index } from 'typeorm';
import { User } from '@common/database/entities/user.entity';
import { DailyBatch } from '@common/database/entities/daily-batch.entity';
import { AnomalyEvent } from '@common/database/entities/anomaly-event.entity';
import { Notification } from '@common/database/entities/notification.entity';
import { Platform } from './enums';
import { BaseEntity } from './base.entity';

@Entity('devices')
@Index(['userId'])
export class Device extends BaseEntity {
  @Column({ name: 'user_id', nullable: true })
  userId?: string;

  @ManyToOne(() => User, (user) => user.devices, { onDelete: 'CASCADE' })
  user?: User;

  @Column({ nullable: true })
  provider?: string;

  @Column({ type: 'enum', enum: Platform, nullable: true })
  platform?: Platform;

  @Column({ name: 'device_identifier', nullable: true })
  deviceIdentifier?: string;

  @Column({ nullable: true })
  model?: string;

  @Column({ nullable: true })
  bundle?: string;

  @Column({ name: 'system_version', nullable: true })
  systemVersion?: string;

  @Column({ name: 'firmware_version', nullable: true })
  firmwareVersion?: string;

  @Column({ name: 'last_seen', nullable: true })
  lastSeen?: Date;

  @OneToMany(() => DailyBatch, (batch) => batch.device)
  dailyBatches: DailyBatch[];

  @OneToMany(() => AnomalyEvent, (a) => a.device)
  anomalyEvents: AnomalyEvent[];

  @OneToMany(() => Notification, (n) => n.device)
  notifications: Notification[];
}
