import { Entity, Column } from 'typeorm';
import { Gender, HeartRateContext } from './enums';
import { BaseEntity } from './base.entity';

@Entity('heart_rate_baselines')
export class HeartRateBaseline extends BaseEntity {
  @Column({ type: 'enum', enum: HeartRateContext })
  context: HeartRateContext;

  @Column()
  ageGroup: string; // e.g. "20s", "30s", "40s"

  @Column({ type: 'enum', enum: Gender })
  gender: Gender; // "Male" | "Female"

  @Column()
  bmiCategory: string; // "Underweight", "Normal", "Overweight", "Obese"

  @Column('float')
  minHR: number;

  @Column('float')
  maxHR: number;

  @Column('float', { nullable: true })
  staticBaseline?: number;
}
