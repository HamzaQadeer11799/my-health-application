import { MigrationInterface, QueryRunner } from 'typeorm';

export class Init1763534518967 implements MigrationInterface {
  name = 'Init1763534518967';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "prediction_reports" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "userId" character varying NOT NULL, "windowDays" integer NOT NULL, "modelUsed" character varying, "vitalsSummary" jsonb NOT NULL, "positiveSigns" jsonb NOT NULL, "predictedRisks" jsonb NOT NULL, "recommendations" jsonb NOT NULL, "meta" jsonb, CONSTRAINT "PK_a6e6b9479c47a89a22eea3c6a42" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "llm_reports" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "user_id" character varying NOT NULL, "inputSummary" jsonb NOT NULL, "output" jsonb NOT NULL, CONSTRAINT "PK_e6a517a87b9f978b8da0b53874a" PRIMARY KEY ("id"))`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "llm_reports"`);
    await queryRunner.query(`DROP TABLE "prediction_reports"`);
  }
}
