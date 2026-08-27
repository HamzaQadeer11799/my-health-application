import { MigrationInterface, QueryRunner } from 'typeorm';

export class Init1765519421822 implements MigrationInterface {
  name = 'Init1765519421822';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" ADD "heightInputUnit" character varying`);
    await queryRunner.query(`ALTER TABLE "users" ADD "weightInputUnit" character varying`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "weightInputUnit"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "heightInputUnit"`);
  }
}
