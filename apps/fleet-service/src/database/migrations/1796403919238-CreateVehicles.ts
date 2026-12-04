import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateVehicles1796403919238 implements MigrationInterface {
  name = 'CreateVehicles1796403919238';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."vehicles_status_enum" AS ENUM('available', 'assigned', 'in_service')`,
    );
    await queryRunner.query(
      `CREATE TABLE "vehicles" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "registrationNumber" character varying(20) NOT NULL, "make" character varying(50) NOT NULL, "model" character varying(50) NOT NULL, "year" smallint NOT NULL, "status" "public"."vehicles_status_enum" NOT NULL DEFAULT 'available', "isActive" boolean NOT NULL DEFAULT true, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_7efe158ba0ac7b54ffecbfe0a3a" UNIQUE ("registrationNumber"), CONSTRAINT "PK_18d8646b59304dce4af3a9e35b6" PRIMARY KEY ("id"))`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "vehicles"`);
    await queryRunner.query(`DROP TYPE "public"."vehicles_status_enum"`);
  }
}
