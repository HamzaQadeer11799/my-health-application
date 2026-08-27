import { Column, Entity } from 'typeorm';
import { BaseEntity } from './base.entity';
import { Gender, HRDomainType } from './enums';

@Entity('heart_rate_domain_rules')
export class HeartRateDomainRule extends BaseEntity {
  @Column({ type: 'enum', enum: HRDomainType })
  domainType: HRDomainType;

  @Column({ type: 'enum', enum: Gender })
  gender: Gender;

  @Column({ type: 'varchar' })
  ageTier: string; // e.g., '20s', '30s', '80s'

  @Column()
  bmiCategory: string; // e.g., 'Normal', 'Overweight'

  @Column('jsonb')
  risky: { hr: number; duration: number };

  @Column('jsonb')
  critical: { hr: number; duration: number };
}
