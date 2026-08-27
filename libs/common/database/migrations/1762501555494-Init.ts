import { MigrationInterface, QueryRunner } from 'typeorm';

export class Init1762501555494 implements MigrationInterface {
  name = 'Init1762501555494';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "daily_batches" ADD "product_id" character varying`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "daily_batches" DROP COLUMN "product_id"`);
  }
}
