import { MigrationInterface, QueryRunner } from "typeorm";

export class AddVehicleOdometer1796853694516 implements MigrationInterface {
    name = 'AddVehicleOdometer1796853694516'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "vehicles" ADD "currentOdometer" integer`);
        await queryRunner.query(`ALTER TABLE "vehicles" ADD CONSTRAINT "OdometerNullGreaterThenZero" CHECK ("currentOdometer" IS NULL OR "currentOdometer" >= 0)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "vehicles" DROP CONSTRAINT "OdometerNullGreaterThenZero"`);
        await queryRunner.query(`ALTER TABLE "vehicles" DROP COLUMN "currentOdometer"`);
    }

}
