import { Entity, Column, Index, ManyToOne } from 'typeorm';
import { User } from '@common/database/entities/user.entity';
import { BaseEntity } from './base.entity';

/**
 * AuditLog - simple append-only audit storage for actions, useful for compliance.
 * Uses autoincrementing integer primary key for compactness.
 */

@Entity({ name: 'audit_logs' })
@Index(['userId', 'createdAt'])
export class AuditLog extends BaseEntity {
  @ManyToOne(() => User, (u) => u.auditLogs, { nullable: true, onDelete: 'SET NULL' })
  user: User | null;

  @Column({ name: 'user_id', nullable: true, type: 'varchar' })
  userId: string | null;

  @Column()
  action: string;

  @Column({ type: 'jsonb', nullable: true })
  meta: Record<string, any> | null;
}
