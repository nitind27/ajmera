-- Ajmera Textile HRMS Complete Suite Upgrade
-- Adds Monthly Muster Matrix Support, Leave Requests, Holiday Calendar,
-- Reimbursements, Sales Targets, Weekly-Off Shift Roster, and KYC/Assets
SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

USE `ajmera_fashion_db`;

ALTER TABLE `hr_employees`
  ADD COLUMN IF NOT EXISTS `weekly_off_day` VARCHAR(20) NOT NULL DEFAULT 'Wednesday',
  ADD COLUMN IF NOT EXISTS `sales_target_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS `sales_achieved_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS `kyc_aadhaar` TINYINT(1) NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS `kyc_pan` TINYINT(1) NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS `kyc_bank` TINYINT(1) NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS `assets_issued` VARCHAR(255) DEFAULT 'ID Card, Store Uniform',
  ADD COLUMN IF NOT EXISTS `leave_quota_yearly` INT UNSIGNED NOT NULL DEFAULT 12;

-- Update realistic targets & staggered showroom weekly offs
UPDATE `hr_employees` SET `weekly_off_day` = 'Tuesday', `sales_target_inr` = 450000, `sales_achieved_inr` = 492000 WHERE `emp_code` = 'EMP-103';
UPDATE `hr_employees` SET `weekly_off_day` = 'Monday', `sales_target_inr` = 250000, `sales_achieved_inr` = 278000 WHERE `emp_code` = 'EMP-201';
UPDATE `hr_employees` SET `weekly_off_day` = 'Thursday', `sales_target_inr` = 200000, `sales_achieved_inr` = 215000 WHERE `emp_code` = 'EMP-301';
UPDATE `hr_employees` SET `weekly_off_day` = 'Sunday' WHERE `department_category` IN ('Management & Office', 'Accounts & Billing', 'Master & Karigar');

-- 1. Leave Requests
CREATE TABLE IF NOT EXISTS `hr_leave_requests` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `employee_id` INT UNSIGNED NOT NULL,
  `branch_code` VARCHAR(40) NOT NULL,
  `leave_type` ENUM('Casual Leave', 'Sick Leave', 'Paid Privilege Leave', 'Unpaid / LWP') NOT NULL DEFAULT 'Casual Leave',
  `from_date` DATE NOT NULL,
  `to_date` DATE NOT NULL,
  `days_count` DECIMAL(4,1) NOT NULL DEFAULT 1.0,
  `reason` VARCHAR(255) NOT NULL,
  `status` ENUM('Pending', 'Approved', 'Rejected') NOT NULL DEFAULT 'Pending',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_leave_emp` (`employee_id`),
  CONSTRAINT `fk_leave_emp` FOREIGN KEY (`employee_id`) REFERENCES `hr_employees` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Branch Holiday Calendar
CREATE TABLE IF NOT EXISTS `hr_holidays` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `branch_code` VARCHAR(40) NOT NULL DEFAULT 'ALL',
  `holiday_date` DATE NOT NULL,
  `title` VARCHAR(140) NOT NULL,
  `holiday_type` ENUM('National Holiday', 'Regional Festival', 'Textile Market Bandh') NOT NULL DEFAULT 'Regional Festival',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Staff Expense & Travel Reimbursements
CREATE TABLE IF NOT EXISTS `hr_reimbursements` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `employee_id` INT UNSIGNED NOT NULL,
  `branch_code` VARCHAR(40) NOT NULL,
  `claim_type` ENUM('Market Travel / TA', 'Outstation Lodging', 'Staff Hospitality', 'Mobile & Data', 'Other Claim') NOT NULL DEFAULT 'Market Travel / TA',
  `amount_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `claim_date` DATE NOT NULL,
  `description` VARCHAR(255) DEFAULT NULL,
  `status` ENUM('Pending', 'Approved & Paid', 'Rejected') NOT NULL DEFAULT 'Pending',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_reimb_emp` (`employee_id`),
  CONSTRAINT `fk_reimb_emp` FOREIGN KEY (`employee_id`) REFERENCES `hr_employees` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE `hr_tally_ledgers`
  MODIFY COLUMN `voucher_type` ENUM('Salary Journal', 'Salary Payment', 'Advance Given', 'PF/ESIC Challan', 'Staff Reimbursement') NOT NULL DEFAULT 'Salary Journal';

-- Seed Official Textile Holidays
INSERT INTO `hr_holidays` (`branch_code`, `holiday_date`, `title`, `holiday_type`)
SELECT * FROM (
  SELECT 'ALL', '2026-01-14', 'Uttarayan / Makar Sankranti (Surat Market Closed)', 'Regional Festival' UNION ALL
  SELECT 'ALL', '2026-01-26', 'Republic Day', 'National Holiday' UNION ALL
  SELECT 'ALL', '2026-03-04', 'Holi / Dhuleti Festival Holiday', 'Regional Festival' UNION ALL
  SELECT 'ALL', '2026-08-15', 'Independence Day', 'National Holiday' UNION ALL
  SELECT 'ALL', '2026-10-20', 'Diwali & New Year Muhurat', 'Regional Festival'
) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM `hr_holidays` LIMIT 1);

-- Seed Sample Leave & Reimbursement Claim
INSERT INTO `hr_leave_requests` (`employee_id`, `branch_code`, `leave_type`, `from_date`, `to_date`, `days_count`, `reason`, `status`)
SELECT id, branch_code, 'Casual Leave', CURDATE() + INTERVAL 4 DAY, CURDATE() + INTERVAL 5 DAY, 2.0, 'Family Wedding Function', 'Pending'
FROM `hr_employees` WHERE emp_code = 'EMP-103'
AND NOT EXISTS (SELECT 1 FROM `hr_leave_requests` LIMIT 1);

INSERT INTO `hr_reimbursements` (`employee_id`, `branch_code`, `claim_type`, `amount_inr`, `claim_date`, `description`, `status`)
SELECT id, branch_code, 'Market Travel / TA', 650, CURDATE() - INTERVAL 1 DAY, 'Pandesara & Sachin Mill Dyeing Follow-up Auto/Fuel', 'Pending'
FROM `hr_employees` WHERE emp_code = 'EMP-105'
AND NOT EXISTS (SELECT 1 FROM `hr_reimbursements` LIMIT 1);
