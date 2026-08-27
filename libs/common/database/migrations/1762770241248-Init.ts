import { MigrationInterface, QueryRunner } from 'typeorm';

export class Init1762770241248 implements MigrationInterface {
  name = 'Init1762770241248';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" ADD "main_app_id" character varying`);
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "UQ_a096e8a09e4e54f598ffb93d7c9" UNIQUE ("main_app_id")`,
    );
    await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "password" SET DEFAULT 'pass@123'`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "password" DROP DEFAULT`);
    await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT "UQ_a096e8a09e4e54f598ffb93d7c9"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "main_app_id"`);
  }
}
