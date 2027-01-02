-- Job seeker profiles are visible to Ventrix Hire companies by default.
-- The first release created this column with DEFAULT false, so switch the
-- default and turn visibility on for every existing profile.
ALTER TABLE `Profile` ALTER COLUMN `visibleToCompanies` SET DEFAULT true;
UPDATE `Profile` SET `visibleToCompanies` = true;
