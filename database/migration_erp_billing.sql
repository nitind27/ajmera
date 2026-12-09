-- Ajmera Fashion Limited - Standalone Textile ERP, Franchise POS & GST Billing Suite
SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

USE `ajmera_fashion_db`;

-- 1. ERP Branches / Franchise Tenants
CREATE TABLE IF NOT EXISTS `erp_branches` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `branch_code` VARCHAR(40) NOT NULL,
  `branch_name` VARCHAR(160) NOT NULL,
  `brand_type` ENUM('Ajmera HQ', 'Ajmera Trends', 'Little Wings') NOT NULL DEFAULT 'Ajmera Trends',
  `owner_name` VARCHAR(120) NOT NULL,
  `gstin` VARCHAR(30) DEFAULT NULL,
  `city` VARCHAR(100) NOT NULL,
  `state` VARCHAR(100) NOT NULL DEFAULT 'Gujarat',
  `phone` VARCHAR(40) NOT NULL,
  `address` VARCHAR(255) NOT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_erp_branch` (`branch_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. ERP Party / Customer Khata
CREATE TABLE IF NOT EXISTS `erp_customers` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `branch_code` VARCHAR(40) NOT NULL,
  `name` VARCHAR(150) NOT NULL,
  `phone` VARCHAR(40) NOT NULL,
  `gstin` VARCHAR(30) DEFAULT NULL,
  `party_type` ENUM('Walk-in Retail', 'Wholesale Party', 'Boutique') NOT NULL DEFAULT 'Walk-in Retail',
  `city` VARCHAR(100) DEFAULT 'Surat',
  `state` VARCHAR(100) DEFAULT 'Gujarat',
  `outstanding_balance_inr` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_cust_branch` (`branch_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. ERP Barcode Inventory per Branch
CREATE TABLE IF NOT EXISTS `erp_inventory` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `branch_code` VARCHAR(40) NOT NULL,
  `sku` VARCHAR(60) NOT NULL,
  `barcode` VARCHAR(60) NOT NULL,
  `title` VARCHAR(220) NOT NULL,
  `hsn_code` VARCHAR(20) NOT NULL DEFAULT '5407',
  `category_name` VARCHAR(100) NOT NULL DEFAULT 'Saree',
  `cost_price_inr` INT UNSIGNED NOT NULL DEFAULT 350,
  `selling_price_inr` INT UNSIGNED NOT NULL DEFAULT 695,
  `gst_pct` TINYINT UNSIGNED NOT NULL DEFAULT 5,
  `stock_qty` INT NOT NULL DEFAULT 40,
  `min_alert_qty` INT NOT NULL DEFAULT 10,
  `location_rack` VARCHAR(60) DEFAULT 'RACK-A1',
  `image_url` VARCHAR(255) DEFAULT '/images/products/palmera-adhira-276.png',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_branch_sku` (`branch_code`, `sku`),
  KEY `idx_inv_barcode` (`barcode`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. ERP GST Invoices, POS Bills & Delivery Challans
CREATE TABLE IF NOT EXISTS `erp_invoices` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `invoice_number` VARCHAR(50) NOT NULL,
  `doc_type` ENUM('Tax Invoice', 'POS Cash Bill', 'Delivery Challan') NOT NULL DEFAULT 'Tax Invoice',
  `branch_code` VARCHAR(40) NOT NULL,
  `customer_name` VARCHAR(150) NOT NULL,
  `customer_phone` VARCHAR(40) DEFAULT NULL,
  `customer_gstin` VARCHAR(30) DEFAULT NULL,
  `customer_state` VARCHAR(100) DEFAULT 'Gujarat',
  `is_interstate` TINYINT(1) NOT NULL DEFAULT 0,
  `subtotal_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `discount_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `cgst_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `sgst_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `igst_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `grand_total_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `paid_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `due_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `payment_mode` VARCHAR(50) NOT NULL DEFAULT 'UPI / QR',
  `payment_status` ENUM('Paid', 'Partial Due', 'Credit Due') NOT NULL DEFAULT 'Paid',
  `eway_bill_no` VARCHAR(60) DEFAULT NULL,
  `notes` TEXT,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_erp_invoice` (`invoice_number`),
  KEY `idx_inv_branch` (`branch_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `erp_invoice_items` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `invoice_id` INT UNSIGNED NOT NULL,
  `sku` VARCHAR(60) NOT NULL,
  `barcode` VARCHAR(60) DEFAULT NULL,
  `title` VARCHAR(220) NOT NULL,
  `hsn_code` VARCHAR(20) NOT NULL DEFAULT '5407',
  `qty` INT UNSIGNED NOT NULL DEFAULT 1,
  `unit_price_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `discount_pct` TINYINT UNSIGNED NOT NULL DEFAULT 0,
  `gst_pct` TINYINT UNSIGNED NOT NULL DEFAULT 5,
  `taxable_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `tax_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `line_total_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_erp_inv_item` (`invoice_id`),
  CONSTRAINT `fk_erp_inv_item` FOREIGN KEY (`invoice_id`) REFERENCES `erp_invoices` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. ERP Payment Collections Ledger
CREATE TABLE IF NOT EXISTS `erp_payments` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `invoice_id` INT UNSIGNED NOT NULL,
  `branch_code` VARCHAR(40) NOT NULL,
  `customer_name` VARCHAR(150) NOT NULL,
  `amount_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `mode` VARCHAR(50) NOT NULL DEFAULT 'UPI / QR',
  `reference_no` VARCHAR(100) DEFAULT NULL,
  `collected_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_pay_branch` (`branch_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. ERP Purchase Orders & Mill / HQ Stock Inwards
CREATE TABLE IF NOT EXISTS `erp_purchase_inwards` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `po_number` VARCHAR(50) NOT NULL,
  `branch_code` VARCHAR(40) NOT NULL,
  `supplier_name` VARCHAR(160) NOT NULL,
  `supplier_gstin` VARCHAR(30) DEFAULT NULL,
  `total_pcs` INT UNSIGNED NOT NULL DEFAULT 0,
  `total_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `inward_status` ENUM('Ordered', 'Inward Received', 'Matched') NOT NULL DEFAULT 'Ordered',
  `notes` TEXT,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_erp_po` (`po_number`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. ERP Karigar & Jobwork Slips
CREATE TABLE IF NOT EXISTS `erp_jobwork_slips` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `job_slip_no` VARCHAR(50) NOT NULL,
  `branch_code` VARCHAR(40) NOT NULL,
  `karigar_name` VARCHAR(140) NOT NULL,
  `karigar_phone` VARCHAR(40) DEFAULT NULL,
  `process_type` ENUM('Zari Embroidery', 'Dyeing & Finish', 'Blouse Stitching', 'Packing & Tagging') NOT NULL DEFAULT 'Zari Embroidery',
  `sku_ref` VARCHAR(120) NOT NULL,
  `issued_pcs` INT UNSIGNED NOT NULL DEFAULT 20,
  `received_pcs` INT UNSIGNED NOT NULL DEFAULT 0,
  `rate_per_pc` INT UNSIGNED NOT NULL DEFAULT 45,
  `total_job_cost` INT UNSIGNED NOT NULL DEFAULT 900,
  `due_date` DATE DEFAULT NULL,
  `status` ENUM('Issued', 'In Progress', 'Completed') NOT NULL DEFAULT 'Issued',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_erp_job` (`job_slip_no`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. ERP Store Expenses & Cashbook
CREATE TABLE IF NOT EXISTS `erp_expenses` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `branch_code` VARCHAR(40) NOT NULL,
  `expense_head` ENUM('Store Rent', 'Staff Salary', 'Electricity', 'Transport / Freight', 'Hospitality', 'Marketing') NOT NULL DEFAULT 'Transport / Freight',
  `amount_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `notes` VARCHAR(255) DEFAULT NULL,
  `expense_date` DATE NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_exp_branch` (`branch_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed 3 Starter ERP Branches (Surat HQ + Ajmera Trends + Little Wings)
INSERT IGNORE INTO `erp_branches` (`branch_code`, `branch_name`, `brand_type`, `owner_name`, `gstin`, `city`, `state`, `phone`, `address`) VALUES
('SURAT-HQ', 'Ajmera Fashion Limited — Surat Central ERP', 'Ajmera HQ', 'Ajay Ajmera', '24AABCA9876M1Z2', 'Surat', 'Gujarat', '+91-884-942-9440', 'Surana 101, Sahara Darwaja, Ring Road, Surat - 395002'),
('TRENDS-PURNIA', 'Ajmera Trends Purnia Showroom POS', 'Ajmera Trends', 'Rajesh Agrawal', '10BGHPA4412K1Z9', 'Purnia', 'Bihar', '+91-98350-11223', 'Line Bazar Main Road, Purnia, Bihar'),
('LW-PATNA', 'Little Wings Patna Kids Boutique POS', 'Little Wings', 'Sneha Verma', '10CKLPV8821M1Z4', 'Patna', 'Bihar', '+91-96620-64475', 'Boring Road Crossing, Patna, Bihar');

-- Seed sample parties
INSERT INTO `erp_customers` (`branch_code`, `name`, `phone`, `gstin`, `party_type`, `city`, `state`, `outstanding_balance_inr`)
SELECT * FROM (
  SELECT 'SURAT-HQ', 'Mahalaxmi Saree Kendra', '9825011223', '24AADCM4411B1Z5', 'Wholesale Party', 'Ahmedabad', 'Gujarat', 18500 UNION ALL
  SELECT 'SURAT-HQ', 'Dulhan Silk Emporium', '9911223344', '07BJKPD9912A1Z8', 'Boutique', 'Delhi', 'Delhi', 0 UNION ALL
  SELECT 'TRENDS-PURNIA', 'Walk-In Retail Customer', '9000000000', '', 'Walk-in Retail', 'Purnia', 'Bihar', 0 UNION ALL
  SELECT 'LW-PATNA', 'Meera Tiwari (Family Shopping)', '9431088776', '', 'Walk-in Retail', 'Patna', 'Bihar', 0
) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM `erp_customers` LIMIT 1);

-- Seed Starter Barcode Inventory for all 3 branches from core products
INSERT IGNORE INTO `erp_inventory` (`branch_code`, `sku`, `barcode`, `title`, `hsn_code`, `category_name`, `cost_price_inr`, `selling_price_inr`, `gst_pct`, `stock_qty`, `min_alert_qty`, `location_rack`, `image_url`)
SELECT 'SURAT-HQ', sku, CONCAT('890410', LPAD(id, 4, '0')), title,
  CASE WHEN category_slug IN ('saree', 'lehenga', 'suit') THEN '5407' ELSE '6204' END,
  category_slug, unit_price_inr, suggested_mrp_inr, 5, 120, 20, 'HQ-BAY-A', image_url
FROM `products` LIMIT 18;

INSERT IGNORE INTO `erp_inventory` (`branch_code`, `sku`, `barcode`, `title`, `hsn_code`, `category_name`, `cost_price_inr`, `selling_price_inr`, `gst_pct`, `stock_qty`, `min_alert_qty`, `location_rack`, `image_url`)
SELECT 'TRENDS-PURNIA', sku, CONCAT('890520', LPAD(id, 4, '0')), title,
  CASE WHEN category_slug IN ('saree', 'lehenga', 'suit') THEN '5407' ELSE '6204' END,
  category_slug, unit_price_inr, suggested_mrp_inr, 5, 36, 8, 'SHOW-RACK-1', image_url
FROM `products` LIMIT 12;

INSERT IGNORE INTO `erp_inventory` (`branch_code`, `sku`, `barcode`, `title`, `hsn_code`, `category_name`, `cost_price_inr`, `selling_price_inr`, `gst_pct`, `stock_qty`, `min_alert_qty`, `location_rack`, `image_url`)
SELECT 'LW-PATNA', sku, CONCAT('890630', LPAD(id, 4, '0')), title,
  '6209', 'kids-wear', unit_price_inr, suggested_mrp_inr, 5, 42, 10, 'KIDS-ZONE-1', image_url
FROM `products` WHERE category_slug = 'kids-wear' OR section_group = 'kids_collection' LIMIT 10;

-- Seed Starter Purchase Inward, Jobwork Slip & Store Expense
INSERT IGNORE INTO `erp_purchase_inwards` (`po_number`, `branch_code`, `supplier_name`, `supplier_gstin`, `total_pcs`, `total_inr`, `inward_status`, `notes`) VALUES
('PO-2026-101', 'SURAT-HQ', 'Shree Laxmi Silk Mills Surat', '24AABCS9912K1Z1', 400, 184000, 'Inward Received', 'Palmera Viscose Dola Grey Cloth Lot'),
('PO-2026-102', 'TRENDS-PURNIA', 'Ajmera Fashion Central Depot', '24AABCA9876M1Z2', 180, 112500, 'Inward Received', 'Festive Showroom Opening Replenishment');

INSERT IGNORE INTO `erp_jobwork_slips` (`job_slip_no`, `branch_code`, `karigar_name`, `karigar_phone`, `process_type`, `sku_ref`, `issued_pcs`, `received_pcs`, `rate_per_pc`, `total_job_cost`, `due_date`, `status`) VALUES
('JOB-2026-501', 'SURAT-HQ', 'Salim Zari Embroidery Works', '9898112233', 'Zari Embroidery', 'PAL-ADH-276', 60, 45, 55, 3300, CURDATE() + INTERVAL 3 DAY, 'In Progress'),
('JOB-2026-502', 'TRENDS-PURNIA', 'Master Tailoring Unit', '9771122334', 'Blouse Stitching', 'AJM-SAR-101', 24, 24, 90, 2160, CURDATE(), 'Completed');

INSERT INTO `erp_expenses` (`branch_code`, `expense_head`, `amount_inr`, `notes`, `expense_date`)
SELECT * FROM (
  SELECT 'SURAT-HQ', 'Transport / Freight', 6450, 'VRL Logistics outward parcel bundles', CURDATE() UNION ALL
  SELECT 'TRENDS-PURNIA', 'Store Rent', 38000, 'Monthly High-Street Showroom Rent', CURDATE() UNION ALL
  SELECT 'LW-PATNA', 'Staff Salary', 24500, '3 Kids Fashion Consultants Payout', CURDATE()
) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM `erp_expenses` LIMIT 1);
