import { MigrationInterface, QueryRunner } from 'typeorm';

export class Init1762167877418 implements MigrationInterface {
  name = 'Init1762167877418';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."heart_rate_domain_rules_domaintype_enum" AS ENUM('HighHRRest', 'LowHRRest')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."heart_rate_domain_rules_gender_enum" AS ENUM('male', 'female', 'other')`,
    );
    await queryRunner.query(
      `CREATE TABLE "heart_rate_domain_rules" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "domainType" "public"."heart_rate_domain_rules_domaintype_enum" NOT NULL, "gender" "public"."heart_rate_domain_rules_gender_enum" NOT NULL, "ageTier" character varying NOT NULL, "bmiCategory" character varying NOT NULL, "risky" jsonb NOT NULL, "critical" jsonb NOT NULL, CONSTRAINT "PK_ffd3383bd9bcd1e182772af92aa" PRIMARY KEY ("id"))`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "heart_rate_domain_rules"`);
    await queryRunner.query(`DROP TYPE "public"."heart_rate_domain_rules_gender_enum"`);
    await queryRunner.query(`DROP TYPE "public"."heart_rate_domain_rules_domaintype_enum"`);
  }
}
