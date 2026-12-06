import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateVehicleAssignments1796579610876 implements MigrationInterface {
    name = 'CreateVehicleAssignments1796579610876'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "vehicle_assignments" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "assignedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "unassignedAt" TIMESTAMP WITH TIME ZONE, "driverId" uuid NOT NULL, "vehicleId" uuid NOT NULL, CONSTRAINT "PK_4c5e2468eb9c098d4cff2dd8545" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_b607592de3e152db39f2e2484b" ON "vehicle_assignments" ("driverId") WHERE "unassignedAt" IS NULL`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_5d751ffd0142c3116be0e70c03" ON "vehicle_assignments" ("vehicleId") WHERE "unassignedAt" IS NULL`);
        await queryRunner.query(`ALTER TABLE "vehicle_assignments" ADD CONSTRAINT "FK_0743adefd6ece1c9f409d64452a" FOREIGN KEY ("driverId") REFERENCES "drivers"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "vehicle_assignments" ADD CONSTRAINT "FK_a91dde056094ee6c07180dce983" FOREIGN KEY ("vehicleId") REFERENCES "vehicles"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "vehicle_assignments" DROP CONSTRAINT "FK_a91dde056094ee6c07180dce983"`);
        await queryRunner.query(`ALTER TABLE "vehicle_assignments" DROP CONSTRAINT "FK_0743adefd6ece1c9f409d64452a"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_5d751ffd0142c3116be0e70c03"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_b607592de3e152db39f2e2484b"`);
        await queryRunner.query(`DROP TABLE "vehicle_assignments"`);
    }

}
