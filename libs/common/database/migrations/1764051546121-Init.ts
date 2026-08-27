import { MigrationInterface, QueryRunner } from 'typeorm';

export class Init1764051546121 implements MigrationInterface {
  name = 'Init1764051546121';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "medical_notes"`);
    await queryRunner.query(`ALTER TABLE "users" ADD "medical_notes" text`);
    await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "routines" SET DEFAULT '[]'`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "occupation"`);
    await queryRunner.query(`ALTER TABLE "users" ADD "occupation" jsonb`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "occupation"`);
    await queryRunner.query(`ALTER TABLE "users" ADD "occupation" character varying`);
    await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "routines" DROP DEFAULT`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "medical_notes"`);
    await queryRunner.query(`ALTER TABLE "users" ADD "medical_notes" jsonb`);
  }
}
