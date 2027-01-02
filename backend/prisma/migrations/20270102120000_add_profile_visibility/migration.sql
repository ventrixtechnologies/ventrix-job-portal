-- AlterTable
ALTER TABLE `Profile` ADD COLUMN `visibleToCompanies` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `visibleToCompaniesAt` DATETIME(3) NULL;
