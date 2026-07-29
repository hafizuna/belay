-- AlterTable: social / contact links on site settings
ALTER TABLE `site_settings` ADD COLUMN `facebook` VARCHAR(191) NULL;
ALTER TABLE `site_settings` ADD COLUMN `instagram` VARCHAR(191) NULL;
ALTER TABLE `site_settings` ADD COLUMN `linkedin` VARCHAR(191) NULL;
ALTER TABLE `site_settings` ADD COLUMN `tiktok` VARCHAR(191) NULL;

-- CreateTable: leads
CREATE TABLE `leads` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `phone` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NULL,
    `source` ENUM('website_form', 'phone_call', 'whatsapp', 'referral', 'manual') NOT NULL DEFAULT 'website_form',
    `notes` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `leads_phone_key`(`phone`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable: inquiries (lead ↔ property)
CREATE TABLE `inquiries` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `property_id` VARCHAR(191) NOT NULL,
    `lead_id` INTEGER NOT NULL,
    `status` ENUM('new', 'contacted', 'viewing_scheduled', 'negotiating', 'closed_won', 'closed_lost') NOT NULL DEFAULT 'new',
    `message` TEXT NULL,
    `notes` TEXT NULL,
    `last_contacted_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `inquiries_status_idx`(`status`),
    INDEX `inquiries_lead_id_idx`(`lead_id`),
    INDEX `inquiries_property_id_idx`(`property_id`),
    UNIQUE INDEX `inquiries_property_id_lead_id_key`(`property_id`, `lead_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `inquiries` ADD CONSTRAINT `inquiries_property_id_fkey` FOREIGN KEY (`property_id`) REFERENCES `properties`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `inquiries` ADD CONSTRAINT `inquiries_lead_id_fkey` FOREIGN KEY (`lead_id`) REFERENCES `leads`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
