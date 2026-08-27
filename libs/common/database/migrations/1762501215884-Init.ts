import { MigrationInterface, QueryRunner } from 'typeorm';

export class Init1762501215884 implements MigrationInterface {
  name = 'Init1762501215884';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "vital_samples" ADD "product_id" character varying`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "vital_samples" DROP COLUMN "product_id"`);
  }
}
