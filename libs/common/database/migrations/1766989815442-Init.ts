import { MigrationInterface, QueryRunner } from 'typeorm';

export class Init1766989815442 implements MigrationInterface {
  name = 'Init1766989815442';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "health_data" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "user_id" character varying NOT NULL, "blood_pressure" jsonb NOT NULL, "blood_oxygen" double precision NOT NULL, "body_temperature" double precision NOT NULL, "heart_rate" double precision NOT NULL, "tag" character varying NOT NULL, "is_danger" boolean NOT NULL DEFAULT false, "is_risk" boolean NOT NULL DEFAULT false, "userId" uuid, CONSTRAINT "PK_ffef5f246975d81edbc2707c39c" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_9ad33eb5ef01635174ea4ca6f3" ON "health_data" ("tag") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_d2d2de1d464d3c0d17475c642e" ON "health_data" ("user_id", "tag") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_2e742f3efd602ede594e51bd88" ON "health_data" ("user_id", "created_at") `,
    );
    await queryRunner.query(
      `ALTER TABLE "health_data" ADD CONSTRAINT "FK_564c15820a2395ce4316377b8e3" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "health_data" DROP CONSTRAINT "FK_564c15820a2395ce4316377b8e3"`,
    );
    await queryRunner.query(`DROP INDEX "public"."IDX_2e742f3efd602ede594e51bd88"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_d2d2de1d464d3c0d17475c642e"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_9ad33eb5ef01635174ea4ca6f3"`);
    await queryRunner.query(`DROP TABLE "health_data"`);
  }
}
