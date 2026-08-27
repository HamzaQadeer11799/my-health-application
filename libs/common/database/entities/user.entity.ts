import { Entity, Column, OneToMany, AfterLoad } from 'typeorm';
import { Device } from '@common/database/entities/device.entity';
import { DailyBatch } from '@common/database/entities/daily-batch.entity';
import { BaselineSnapshot } from '@common/database/entities/baseline-snapshot.entity';
import { AnomalyEvent } from '@common/database/entities/anomaly-event.entity';
import { Notification } from '@common/database/entities/notification.entity';
import { DailyCheck } from '@common/database/entities/daily-check.entity';
import { AuditLog } from '@common/database/entities/audit-log.entity';
import { Gender } from './enums';
import { BaseEntity } from './base.entity';
import { UserProduct } from './user-product.entity';

@Entity('users')
export class User extends BaseEntity {
  @Column({ unique: true, nullable: true })
  email?: string;

  @Column({ default: 'pass@123' })
  password: string;

  // ========== CHANGED: Keep dob as Date ==========
  @Column({ default: null })
  dob?: Date;

  @Column({ type: 'enum', enum: Gender, nullable: true })
  gender?: Gender;

  @Column({ name: 'height_cm', type: 'float', nullable: true })
  heightCm?: number;

  @Column({ name: 'weight_kg', type: 'float', nullable: true })
  weightKg?: number;

  @Column({ type: 'varchar', nullable: true })
  heightInputUnit?: 'cm' | 'ft' | 'in';

  @Column({ type: 'varchar', nullable: true })
  weightInputUnit?: 'kg' | 'lbs';

  @Column({ name: 'blood_type', nullable: true })
  bloodType?: string;

  // ========== CHANGED: From jsonb to text for simple string storage ==========
  @Column({ name: 'medical_notes', type: 'text', nullable: true })
  medicalNotes?: string;

  // ========== CHANGED: From generic jsonb to string array for routine IDs ==========
  @Column({ type: 'jsonb', nullable: true, default: '[]' })
  routines?: string[];

  // ========== CHANGED: From varchar to jsonb for structured occupation data ==========
  @Column({ type: 'jsonb', nullable: true })
  occupation?: {
    category: string;
    title: string;
    is_custom: boolean;
  };

  @OneToMany(() => Device, (device) => device.user)
  devices: Device[];

  @OneToMany(() => DailyBatch, (batch) => batch.user)
  dailyBatches: DailyBatch[];

  @OneToMany(() => BaselineSnapshot, (b) => b.user)
  baselineSnapshots: BaselineSnapshot[];

  @OneToMany(() => AnomalyEvent, (a) => a.user)
  anomalyEvents: AnomalyEvent[];

  @OneToMany(() => Notification, (n) => n.user)
  notifications: Notification[];

  @OneToMany(() => DailyCheck, (c) => c.user)
  dailyChecks: DailyCheck[];

  @OneToMany(() => AuditLog, (a) => a.user)
  auditLogs: AuditLog[];

  @OneToMany(() => UserProduct, (up) => up.user)
  userProducts: UserProduct[];

  @Column({ name: 'main_app_id', type: 'varchar', unique: true, nullable: true })
  mainAppId?: string;

  @Column({ name: 'device_identifier', nullable: true })
  deviceIdentifier?: string;

  @Column({ name: 'fcm_token', type: 'text', nullable: true })
  fcmToken: string | null;

  @Column({ name: 'is_watch_connected', type: 'boolean', default: false })
  isWatchConnected: boolean;

  @Column({ name: 'watch_connection_updated_at', type: 'timestamptz', nullable: true })
  watchConnectionUpdatedAt?: Date;

  @Column({ name: 'device_type', type: 'text', nullable: true })
  deviceType?: string;

  // ========== CHANGED: Added detailed age breakdown ==========
  ageYears?: number;
  ageMonths?: number;
  ageDays?: number;
  bmi?: number;
  bmiCategory?: string;

  @AfterLoad()
  computeDerivedFields() {
    const today = new Date();

    // ========== CHANGED: Detailed age calculation with years, months, days ==========
    if (this.dob) {
      const dob = new Date(this.dob);

      let years = today.getFullYear() - dob.getFullYear();
      let months = today.getMonth() - dob.getMonth();
      let days = today.getDate() - dob.getDate();

      // Adjust if days are negative
      if (days < 0) {
        months--;
        const lastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
        days += lastMonth.getDate();
      }

      // Adjust if months are negative
      if (months < 0) {
        years--;
        months += 12;
      }

      this.ageYears = years;
      this.ageMonths = months;
      this.ageDays = days;
    }

    // BMI calculation (unchanged)
    if (this.heightCm && this.weightKg) {
      const heightM = this.heightCm / 100;
      this.bmi = +(this.weightKg / (heightM * heightM)).toFixed(1);

      if (this.bmi < 18.5) this.bmiCategory = 'Underweight';
      else if (this.bmi < 25) this.bmiCategory = 'Normal';
      else if (this.bmi < 30) this.bmiCategory = 'Overweight';
      else this.bmiCategory = 'Obese';
    }
  }
}
