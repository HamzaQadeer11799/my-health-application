import { MigrationInterface, QueryRunner } from 'typeorm';

export class Init1761205566964 implements MigrationInterface {
  name = 'Init1761205566964';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."IDX_7881eaa8263e1049f8245460a2"`);
    await queryRunner.query(`ALTER TABLE "threshold_profiles" DROP COLUMN "name"`);
    await queryRunner.query(`ALTER TABLE "threshold_profiles" DROP COLUMN "description"`);
    await queryRunner.query(`ALTER TABLE "threshold_profiles" DROP COLUMN "rules_json"`);
    await queryRunner.query(`ALTER TABLE "threshold_profiles" DROP COLUMN "active"`);
    await queryRunner.query(`ALTER TABLE "threshold_profiles" DROP COLUMN "created_by"`);
    await queryRunner.query(
      `ALTER TABLE "threshold_profiles" ADD "user_id" character varying NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "threshold_profiles" ADD "parameter" character varying NOT NULL`,
    );
    await queryRunner.query(`ALTER TABLE "threshold_profiles" ADD "minThreshold" double precision`);
    await queryRunner.query(`ALTER TABLE "threshold_profiles" ADD "maxThreshold" double precision`);
    await queryRunner.query(
      `CREATE TYPE "public"."threshold_profiles_sensitivity_enum" AS ENUM('low', 'medium', 'high')`,
    );
    await queryRunner.query(
      `ALTER TABLE "threshold_profiles" ADD "sensitivity" "public"."threshold_profiles_sensitivity_enum" NOT NULL DEFAULT 'medium'`,
    );
    await queryRunner.query(
      `ALTER TABLE "threshold_profiles" ADD "isActive" boolean NOT NULL DEFAULT true`,
    );
    await queryRunner.query(`ALTER TABLE "threshold_profiles" ADD "userId" uuid`);
    await queryRunner.query(
      `ALTER TYPE "public"."daily_batches_platform_enum" RENAME TO "daily_batches_platform_enum_old"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."daily_batches_platform_enum" AS ENUM('ios', 'android', 'other')`,
    );
    await queryRunner.query(
      `ALTER TABLE "daily_batches" ALTER COLUMN "platform" TYPE "public"."daily_batches_platform_enum" USING "platform"::"text"::"public"."daily_batches_platform_enum"`,
    );
    await queryRunner.query(`DROP TYPE "public"."daily_batches_platform_enum_old"`);
    await queryRunner.query(
      `ALTER TYPE "public"."devices_platform_enum" RENAME TO "devices_platform_enum_old"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."devices_platform_enum" AS ENUM('ios', 'android', 'other')`,
    );
    await queryRunner.query(
      `ALTER TABLE "devices" ALTER COLUMN "platform" TYPE "public"."devices_platform_enum" USING "platform"::"text"::"public"."devices_platform_enum"`,
    );
    await queryRunner.query(`DROP TYPE "public"."devices_platform_enum_old"`);
    await queryRunner.query(
      `ALTER TYPE "public"."users_gender_enum" RENAME TO "users_gender_enum_old"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."users_gender_enum" AS ENUM('male', 'female', 'other')`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "gender" TYPE "public"."users_gender_enum" USING "gender"::"text"::"public"."users_gender_enum"`,
    );
    await queryRunner.query(`DROP TYPE "public"."users_gender_enum_old"`);
    await queryRunner.query(
      `ALTER TABLE "threshold_profiles" ADD CONSTRAINT "FK_e7b6d1010f83057404050ee6c68" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "threshold_profiles" DROP CONSTRAINT "FK_e7b6d1010f83057404050ee6c68"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."users_gender_enum_old" AS ENUM('MALE', 'FEMALE', 'OTHER')`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "gender" TYPE "public"."users_gender_enum_old" USING "gender"::"text"::"public"."users_gender_enum_old"`,
    );
    await queryRunner.query(`DROP TYPE "public"."users_gender_enum"`);
    await queryRunner.query(
      `ALTER TYPE "public"."users_gender_enum_old" RENAME TO "users_gender_enum"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."devices_platform_enum_old" AS ENUM('IOS', 'ANDROID', 'OTHER')`,
    );
    await queryRunner.query(
      `ALTER TABLE "devices" ALTER COLUMN "platform" TYPE "public"."devices_platform_enum_old" USING "platform"::"text"::"public"."devices_platform_enum_old"`,
    );
    await queryRunner.query(`DROP TYPE "public"."devices_platform_enum"`);
    await queryRunner.query(
      `ALTER TYPE "public"."devices_platform_enum_old" RENAME TO "devices_platform_enum"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."daily_batches_platform_enum_old" AS ENUM('IOS', 'ANDROID', 'OTHER')`,
    );
    await queryRunner.query(
      `ALTER TABLE "daily_batches" ALTER COLUMN "platform" TYPE "public"."daily_batches_platform_enum_old" USING "platform"::"text"::"public"."daily_batches_platform_enum_old"`,
    );
    await queryRunner.query(`DROP TYPE "public"."daily_batches_platform_enum"`);
    await queryRunner.query(
      `ALTER TYPE "public"."daily_batches_platform_enum_old" RENAME TO "daily_batches_platform_enum"`,
    );
    await queryRunner.query(`ALTER TABLE "threshold_profiles" DROP COLUMN "userId"`);
    await queryRunner.query(`ALTER TABLE "threshold_profiles" DROP COLUMN "isActive"`);
    await queryRunner.query(`ALTER TABLE "threshold_profiles" DROP COLUMN "sensitivity"`);
    await queryRunner.query(`DROP TYPE "public"."threshold_profiles_sensitivity_enum"`);
    await queryRunner.query(`ALTER TABLE "threshold_profiles" DROP COLUMN "maxThreshold"`);
    await queryRunner.query(`ALTER TABLE "threshold_profiles" DROP COLUMN "minThreshold"`);
    await queryRunner.query(`ALTER TABLE "threshold_profiles" DROP COLUMN "parameter"`);
    await queryRunner.query(`ALTER TABLE "threshold_profiles" DROP COLUMN "user_id"`);
    await queryRunner.query(`ALTER TABLE "threshold_profiles" ADD "created_by" character varying`);
    await queryRunner.query(
      `ALTER TABLE "threshold_profiles" ADD "active" boolean NOT NULL DEFAULT true`,
    );
    await queryRunner.query(`ALTER TABLE "threshold_profiles" ADD "rules_json" jsonb NOT NULL`);
    await queryRunner.query(`ALTER TABLE "threshold_profiles" ADD "description" text`);
    await queryRunner.query(`ALTER TABLE "threshold_profiles" ADD "name" character varying`);
    await queryRunner.query(
      `CREATE INDEX "IDX_7881eaa8263e1049f8245460a2" ON "threshold_profiles" ("active") `,
    );
  }
}
