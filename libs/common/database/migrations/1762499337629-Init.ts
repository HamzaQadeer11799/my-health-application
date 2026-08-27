import { MigrationInterface, QueryRunner } from 'typeorm';

export class Init1762499337629 implements MigrationInterface {
  name = 'Init1762499337629';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "products" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "name" character varying NOT NULL, "description" character varying, "api_key" character varying, "isActive" boolean NOT NULL DEFAULT true, CONSTRAINT "UQ_4c9fb58de893725258746385e16" UNIQUE ("name"), CONSTRAINT "UQ_b92214b78d85ac5d1fa6e496672" UNIQUE ("api_key"), CONSTRAINT "PK_0806c755e0aca124e67c0cf6d7d" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "user_products" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "userId" uuid NOT NULL, "productId" uuid NOT NULL, "preferences" jsonb, CONSTRAINT "UQ_0dc1354e431df7cef7cc7a98b3d" UNIQUE ("userId", "productId"), CONSTRAINT "PK_347cc741febfe07d6d46d048fb4" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_products" ADD CONSTRAINT "FK_41f6a2a2b164dc884c7d2624372" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_products" ADD CONSTRAINT "FK_571654966d6b6b3eb34b5a03b63" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "user_products" DROP CONSTRAINT "FK_571654966d6b6b3eb34b5a03b63"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_products" DROP CONSTRAINT "FK_41f6a2a2b164dc884c7d2624372"`,
    );
    await queryRunner.query(`DROP TABLE "user_products"`);
    await queryRunner.query(`DROP TABLE "products"`);
  }
}
