SET NAMES utf8mb4;
USE `ajmera_fashion_db`;

CREATE TABLE IF NOT EXISTS `promo_codes` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `code` VARCHAR(40) NOT NULL,
  `discount_type` ENUM('percent', 'flat') NOT NULL DEFAULT 'percent',
  `discount_value` INT UNSIGNED NOT NULL DEFAULT 5,
  `min_order_inr` INT UNSIGNED NOT NULL DEFAULT 15000,
  `description` VARCHAR(220) DEFAULT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_promo_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `supplier_applications` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `company_name` VARCHAR(180) NOT NULL,
  `contact_person` VARCHAR(140) NOT NULL,
  `phone` VARCHAR(40) NOT NULL,
  `email` VARCHAR(160) DEFAULT NULL,
  `gstin` VARCHAR(25) DEFAULT NULL,
  `city` VARCHAR(120) NOT NULL,
  `supply_category` VARCHAR(140) NOT NULL,
  `monthly_capacity` VARCHAR(100) DEFAULT NULL,
  `notes` TEXT,
  `status` ENUM('new', 'reviewing', 'onboarded') NOT NULL DEFAULT 'new',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE `wholesale_orders`
  ADD COLUMN IF NOT EXISTS `promo_code` VARCHAR(40) DEFAULT NULL AFTER `discount_inr`,
  ADD COLUMN IF NOT EXISTS `promo_discount_inr` INT UNSIGNED NOT NULL DEFAULT 0 AFTER `promo_code`;

INSERT INTO `promo_codes` (`code`, `discount_type`, `discount_value`, `min_order_inr`, `description`, `is_active`) VALUES
('FESTIVE5', 'percent', 5, 15000, 'Extra 5% Festival Launch Discount on ₹15,000+ orders', 1),
('SURAT1000', 'flat', 1000, 20000, 'Flat ₹1,000 Instant Off on ₹20,000+ Wholesale Orders', 1),
('FIRSTORDER', 'percent', 3, 10000, '3% Welcome Trade Discount for New Boutiques & Retailers', 1)
ON DUPLICATE KEY UPDATE `discount_value`=VALUES(`discount_value`), `is_active`=VALUES(`is_active`);

INSERT INTO `supplier_applications` (`company_name`, `contact_person`, `phone`, `city`, `supply_category`, `monthly_capacity`, `status`) VALUES
('Shree Balaji Weaving Mills', 'Harishbhai Desai', '+91-9825144556', 'Surat', 'Jacquard & Viscose Greige Fabric', '50,000 Meters / Month', 'reviewing')
ON DUPLICATE KEY UPDATE `company_name`=VALUES(`company_name`);
