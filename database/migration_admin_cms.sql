-- Ajmera Fashion Limited - Full-Website Admin CMS Settings Table
SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

USE `ajmera_fashion_db`;

CREATE TABLE IF NOT EXISTS `site_settings` (
  `setting_key` VARCHAR(100) NOT NULL,
  `setting_group` VARCHAR(60) NOT NULL DEFAULT 'general',
  `setting_value` LONGTEXT,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`setting_key`),
  KEY `idx_settings_group` (`setting_group`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO `site_settings` (`setting_key`, `setting_group`, `setting_value`) VALUES
('announcement_text', 'general', 'Surat’s #1 Factory-Direct Textile Hub • 32+ Years Legacy • 250+ Ajmera Trends Stores • 30+ Export Countries • GST Invoicing & 24-Hr Dispatch'),
('brand_phone_display', 'general', '+91-884-942-9440'),
('brand_whatsapp', 'general', '918849429440'),
('brand_video_whatsapp', 'general', '919016230468'),
('brand_email', 'general', 'trade@afsurat.com'),
('brand_address', 'general', 'G-1, Ground Floor & Tower B (701-706), Surana 101, Sahara Darwaja, Ring Road, Surat, Gujarat - 395002'),
('hero_banner_note', 'hero', 'Factory-Direct Luxury Sarees, Bridal Lehengas & Turnkey Franchises'),
('lw_headline', 'little_wings', 'Own a Profitable Little Wings Kidswear Store'),
('lw_subheadline', 'little_wings', 'Capture India’s booming 0–15 years apparel segment with direct Surat factory margins, turnkey boutique interiors, newborn-to-teen assortments, and fast 12–24 month payback.'),
('lw_investment_label', 'little_wings', '₹20L – ₹30 Lakhs'),
('lw_margin_label', 'little_wings', '35% – 42% Profit'),
('lw_area_label', 'little_wings', '800 – 2,000 Sq.Ft'),
('lw_payback_label', 'little_wings', '12 – 24 Months'),
('lw_phone', 'little_wings', '+91-96620-64475'),
('lw_email', 'little_wings', 'info@littlewings.co'),
('founder_role', 'founder', 'Founder & CEO — Ajmera Fashion Limited | Ajmera Trends | Little Wings'),
('founder_quote', 'founder', 'A leader is one who knows the way, goes the way and shows the way.'),
('founder_hindi_quote', 'founder', 'गिर जाना बुरी बात नहीं है, पर गिर कर गिरे रह जाना बुरी बात है.'),
('founder_phone', 'founder', '+91-6358863689'),
('founder_email', 'founder', 'info@ajayajmera.com');
