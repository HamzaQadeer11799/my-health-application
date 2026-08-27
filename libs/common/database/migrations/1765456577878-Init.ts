import { MigrationInterface, QueryRunner } from 'typeorm';

export class Init1765456577878 implements MigrationInterface {
  name = 'Init1765456577878';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "daily_feeling_status" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "userId" character varying NOT NULL, "date" date NOT NULL, "isWell" boolean NOT NULL, "notificationSent" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_b604b1315b15501a589c95816c6" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_4a6dbd661a06151881ee812772" ON "daily_feeling_status" ("userId", "date") `,
    );
    await queryRunner.query(`ALTER TABLE "users" ADD "device_identifier" character varying`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "device_identifier"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_4a6dbd661a06151881ee812772"`);
    await queryRunner.query(`DROP TABLE "daily_feeling_status"`);
  }
}
