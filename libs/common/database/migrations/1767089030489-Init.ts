import { MigrationInterface, QueryRunner } from 'typeorm';

export class Init1767089030489 implements MigrationInterface {
  name = 'Init1767089030489';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "user_custom_baselines" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "userId" uuid NOT NULL, "parameter" character varying(50) NOT NULL, "min" integer NOT NULL, "max" integer NOT NULL, "isCustom" boolean NOT NULL DEFAULT true, "status" boolean NOT NULL DEFAULT true, CONSTRAINT "UQ_9e99a0b7bc911eb7f0b4975a628" UNIQUE ("userId", "parameter"), CONSTRAINT "PK_523157fc11857ad122b0f39d72e" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_7c67b2638794124dd633d022cc" ON "user_custom_baselines" ("userId") `,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."IDX_7c67b2638794124dd633d022cc"`);
    await queryRunner.query(`DROP TABLE "user_custom_baselines"`);
  }
}
