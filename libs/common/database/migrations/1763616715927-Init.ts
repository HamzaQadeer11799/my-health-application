import { MigrationInterface, QueryRunner } from 'typeorm';

export class Init1763616715927 implements MigrationInterface {
  name = 'Init1763616715927';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "step_minutes" ADD "created_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "step_minutes" ADD "updated_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "daylight_minutes" ADD "created_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "daylight_minutes" ADD "updated_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "sleep_segments" ADD "updated_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "daily_batches" ADD "created_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "daily_batches" ADD "updated_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "anomaly_events" ADD "updated_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "notifications" ADD "updated_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "devices" ADD "updated_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "baseline_percentiles" ADD "created_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "baseline_percentiles" ADD "updated_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "baseline_snapshots" ADD "created_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "baseline_snapshots" ADD "updated_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "daily_checks" ADD "updated_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "audit_logs" ADD "updated_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(`ALTER TABLE "users" ADD "occupation" character varying`);
    await queryRunner.query(
      `ALTER TABLE "vital_samples" ADD "created_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "vital_samples" ADD "updated_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "day_summaries" ADD "created_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "day_summaries" ADD "updated_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "step_minutes" DROP CONSTRAINT "PK_56034aec6371ac4871d86db1462"`,
    );
    await queryRunner.query(`ALTER TABLE "step_minutes" DROP COLUMN "id"`);
    await queryRunner.query(
      `ALTER TABLE "step_minutes" ADD "id" uuid NOT NULL DEFAULT uuid_generate_v4()`,
    );
    await queryRunner.query(
      `ALTER TABLE "step_minutes" ADD CONSTRAINT "PK_56034aec6371ac4871d86db1462" PRIMARY KEY ("id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "daylight_minutes" DROP CONSTRAINT "PK_e6643d696d4706829f7634a477d"`,
    );
    await queryRunner.query(`ALTER TABLE "daylight_minutes" DROP COLUMN "id"`);
    await queryRunner.query(
      `ALTER TABLE "daylight_minutes" ADD "id" uuid NOT NULL DEFAULT uuid_generate_v4()`,
    );
    await queryRunner.query(
      `ALTER TABLE "daylight_minutes" ADD CONSTRAINT "PK_e6643d696d4706829f7634a477d" PRIMARY KEY ("id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "audit_logs" DROP CONSTRAINT "PK_1bb179d048bbc581caa3b013439"`,
    );
    await queryRunner.query(`ALTER TABLE "audit_logs" DROP COLUMN "id"`);
    await queryRunner.query(
      `ALTER TABLE "audit_logs" ADD "id" uuid NOT NULL DEFAULT uuid_generate_v4()`,
    );
    await queryRunner.query(
      `ALTER TABLE "audit_logs" ADD CONSTRAINT "PK_1bb179d048bbc581caa3b013439" PRIMARY KEY ("id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "vital_samples" DROP CONSTRAINT "PK_3ba3c3239fed8f3f3ecb261522c"`,
    );
    await queryRunner.query(`ALTER TABLE "vital_samples" DROP COLUMN "id"`);
    await queryRunner.query(
      `ALTER TABLE "vital_samples" ADD "id" uuid NOT NULL DEFAULT uuid_generate_v4()`,
    );
    await queryRunner.query(
      `ALTER TABLE "vital_samples" ADD CONSTRAINT "PK_3ba3c3239fed8f3f3ecb261522c" PRIMARY KEY ("id")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "vital_samples" DROP CONSTRAINT "PK_3ba3c3239fed8f3f3ecb261522c"`,
    );
    await queryRunner.query(`ALTER TABLE "vital_samples" DROP COLUMN "id"`);
    await queryRunner.query(`ALTER TABLE "vital_samples" ADD "id" SERIAL NOT NULL`);
    await queryRunner.query(
      `ALTER TABLE "vital_samples" ADD CONSTRAINT "PK_3ba3c3239fed8f3f3ecb261522c" PRIMARY KEY ("id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "audit_logs" DROP CONSTRAINT "PK_1bb179d048bbc581caa3b013439"`,
    );
    await queryRunner.query(`ALTER TABLE "audit_logs" DROP COLUMN "id"`);
    await queryRunner.query(`ALTER TABLE "audit_logs" ADD "id" BIGSERIAL NOT NULL`);
    await queryRunner.query(
      `ALTER TABLE "audit_logs" ADD CONSTRAINT "PK_1bb179d048bbc581caa3b013439" PRIMARY KEY ("id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "daylight_minutes" DROP CONSTRAINT "PK_e6643d696d4706829f7634a477d"`,
    );
    await queryRunner.query(`ALTER TABLE "daylight_minutes" DROP COLUMN "id"`);
    await queryRunner.query(`ALTER TABLE "daylight_minutes" ADD "id" SERIAL NOT NULL`);
    await queryRunner.query(
      `ALTER TABLE "daylight_minutes" ADD CONSTRAINT "PK_e6643d696d4706829f7634a477d" PRIMARY KEY ("id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "step_minutes" DROP CONSTRAINT "PK_56034aec6371ac4871d86db1462"`,
    );
    await queryRunner.query(`ALTER TABLE "step_minutes" DROP COLUMN "id"`);
    await queryRunner.query(`ALTER TABLE "step_minutes" ADD "id" SERIAL NOT NULL`);
    await queryRunner.query(
      `ALTER TABLE "step_minutes" ADD CONSTRAINT "PK_56034aec6371ac4871d86db1462" PRIMARY KEY ("id")`,
    );
    await queryRunner.query(`ALTER TABLE "day_summaries" DROP COLUMN "updated_at"`);
    await queryRunner.query(`ALTER TABLE "day_summaries" DROP COLUMN "created_at"`);
    await queryRunner.query(`ALTER TABLE "vital_samples" DROP COLUMN "updated_at"`);
    await queryRunner.query(`ALTER TABLE "vital_samples" DROP COLUMN "created_at"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "occupation"`);
    await queryRunner.query(`ALTER TABLE "audit_logs" DROP COLUMN "updated_at"`);
    await queryRunner.query(`ALTER TABLE "daily_checks" DROP COLUMN "updated_at"`);
    await queryRunner.query(`ALTER TABLE "baseline_snapshots" DROP COLUMN "updated_at"`);
    await queryRunner.query(`ALTER TABLE "baseline_snapshots" DROP COLUMN "created_at"`);
    await queryRunner.query(`ALTER TABLE "baseline_percentiles" DROP COLUMN "updated_at"`);
    await queryRunner.query(`ALTER TABLE "baseline_percentiles" DROP COLUMN "created_at"`);
    await queryRunner.query(`ALTER TABLE "devices" DROP COLUMN "updated_at"`);
    await queryRunner.query(`ALTER TABLE "notifications" DROP COLUMN "updated_at"`);
    await queryRunner.query(`ALTER TABLE "anomaly_events" DROP COLUMN "updated_at"`);
    await queryRunner.query(`ALTER TABLE "daily_batches" DROP COLUMN "updated_at"`);
    await queryRunner.query(`ALTER TABLE "daily_batches" DROP COLUMN "created_at"`);
    await queryRunner.query(`ALTER TABLE "sleep_segments" DROP COLUMN "updated_at"`);
    await queryRunner.query(`ALTER TABLE "daylight_minutes" DROP COLUMN "updated_at"`);
    await queryRunner.query(`ALTER TABLE "daylight_minutes" DROP COLUMN "created_at"`);
    await queryRunner.query(`ALTER TABLE "step_minutes" DROP COLUMN "updated_at"`);
    await queryRunner.query(`ALTER TABLE "step_minutes" DROP COLUMN "created_at"`);
  }
}
