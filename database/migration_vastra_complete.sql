-- Ajmera Vastra ERP - Complete Feature Parity Upgrade
-- Raw Materials + BoM Jobwork + Sales Orders + QR Dispatch + Staff RBAC
SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

USE `ajmera_fashion_db`;

-- 1. Raw Material Inventory (Grey Fabric, Yarn, Zari, Trims, Boxes)
CREATE TABLE IF NOT EXISTS `erp_raw_materials` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `branch_code` VARCHAR(40) NOT NULL,
  `material_code` VARCHAR(50) NOT NULL,
  `name` VARCHAR(160) NOT NULL,
  `unit` ENUM('Meters', 'Kg', 'Cones', 'Pieces', 'Boxes') NOT NULL DEFAULT 'Meters',
  `stock_qty` DECIMAL(10,2) NOT NULL DEFAULT 500.00,
  `min_alert_qty` DECIMAL(10,2) NOT NULL DEFAULT 100.00,
  `rate_per_unit_inr` INT UNSIGNED NOT NULL DEFAULT 85,
  `supplier_name` VARCHAR(140) DEFAULT 'Surat Yarn & Grey Mill',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_raw_branch_code` (`branch_code`, `material_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Enhance Jobwork Slips with BoM & Multi-Stage Production Pipeline
ALTER TABLE `erp_jobwork_slips`
  ADD COLUMN IF NOT EXISTS `raw_material_code` VARCHAR(50) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `raw_qty_issued` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  ADD COLUMN IF NOT EXISTS `current_stage` ENUM('Cutting', 'Dyeing', 'Embroidery', 'Stitching', 'Finishing', 'Completed') NOT NULL DEFAULT 'Embroidery';

UPDATE `erp_jobwork_slips` SET `current_stage` = 'Completed' WHERE `status` = 'Completed';

-- 3. Sales Orders & QR Dispatch Verification
CREATE TABLE IF NOT EXISTS `erp_sales_orders` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_no` VARCHAR(50) NOT NULL,
  `branch_code` VARCHAR(40) NOT NULL,
  `customer_name` VARCHAR(150) NOT NULL,
  `customer_phone` VARCHAR(40) DEFAULT NULL,
  `customer_state` VARCHAR(100) NOT NULL DEFAULT 'Gujarat',
  `sku` VARCHAR(60) NOT NULL,
  `item_title` VARCHAR(220) NOT NULL,
  `ordered_qty` INT UNSIGNED NOT NULL DEFAULT 10,
  `packed_qty` INT UNSIGNED NOT NULL DEFAULT 0,
  `unit_rate_inr` INT UNSIGNED NOT NULL DEFAULT 695,
  `total_inr` INT UNSIGNED NOT NULL DEFAULT 6950,
  `status` ENUM('Pending', 'Confirmed', 'Packing', 'Dispatched', 'Completed') NOT NULL DEFAULT 'Pending',
  `challan_no` VARCHAR(50) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_erp_so` (`order_no`),
  KEY `idx_so_branch` (`branch_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. ERP Branch Staff Users & Multi-User Role Permissions
CREATE TABLE IF NOT EXISTS `erp_staff_roles` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `branch_code` VARCHAR(40) NOT NULL,
  `staff_name` VARCHAR(120) NOT NULL,
  `role_title` ENUM('Store Owner', 'Accountant', 'Cashier / POS', 'Production Manager', 'Dispatch / Godown') NOT NULL DEFAULT 'Cashier / POS',
  `phone` VARCHAR(40) DEFAULT NULL,
  `permissions_summary` VARCHAR(220) NOT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_staff_branch` (`branch_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed Raw Materials across HQ & Branches
INSERT IGNORE INTO `erp_raw_materials` (`branch_code`, `material_code`, `name`, `unit`, `stock_qty`, `min_alert_qty`, `rate_per_unit_inr`, `supplier_name`) VALUES
('SURAT-HQ', 'GREY-DOLA-60', 'Viscose Dola Silk Grey Fabric (60" Panna)', 'Meters', 2400.00, 400.00, 92, 'Laxmi Weaving Mills Surat'),
('SURAT-HQ', 'GREY-LINEN-44', 'Pure Cotton Linen Zari Base Cloth', 'Meters', 1650.00, 300.00, 115, 'Pandesara Linen Mills'),
('SURAT-HQ', 'ZARI-GOLD-CONE', 'Kasab Gold Metallic Zari Thread Cones', 'Cones', 320.00, 60.00, 145, 'Khatodara Zari Works'),
('SURAT-HQ', 'PACK-LUX-BOX', 'Palmera Signature Magnetic Gift Boxes', 'Boxes', 480.00, 100.00, 38, 'Surat Packaging Hub'),
('TRENDS-PURNIA', 'PACK-CARRY-BAG', 'Ajmera Trends Branded Retail Carry Bags', 'Pieces', 650.00, 150.00, 14, 'Central Packaging Depot'),
('LW-PATNA', 'PACK-LW-BOX', 'Little Wings Kids Gift Apparel Boxes', 'Boxes', 220.00, 50.00, 28, 'Central Packaging Depot');

-- Seed Sample Sales Orders
INSERT IGNORE INTO `erp_sales_orders` (`order_no`, `branch_code`, `customer_name`, `customer_phone`, `customer_state`, `sku`, `item_title`, `ordered_qty`, `packed_qty`, `unit_rate_inr`, `total_inr`, `status`) VALUES
('SO-2026-301', 'SURAT-HQ', 'Mahalaxmi Saree Kendra', '9825011223', 'Gujarat', 'PAL-ADH-276', 'Adhira-276 Viscose Designer Saree', 8, 8, 1046, 8368, 'Confirmed'),
('SO-2026-302', 'SURAT-HQ', 'Dulhan Silk Emporium', '9911223344', 'Delhi', 'AJM-SAR-101', 'Linen Silk Saree', 12, 4, 485, 5820, 'Packing'),
('SO-2026-303', 'TRENDS-PURNIA', 'Shagun Bridal Boutique', '9835044556', 'Bihar', 'AJM-SUT-202', 'Silk Ladies Suits', 6, 0, 820, 4920, 'Pending'),
('SO-2026-304', 'LW-PATNA', 'Patna Kids Planet', '9431066778', 'Bihar', 'AJM-KID-501', 'Kids Lehenga Choli', 10, 10, 590, 5900, 'Confirmed');

-- Seed Branch Staff RBAC Roles
INSERT INTO `erp_staff_roles` (`branch_code`, `staff_name`, `role_title`, `phone`, `permissions_summary`, `is_active`)
SELECT * FROM (
  SELECT 'SURAT-HQ', 'Ajay Ajmera', 'Store Owner', '+91-884-942-9440', 'All Modules, Multi-Branch, P&L, RBAC & Approvals', 1 UNION ALL
  SELECT 'SURAT-HQ', 'Ramesh Mehta CA', 'Accountant', '+91-98250-99112', 'GST Billing, Tally XML, GSTR-1, Expenses & EOD Close', 1 UNION ALL
  SELECT 'SURAT-HQ', 'Karan Solanki', 'Production Manager', '+91-98791-33445', 'Raw Materials, BoM Job Slips & Karigar Pipeline', 1 UNION ALL
  SELECT 'SURAT-HQ', 'Deepak Bhai', 'Dispatch / Godown', '+91-97240-55667', 'Sales Orders, QR Verification & Delivery Challans', 1 UNION ALL
  SELECT 'TRENDS-PURNIA', 'Rajesh Agrawal', 'Store Owner', '+91-98350-11223', 'Showroom POS, Inventory, Khata & EOD Register', 1 UNION ALL
  SELECT 'LW-PATNA', 'Sneha Verma', 'Cashier / POS', '+91-96620-64475', 'Kids POS Counter, Hold Bills & Barcode Hang-Tags', 1
) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM `erp_staff_roles` LIMIT 1);
