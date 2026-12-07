import { MigrationInterface, QueryRunner } from 'typeorm';

export class RenameVehicleAssignmentIndexes1796580000000
  implements MigrationInterface
{
  name = 'RenameVehicleAssignmentIndexes1796580000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER INDEX "public"."IDX_b607592de3e152db39f2e2484b" RENAME TO "UQ_vehicle_assignments_active_driver"',
    );
    await queryRunner.query(
      'ALTER INDEX "public"."IDX_5d751ffd0142c3116be0e70c03" RENAME TO "UQ_vehicle_assignments_active_vehicle"',
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER INDEX "public"."UQ_vehicle_assignments_active_vehicle" RENAME TO "IDX_5d751ffd0142c3116be0e70c03"',
    );
    await queryRunner.query(
      'ALTER INDEX "public"."UQ_vehicle_assignments_active_driver" RENAME TO "IDX_b607592de3e152db39f2e2484b"',
    );
  }
}
