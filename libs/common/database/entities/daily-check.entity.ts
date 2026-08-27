import { Entity, Column, ManyToOne, Unique } from 'typeorm';
import { User } from '@common/database/entities/user.entity';
import { BaseEntity } from './base.entity';

@Entity({ name: 'daily_checks' })
@Unique(['userId', 'checkDate'])
export class DailyCheck extends BaseEntity {
  @ManyToOne(() => User, (u) => u.dailyChecks, { onDelete: 'CASCADE' })
  user: User;

  @Column({ name: 'user_id' })
  userId: string;

  @Column({ type: 'date', name: 'check_date' })
  checkDate: string;

  @Column({ name: 'felt_normal' })
  feltNormal: boolean;

  @Column({ nullable: true })
  source: string;
}
