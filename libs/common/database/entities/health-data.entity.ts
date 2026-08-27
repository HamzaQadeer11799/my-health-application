import { Entity, Column, ManyToOne, Index } from 'typeorm';
import { User } from '@common/database/entities/user.entity';
import { BaseEntity } from './base.entity';

@Entity('health_data')
@Index(['userId', 'createdAt'])
@Index(['userId', 'tag'])
@Index(['tag'])
export class HealthData extends BaseEntity {
  @Column({ name: 'user_id' })
  userId: string;

  @ManyToOne(() => User, (u) => u.id, { onDelete: 'CASCADE' })
  user: User;

  @Column({ name: 'blood_pressure', type: 'jsonb' })
  bloodPressure: {
    systolic: number;
    diastolic: number;
  };

  @Column({ name: 'blood_oxygen', type: 'float' })
  bloodOxygen: number;

  @Column({ name: 'body_temperature', type: 'float' })
  bodyTemperature: number;

  @Column({ name: 'heart_rate', type: 'float' })
  heartRate: number;

  @Column({ type: 'varchar' })
  tag: string;

  @Column({ name: 'is_danger', type: 'boolean', default: false })
  isDanger: boolean;

  @Column({ name: 'is_risk', type: 'boolean', default: false })
  isRisk: boolean;
}
