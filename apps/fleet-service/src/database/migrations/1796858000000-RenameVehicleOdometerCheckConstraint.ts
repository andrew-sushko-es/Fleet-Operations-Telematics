import { MigrationInterface, QueryRunner } from 'typeorm';

export class RenameVehicleOdometerCheckConstraint1796858000000
  implements MigrationInterface
{
  name = 'RenameVehicleOdometerCheckConstraint1796858000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE "vehicles" RENAME CONSTRAINT "OdometerNullGreaterThenZero" TO "CHK_vehicles_current_odometer_non_negative"',
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE "vehicles" RENAME CONSTRAINT "CHK_vehicles_current_odometer_non_negative" TO "OdometerNullGreaterThenZero"',
    );
  }
}
