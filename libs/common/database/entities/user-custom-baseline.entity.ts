import { Entity, Column, Unique, Index } from 'typeorm';
import { BaseEntity } from './base.entity';

@Entity('user_custom_baselines')
@Unique(['userId', 'parameter'])
export class UserCustomBaseline extends BaseEntity {
  @Index()
  @Column({ type: 'uuid' })
  userId: string;

  @Column({ type: 'varchar', length: 50 })
  parameter: string; // e.g. restingHeartRate

  @Column({ type: 'int' })
  min: number;

  @Column({ type: 'int' })
  max: number;

  @Column({ type: 'boolean', default: true })
  isCustom: boolean;

  @Column({ type: 'boolean', default: true })
  status: boolean;
}
