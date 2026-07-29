-- Expand property types for residential + commercial variants
ALTER TABLE `properties`
  MODIFY COLUMN `type` ENUM(
    'apartment',
    'condominium',
    'studio',
    'villa',
    'duplex',
    'commercial',
    'office',
    'shop',
    'warehouse',
    'land'
  ) NOT NULL;
