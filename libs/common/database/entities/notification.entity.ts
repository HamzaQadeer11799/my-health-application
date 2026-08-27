import { Entity, Column, ManyToOne, Index } from 'typeorm';
import { User } from './user.entity';
import { AnomalyEvent } from './anomaly-event.entity';
import { Device } from './device.entity';
import { BaseEntity } from './base.entity';

/**
 * Notification - logs outbound notifications/attempts for audit and retries.
 * channel: 'push'|'inapp'|'sms'|'email'
 * content: arbitrary payload sent
 * delivery_meta: provider response (FCM/APNs, Twilio etc)
 */

@Entity({ name: 'notifications' })
@Index(['userId', 'sentAt'])
export class Notification extends BaseEntity {
  @ManyToOne(() => User, (u) => u.notifications, { onDelete: 'CASCADE' })
  user: User;

  @Column({ name: 'user_id' })
  userId: string;

  @ManyToOne(() => AnomalyEvent, { nullable: true, onDelete: 'SET NULL' })
  anomalyEvent: AnomalyEvent | null;

  @Column({ type: 'varchar', name: 'anomaly_event_id', nullable: true })
  anomalyEventId: string | null;

  @ManyToOne(() => Device, (d) => d.notifications, { nullable: true, onDelete: 'SET NULL' })
  device: Device | null;

  @Column({ name: 'device_id', nullable: true, type: 'varchar' })
  deviceId: string | null;

  @Column({ nullable: true })
  channel: string; // e.g. 'push', 'inapp', 'sms'

  @Column({ type: 'jsonb' })
  content: Record<string, any>;

  @Column({ type: 'timestamptz', name: 'sent_at', default: () => 'now()' })
  sentAt: Date;

  @Column({ default: false })
  delivered: boolean;

  @Column({ type: 'jsonb', name: 'delivery_meta', nullable: true })
  deliveryMeta: Record<string, any> | null;
}
