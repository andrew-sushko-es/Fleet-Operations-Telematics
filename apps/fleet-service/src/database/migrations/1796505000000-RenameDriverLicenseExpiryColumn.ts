import { MigrationInterface, QueryRunner } from 'typeorm';

export class RenameDriverLicenseExpiryColumn1796505000000
  implements MigrationInterface
{
  name = 'RenameDriverLicenseExpiryColumn1796505000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE "drivers" RENAME COLUMN "licenseExpiredAt" TO "licenseExpiresAt"',
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE "drivers" RENAME COLUMN "licenseExpiresAt" TO "licenseExpiredAt"',
    );
  }
}
