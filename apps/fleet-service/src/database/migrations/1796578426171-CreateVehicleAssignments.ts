import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateVehicleAssignments1796578426171 implements MigrationInterface {
    name = 'CreateVehicleAssignments1796578426171'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "vehicle-assignments" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "assignedAt" TIMESTAMP WITH TIME ZONE NOT NULL, "unassignedAt" TIMESTAMP WITH TIME ZONE, "driverId" uuid NOT NULL, "vehicleId" uuid NOT NULL, CONSTRAINT "PK_2b7a4186218d7fa3feba67df698" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_6e7d3bb32090c7ea48e58859d1" ON "vehicle-assignments" ("driverId") WHERE "unassignedAt" IS NULL`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_2fe3dc7f19497173b56732ad5f" ON "vehicle-assignments" ("vehicleId") WHERE "unassignedAt" IS NULL`);
        await queryRunner.query(`ALTER TABLE "vehicle-assignments" ADD CONSTRAINT "FK_f70ee1b0d921e4aaa88cf6d3921" FOREIGN KEY ("driverId") REFERENCES "drivers"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "vehicle-assignments" ADD CONSTRAINT "FK_bcc787dbd94d1904fd450b8fa7a" FOREIGN KEY ("vehicleId") REFERENCES "vehicles"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "vehicle-assignments" DROP CONSTRAINT "FK_bcc787dbd94d1904fd450b8fa7a"`);
        await queryRunner.query(`ALTER TABLE "vehicle-assignments" DROP CONSTRAINT "FK_f70ee1b0d921e4aaa88cf6d3921"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_2fe3dc7f19497173b56732ad5f"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_6e7d3bb32090c7ea48e58859d1"`);
        await queryRunner.query(`DROP TABLE "vehicle-assignments"`);
    }

}
