import { Entity, Column } from 'typeorm';
import { BaseEntity } from './base.entity';

@Entity('prediction_reports')
export class PredictionReport extends BaseEntity {
  @Column()
  userId: string;

  @Column({ type: 'int' })
  windowDays: number;

  @Column({ type: 'varchar', nullable: true })
  modelUsed?: string;

  @Column({ type: 'jsonb' })
  vitalsSummary: any;

  @Column({ type: 'jsonb' })
  positiveSigns: any[];

  @Column({ type: 'jsonb' })
  predictedRisks: any[];

  @Column({ type: 'jsonb' })
  recommendations: any[];

  @Column({ type: 'jsonb', nullable: true })
  meta?: any;
}
