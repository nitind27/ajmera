-- Ajmera Textile HRMS, Multi-Category Staff, Attendance, Payroll & Tally Accounting ERP
SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

USE `ajmera_fashion_db`;

-- 1. Multi-Category Staff Directory
CREATE TABLE IF NOT EXISTS `hr_employees` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `emp_code` VARCHAR(30) NOT NULL,
  `branch_code` VARCHAR(40) NOT NULL DEFAULT 'SURAT-HQ',
  `full_name` VARCHAR(140) NOT NULL,
  `phone` VARCHAR(40) NOT NULL,
  `department_category` ENUM(
    'Management & Office',
    'Sales & Counter',
    'Accounts & Billing',
    'Master & Karigar',
    'Packing & Dispatch',
    'Godown & Security'
  ) NOT NULL DEFAULT 'Sales & Counter',
  `designation` VARCHAR(100) NOT NULL,
  `shift_timing` VARCHAR(80) NOT NULL DEFAULT '09:30 AM - 07:30 PM',
  `pay_type` ENUM('Monthly Fixed', 'Daily Wage', 'Piece Rate / Karigar') NOT NULL DEFAULT 'Monthly Fixed',
  `basic_salary_inr` INT UNSIGNED NOT NULL DEFAULT 15000,
  `hra_inr` INT UNSIGNED NOT NULL DEFAULT 3000,
  `conveyance_inr` INT UNSIGNED NOT NULL DEFAULT 1500,
  `incentive_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `ot_hourly_rate_inr` INT UNSIGNED NOT NULL DEFAULT 120,
  `piece_rate_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `pf_applicable` TINYINT(1) NOT NULL DEFAULT 1,
  `esic_applicable` TINYINT(1) NOT NULL DEFAULT 1,
  `bank_account_no` VARCHAR(60) DEFAULT NULL,
  `ifsc_code` VARCHAR(30) DEFAULT NULL,
  `upi_id` VARCHAR(100) DEFAULT NULL,
  `pan_no` VARCHAR(20) DEFAULT NULL,
  `joining_date` DATE NOT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_hr_emp_code` (`emp_code`),
  KEY `idx_hr_branch` (`branch_code`),
  KEY `idx_hr_cat` (`department_category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Daily Attendance, Overtime & Karigar Pieces Register
CREATE TABLE IF NOT EXISTS `hr_attendance` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `employee_id` INT UNSIGNED NOT NULL,
  `branch_code` VARCHAR(40) NOT NULL,
  `att_date` DATE NOT NULL,
  `status` ENUM('Present', 'Half Day', 'Absent', 'Paid Leave', 'Week Off') NOT NULL DEFAULT 'Present',
  `check_in_time` VARCHAR(20) DEFAULT '09:30',
  `check_out_time` VARCHAR(20) DEFAULT '19:30',
  `overtime_hours` DECIMAL(4,2) NOT NULL DEFAULT 0.00,
  `pieces_completed` INT UNSIGNED NOT NULL DEFAULT 0,
  `remarks` VARCHAR(180) DEFAULT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_emp_date` (`employee_id`, `att_date`),
  KEY `idx_att_branch_date` (`branch_code`, `att_date`),
  CONSTRAINT `fk_att_emp` FOREIGN KEY (`employee_id`) REFERENCES `hr_employees` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Staff Salary Advance (Upaad / Kharchi) & Loans
CREATE TABLE IF NOT EXISTS `hr_advances_loans` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `employee_id` INT UNSIGNED NOT NULL,
  `branch_code` VARCHAR(40) NOT NULL,
  `txn_type` ENUM('Advance / Upaad', 'Festival Loan', 'Salary Deduction') NOT NULL DEFAULT 'Advance / Upaad',
  `amount_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `payment_mode` VARCHAR(40) NOT NULL DEFAULT 'Cash',
  `reason` VARCHAR(200) DEFAULT NULL,
  `txn_date` DATE NOT NULL,
  `status` ENUM('Open', 'Recovered') NOT NULL DEFAULT 'Open',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_adv_emp` (`employee_id`),
  CONSTRAINT `fk_adv_emp` FOREIGN KEY (`employee_id`) REFERENCES `hr_employees` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Monthly Payroll Sheets & Individual Salary Slips
CREATE TABLE IF NOT EXISTS `hr_payroll_runs` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `slip_no` VARCHAR(50) NOT NULL,
  `employee_id` INT UNSIGNED NOT NULL,
  `branch_code` VARCHAR(40) NOT NULL,
  `pay_month` VARCHAR(10) NOT NULL,
  `present_days` DECIMAL(4,1) NOT NULL DEFAULT 26.0,
  `half_days` INT UNSIGNED NOT NULL DEFAULT 0,
  `paid_leaves` INT UNSIGNED NOT NULL DEFAULT 0,
  `absent_days` INT UNSIGNED NOT NULL DEFAULT 0,
  `overtime_hours` DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  `pieces_count` INT UNSIGNED NOT NULL DEFAULT 0,
  `basic_earned_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `hra_earned_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `conveyance_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `ot_bonus_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `incentive_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `gross_salary_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `pf_deduction_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `esic_deduction_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `pt_deduction_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `advance_deducted_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `net_payable_inr` INT NOT NULL DEFAULT 0,
  `payment_mode` VARCHAR(40) NOT NULL DEFAULT 'Bank NEFT',
  `payment_status` ENUM('Processed', 'Paid') NOT NULL DEFAULT 'Processed',
  `paid_at` DATETIME DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_emp_month` (`employee_id`, `pay_month`),
  KEY `idx_pay_branch_month` (`branch_code`, `pay_month`),
  CONSTRAINT `fk_pay_emp` FOREIGN KEY (`employee_id`) REFERENCES `hr_employees` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Tally Accounting Double-Entry Salary & Expense Journals
CREATE TABLE IF NOT EXISTS `hr_tally_ledgers` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `voucher_no` VARCHAR(50) NOT NULL,
  `branch_code` VARCHAR(40) NOT NULL,
  `voucher_type` ENUM('Salary Journal', 'Salary Payment', 'Advance Given', 'PF/ESIC Challan') NOT NULL DEFAULT 'Salary Journal',
  `debit_ledger` VARCHAR(120) NOT NULL,
  `credit_ledger` VARCHAR(120) NOT NULL,
  `amount_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `narration` VARCHAR(255) DEFAULT NULL,
  `voucher_date` DATE NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_tally_vch` (`voucher_no`),
  KEY `idx_tally_branch` (`branch_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed Realistic Textile Multi-Category Staff across HQ & Branches
INSERT IGNORE INTO `hr_employees`
  (`emp_code`, `branch_code`, `full_name`, `phone`, `department_category`, `designation`, `shift_timing`, `pay_type`, `basic_salary_inr`, `hra_inr`, `conveyance_inr`, `incentive_inr`, `ot_hourly_rate_inr`, `piece_rate_inr`, `pf_applicable`, `esic_applicable`, `bank_account_no`, `ifsc_code`, `pan_no`, `joining_date`)
VALUES
  ('EMP-101', 'SURAT-HQ', 'Karan Singhania', '9825011441', 'Management & Office', 'General Showroom Manager', '09:30 AM - 07:30 PM', 'Monthly Fixed', 36000, 9000, 3000, 4000, 0, 0, 1, 0, '50100223344551', 'HDFC0000251', 'ABCPS1234A', '2022-04-01'),
  ('EMP-102', 'SURAT-HQ', 'Ramesh Mehta', '9825099112', 'Accounts & Billing', 'Senior GST & Tally Accountant', '09:30 AM - 07:00 PM', 'Monthly Fixed', 24000, 5000, 2000, 0, 180, 0, 1, 0, '33445566778899', 'SBIN0001122', 'BGHPM8821K', '2023-01-15'),
  ('EMP-103', 'SURAT-HQ', 'Priya Patel', '9909011223', 'Sales & Counter', 'Senior Bridal Saree Advisor', '10:00 AM - 08:00 PM', 'Monthly Fixed', 16500, 3500, 1500, 2500, 140, 0, 1, 1, '99887766554433', 'ICIC0000412', 'CDQPP9012M', '2023-06-10'),
  ('EMP-104', 'SURAT-HQ', 'Salim Ansari Master', '9898112233', 'Master & Karigar', 'Lead Zari Embroidery Karigar', '09:00 AM - 07:00 PM', 'Piece Rate / Karigar', 0, 0, 1000, 0, 0, 85, 0, 1, '77665544332211', 'BARB0SURAT1', 'EFGPA4421N', '2021-11-01'),
  ('EMP-105', 'SURAT-HQ', 'Deepak Rathod', '9724055667', 'Packing & Dispatch', 'QR Packing & Transport Supervisor', '09:30 AM - 07:30 PM', 'Monthly Fixed', 13500, 2500, 1500, 500, 110, 0, 1, 1, '66554433221100', 'HDFC0000251', 'GHJPR2211Q', '2024-02-01'),
  ('EMP-106', 'SURAT-HQ', 'Bahadur Thapa', '9687011229', 'Godown & Security', 'Night Gate & Godown Guard', '08:00 PM - 08:00 AM', 'Monthly Fixed', 11500, 2000, 500, 0, 95, 0, 1, 1, '55443322119988', 'SBIN0001122', 'IJLPT5544R', '2023-09-12'),
  ('EMP-201', 'TRENDS-PURNIA', 'Ankit Jha', '9835099887', 'Sales & Counter', 'Showroom Sales Executive', '10:00 AM - 08:30 PM', 'Monthly Fixed', 14000, 2500, 1000, 1800, 100, 0, 1, 1, '44332211998877', 'SBIN0004455', 'MNOPJ6677K', '2024-05-01'),
  ('EMP-202', 'TRENDS-PURNIA', 'Suman Kumari', '9835022334', 'Accounts & Billing', 'POS Billing Cashier', '10:00 AM - 08:00 PM', 'Monthly Fixed', 12500, 2000, 1000, 0, 95, 0, 1, 1, '33221199887766', 'PUNB0441100', 'PQRKS3344L', '2024-07-01'),
  ('EMP-301', 'LW-PATNA', 'Ritu Verma', '9431077665', 'Sales & Counter', 'Kids Fashion Consultant', '10:30 AM - 08:30 PM', 'Monthly Fixed', 13500, 2500, 1200, 1500, 100, 0, 1, 1, '22119988776655', 'HDFC0001199', 'STUVR9988P', '2025-01-10');

-- Seed Today Attendance for Demo Readability
INSERT IGNORE INTO `hr_attendance` (`employee_id`, `branch_code`, `att_date`, `status`, `check_in_time`, `check_out_time`, `overtime_hours`, `pieces_completed`)
SELECT id, branch_code, CURDATE(), 'Present', '09:30', '19:30',
  CASE WHEN emp_code = 'EMP-105' THEN 2.0 ELSE 0.0 END,
  CASE WHEN pay_type = 'Piece Rate / Karigar' THEN 14 ELSE 0 END
FROM `hr_employees`;

-- Seed Starter Advance (Upaad)
INSERT INTO `hr_advances_loans` (`employee_id`, `branch_code`, `txn_type`, `amount_inr`, `payment_mode`, `reason`, `txn_date`, `status`)
SELECT id, branch_code, 'Advance / Upaad', 2500, 'Cash', 'Family Medical Upaad', CURDATE() - INTERVAL 3 DAY, 'Open'
FROM `hr_employees` WHERE emp_code = 'EMP-105'
AND NOT EXISTS (SELECT 1 FROM `hr_advances_loans` LIMIT 1);

INSERT IGNORE INTO `hr_tally_ledgers` (`voucher_no`, `branch_code`, `voucher_type`, `debit_ledger`, `credit_ledger`, `amount_inr`, `narration`, `voucher_date`) VALUES
('VCH-HR-1001', 'SURAT-HQ', 'Advance Given', 'Staff Advance - Deepak Rathod', 'Cash Counter A/c', 2500, 'Upaad given against Dec Salary', CURDATE() - INTERVAL 3 DAY);
