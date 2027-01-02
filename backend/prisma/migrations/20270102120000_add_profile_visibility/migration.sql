-- AlterTable
ALTER TABLE `Profile` ADD COLUMN `visibleToCompanies` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `visibleToCompaniesAt` DATETIME(3) NULL;
