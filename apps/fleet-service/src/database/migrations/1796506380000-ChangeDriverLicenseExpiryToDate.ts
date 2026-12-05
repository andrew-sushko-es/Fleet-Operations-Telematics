import { MigrationInterface, QueryRunner } from 'typeorm';

export class ChangeDriverLicenseExpiryToDate1796506380000
  implements MigrationInterface
{
  name = 'ChangeDriverLicenseExpiryToDate1796506380000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE "drivers" ALTER COLUMN "licenseExpiresAt" TYPE date USING ("licenseExpiresAt" AT TIME ZONE \'UTC\')::date',
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE "drivers" ALTER COLUMN "licenseExpiresAt" TYPE timestamp with time zone USING ("licenseExpiresAt"::timestamp AT TIME ZONE \'UTC\')',
    );
  }
}
