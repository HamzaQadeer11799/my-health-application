import { MigrationInterface, QueryRunner } from 'typeorm';

export class Init1762241013297 implements MigrationInterface {
  name = 'Init1762241013297';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."heart_rate_baselines_context_enum" AS ENUM('resting', 'walking')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."heart_rate_baselines_gender_enum" AS ENUM('male', 'female', 'other')`,
    );
    await queryRunner.query(
      `CREATE TABLE "heart_rate_baselines" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "context" "public"."heart_rate_baselines_context_enum" NOT NULL, "ageGroup" character varying NOT NULL, "gender" "public"."heart_rate_baselines_gender_enum" NOT NULL, "bmiCategory" character varying NOT NULL, "minHR" double precision NOT NULL, "maxHR" double precision NOT NULL, "staticBaseline" double precision, CONSTRAINT "PK_f67990d285869d6f663982bbbfa" PRIMARY KEY ("id"))`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "heart_rate_baselines"`);
    await queryRunner.query(`DROP TYPE "public"."heart_rate_baselines_gender_enum"`);
    await queryRunner.query(`DROP TYPE "public"."heart_rate_baselines_context_enum"`);
  }
}
