-- Ajmera Vastra ERP & Petpooja-Speed POS Full Upgrade Migration
SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

USE `ajmera_fashion_db`;

ALTER TABLE `erp_inventory`
  ADD COLUMN IF NOT EXISTS `variant_size` VARCHAR(40) NOT NULL DEFAULT 'Free Size',
  ADD COLUMN IF NOT EXISTS `color_shade` VARCHAR(40) NOT NULL DEFAULT 'Assorted',
  ADD COLUMN IF NOT EXISTS `mrp_inr` INT UNSIGNED NOT NULL DEFAULT 999;

UPDATE `erp_inventory` SET `mrp_inr` = `selling_price_inr` WHERE `mrp_inr` = 999 AND `selling_price_inr` > 0;

ALTER TABLE `erp_invoices`
  MODIFY COLUMN `doc_type` ENUM('Tax Invoice', 'POS Cash Bill', 'Delivery Challan', 'Estimate', 'Credit Note') NOT NULL DEFAULT 'Tax Invoice',
  ADD COLUMN IF NOT EXISTS `sales_agent` VARCHAR(100) DEFAULT 'Direct Counter',
  ADD COLUMN IF NOT EXISTS `agent_comm_pct` DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  ADD COLUMN IF NOT EXISTS `tax_mode` ENUM('Exclusive', 'Inclusive') NOT NULL DEFAULT 'Exclusive',
  ADD COLUMN IF NOT EXISTS `round_off_inr` DECIMAL(6,2) NOT NULL DEFAULT 0.00,
  ADD COLUMN IF NOT EXISTS `cash_split_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS `upi_split_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS `transport_name` VARCHAR(100) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `lr_number` VARCHAR(100) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `converted_from` VARCHAR(50) DEFAULT NULL;

ALTER TABLE `erp_invoice_items`
  ADD COLUMN IF NOT EXISTS `variant_size` VARCHAR(40) NOT NULL DEFAULT 'Free Size',
  ADD COLUMN IF NOT EXISTS `color_shade` VARCHAR(40) NOT NULL DEFAULT 'Assorted',
  ADD COLUMN IF NOT EXISTS `mrp_inr` INT UNSIGNED NOT NULL DEFAULT 0;

-- Vastra For Agents (Textile Brokers & Showroom Sales Staff)
CREATE TABLE IF NOT EXISTS `erp_agents` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `branch_code` VARCHAR(40) NOT NULL,
  `agent_name` VARCHAR(120) NOT NULL,
  `phone` VARCHAR(40) DEFAULT NULL,
  `city` VARCHAR(80) DEFAULT NULL,
  `commission_pct` DECIMAL(5,2) NOT NULL DEFAULT 2.00,
  `total_sales_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `commission_earned_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_agent_branch` (`branch_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Multi-Location Branch Stock Transfer & QR Dispatch
CREATE TABLE IF NOT EXISTS `erp_stock_transfers` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `transfer_no` VARCHAR(50) NOT NULL,
  `from_branch` VARCHAR(40) NOT NULL,
  `to_branch` VARCHAR(40) NOT NULL,
  `sku` VARCHAR(60) NOT NULL,
  `title` VARCHAR(220) NOT NULL,
  `qty` INT UNSIGNED NOT NULL DEFAULT 10,
  `status` ENUM('In Transit', 'Received') NOT NULL DEFAULT 'In Transit',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_trf_no` (`transfer_no`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Petpooja-style Day-End Cash Register Closing
CREATE TABLE IF NOT EXISTS `erp_eod_closings` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `branch_code` VARCHAR(40) NOT NULL,
  `closing_date` DATE NOT NULL,
  `opening_cash_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `cash_sales_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `digital_sales_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `credit_sales_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `expenses_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `expected_cash_inr` INT NOT NULL DEFAULT 0,
  `actual_cash_inr` INT NOT NULL DEFAULT 0,
  `variance_inr` INT NOT NULL DEFAULT 0,
  `closed_by` VARCHAR(100) NOT NULL DEFAULT 'Counter Cashier',
  `notes` VARCHAR(255) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_eod_branch` (`branch_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `erp_agents` (`branch_code`, `agent_name`, `phone`, `city`, `commission_pct`)
SELECT * FROM (
  SELECT 'SURAT-HQ', 'Direct Counter', '0000000000', 'Surat', 0.00 UNION ALL
  SELECT 'SURAT-HQ', 'Maheshbhai Broker (Ring Road)', '9825100221', 'Surat', 2.00 UNION ALL
  SELECT 'SURAT-HQ', 'Priya Patel (Senior Sales)', '9909011223', 'Surat', 1.50 UNION ALL
  SELECT 'TRENDS-PURNIA', 'Ankit Floor Executive', '9835099887', 'Purnia', 1.00 UNION ALL
  SELECT 'LW-PATNA', 'Ritu Kids Advisor', '9431077665', 'Patna', 1.50
) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM `erp_agents` LIMIT 1);
