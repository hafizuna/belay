-- Branding: logo, favicon, and theme colors
ALTER TABLE `site_settings` ADD COLUMN `logo` VARCHAR(500) NULL;
ALTER TABLE `site_settings` ADD COLUMN `favicon` VARCHAR(500) NULL;
ALTER TABLE `site_settings` ADD COLUMN `color_primary` VARCHAR(20) NOT NULL DEFAULT '#B5502F';
ALTER TABLE `site_settings` ADD COLUMN `color_primary_dark` VARCHAR(20) NOT NULL DEFAULT '#8F3F24';
ALTER TABLE `site_settings` ADD COLUMN `color_ink` VARCHAR(20) NOT NULL DEFAULT '#1F2226';
ALTER TABLE `site_settings` ADD COLUMN `color_background` VARCHAR(20) NOT NULL DEFAULT '#FBF8F5';
ALTER TABLE `site_settings` ADD COLUMN `color_foreground` VARCHAR(20) NOT NULL DEFAULT '#2B2A28';
ALTER TABLE `site_settings` ADD COLUMN `color_muted` VARCHAR(20) NOT NULL DEFAULT '#6B6660';
ALTER TABLE `site_settings` ADD COLUMN `color_surface` VARCHAR(20) NOT NULL DEFAULT '#FFFFFF';
ALTER TABLE `site_settings` ADD COLUMN `color_border` VARCHAR(20) NOT NULL DEFAULT '#E7E1DA';
ALTER TABLE `site_settings` ADD COLUMN `color_whatsapp` VARCHAR(20) NOT NULL DEFAULT '#25D366';
ALTER TABLE `site_settings` ADD COLUMN `color_telegram` VARCHAR(20) NOT NULL DEFAULT '#229ED9';
ALTER TABLE `site_settings` ADD COLUMN `color_success` VARCHAR(20) NOT NULL DEFAULT '#3F8F5F';
ALTER TABLE `site_settings` ADD COLUMN `color_warning` VARCHAR(20) NOT NULL DEFAULT '#C98A2C';
ALTER TABLE `site_settings` ADD COLUMN `color_sold` VARCHAR(20) NOT NULL DEFAULT '#8A8580';
