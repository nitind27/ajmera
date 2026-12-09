-- Ajmera Fashion Limited - Complete Enterprise Suite Migration
-- Adds Admin RBAC Users, Audit Logs, Order Logistics (LR/Transport/Follow-ups),
-- Video Call Slots, Store Locator Showrooms, and Sample Box Requests
SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

USE `ajmera_fashion_db`;

-- 1. Order Logistics & Follow-up Automation columns on wholesale_orders
ALTER TABLE `wholesale_orders`
  ADD COLUMN IF NOT EXISTS `transport_partner` VARCHAR(100) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `lr_number` VARCHAR(100) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `dispatched_at` DATETIME DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `follow_up_count` INT UNSIGNED NOT NULL DEFAULT 0;

-- 2. Admin RBAC Staff Accounts
CREATE TABLE IF NOT EXISTS `admin_users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `username` VARCHAR(60) NOT NULL,
  `full_name` VARCHAR(120) NOT NULL,
  `role` ENUM('super_admin', 'sales_manager', 'franchise_head', 'catalog_manager') NOT NULL DEFAULT 'sales_manager',
  `passcode_hash` VARCHAR(128) NOT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_admin_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Admin Activity Audit Log
CREATE TABLE IF NOT EXISTS `admin_activity_logs` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `actor_name` VARCHAR(120) NOT NULL,
  `actor_role` VARCHAR(60) NOT NULL,
  `action` VARCHAR(160) NOT NULL,
  `target` VARCHAR(220) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Video Call Slot Bookings
CREATE TABLE IF NOT EXISTS `video_slots` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `booking_code` VARCHAR(40) NOT NULL,
  `full_name` VARCHAR(140) NOT NULL,
  `phone` VARCHAR(40) NOT NULL,
  `city` VARCHAR(120) NOT NULL,
  `preferred_date` DATE NOT NULL,
  `time_slot` VARCHAR(50) NOT NULL,
  `language` VARCHAR(40) NOT NULL DEFAULT 'Hindi',
  `category_interest` VARCHAR(120) NOT NULL DEFAULT 'Saree & Bridal',
  `status` ENUM('scheduled', 'completed', 'rescheduled', 'cancelled') NOT NULL DEFAULT 'scheduled',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_video_booking` (`booking_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Showroom & Store Locator (Ajmera Trends + Little Wings)
CREATE TABLE IF NOT EXISTS `showroom_stores` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `brand` ENUM('Ajmera Trends', 'Little Wings') NOT NULL DEFAULT 'Ajmera Trends',
  `store_name` VARCHAR(160) NOT NULL,
  `city` VARCHAR(100) NOT NULL,
  `state` VARCHAR(100) NOT NULL,
  `address` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(40) NOT NULL,
  `sqft` INT UNSIGNED NOT NULL DEFAULT 800,
  `is_open` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Refundable ₹999 Fabric Swatch & Sample Box Requests
CREATE TABLE IF NOT EXISTS `sample_box_requests` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `request_code` VARCHAR(40) NOT NULL,
  `full_name` VARCHAR(140) NOT NULL,
  `business_name` VARCHAR(180) DEFAULT NULL,
  `phone` VARCHAR(40) NOT NULL,
  `email` VARCHAR(160) DEFAULT NULL,
  `address` VARCHAR(255) NOT NULL,
  `city` VARCHAR(120) NOT NULL,
  `pincode` VARCHAR(20) NOT NULL,
  `kit_type` VARCHAR(120) NOT NULL,
  `selected_categories` VARCHAR(255) NOT NULL,
  `amount_inr` INT UNSIGNED NOT NULL DEFAULT 999,
  `payment_status` ENUM('pending', 'paid_credit_active', 'adjusted_in_order') NOT NULL DEFAULT 'paid_credit_active',
  `status` ENUM('new', 'packed', 'dispatched', 'delivered') NOT NULL DEFAULT 'new',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_sample_code` (`request_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed default RBAC Admin users (SHA-256 hashes of Ajmera@2026, Sales@2026, Franchise@2026)
INSERT IGNORE INTO `admin_users` (`username`, `full_name`, `role`, `passcode_hash`, `is_active`) VALUES
('admin', 'Ajay Ajmera Executive Desk', 'super_admin', SHA2('Ajmera@2026', 256), 1),
('sales', 'Surat Wholesale Sales Head', 'sales_manager', SHA2('Sales@2026', 256), 1),
('franchise', 'Expansion & Little Wings Head', 'franchise_head', SHA2('Franchise@2026', 256), 1);

-- Seed flagship pan-India showrooms
INSERT INTO `showroom_stores` (`brand`, `store_name`, `city`, `state`, `address`, `phone`, `sqft`)
SELECT * FROM (
  SELECT 'Ajmera Trends', 'Ajmera Fashion & Trends Surat Flagship HQ', 'Surat', 'Gujarat', 'G-1 Surana 101, Sahara Darwaja, Ring Road, Surat - 395002', '+91-884-942-9440', 12000 UNION ALL
  SELECT 'Ajmera Trends', 'Ajmera Trends Purnia City Centre', 'Purnia', 'Bihar', 'Line Bazar Main Road, Near RN Shaw Chowk, Purnia', '+91-63521-77288', 1100 UNION ALL
  SELECT 'Ajmera Trends', 'Ajmera Trends Gorakhpur Junction Showroom', 'Gorakhpur', 'Uttar Pradesh', 'Golghar Park Road, Opp. AD Mall, Gorakhpur', '+91-63521-77288', 1400 UNION ALL
  SELECT 'Ajmera Trends', 'Ajmera Trends Lucknow Hazratganj Mega Store', 'Lucknow', 'Uttar Pradesh', 'Mahanagar Ring Road Hub, Lucknow', '+91-63589-07210', 5000 UNION ALL
  SELECT 'Ajmera Trends', 'Ajmera Trends Katihar Family Store', 'Katihar', 'Bihar', 'MG Road Market Complex, Katihar', '+91-63521-77288', 950 UNION ALL
  SELECT 'Ajmera Trends', 'Ajmera Trends Begusarai Ethnic Hub', 'Begusarai', 'Bihar', 'Traffic Chowk Commercial Plaza, Begusarai', '+91-63521-77288', 1000 UNION ALL
  SELECT 'Ajmera Trends', 'Ajmera Trends Jaipur Johari Showroom', 'Jaipur', 'Rajasthan', 'MI Road, Near Panch Batti Circle, Jaipur', '+91-63521-77288', 1200 UNION ALL
  SELECT 'Ajmera Trends', 'Ajmera Trends Indore Rajwada Outlet', 'Indore', 'Madhya Pradesh', 'MG Road, Opposite Treasure Island, Indore', '+91-63521-77288', 1050 UNION ALL
  SELECT 'Little Wings', 'Little Wings Flagship Kidswear Studio', 'Surat', 'Gujarat', 'G-1 Ground Floor, Surana 101, Ring Road, Surat', '+91-96620-64475', 1600 UNION ALL
  SELECT 'Little Wings', 'Little Wings Patna Kids Boutique', 'Patna', 'Bihar', 'Boring Road Crossing, Near Alankar Jewellers, Patna', '+91-96620-64475', 1100 UNION ALL
  SELECT 'Little Wings', 'Little Wings Raipur Kids World', 'Raipur', 'Chhattisgarh', 'Pandri Textile Market Plaza, Raipur', '+91-96620-64475', 1250 UNION ALL
  SELECT 'Little Wings', 'Little Wings Ranchi Exclusive Kids Store', 'Ranchi', 'Jharkhand', 'Main Road Firayalal Chowk, Ranchi', '+91-96620-64475', 950
) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM `showroom_stores` LIMIT 1);
