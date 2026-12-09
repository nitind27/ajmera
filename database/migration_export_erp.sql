-- ============================================================================
-- AJMERA FASHION LIMITED — GLOBAL TEXTILE EXPORT ERP (DGFT / CUSTOMS / FEMA)
-- Database: ajmera_fashion_db
-- Covers: Compliance (IEC/AD/LUT/RCMC), Multi-Currency FX Desk, Overseas Buyers,
--         Export Shipments & Commercial Invoices, Carton Packing Lists & CBM,
--         FEMA e-BRC & Remittances, RoDTEP/DBK Incentives, Tally Export XML
-- ============================================================================

CREATE TABLE IF NOT EXISTS exp_compliance_profile (
  id INT AUTO_INCREMENT PRIMARY KEY,
  company_name VARCHAR(180) NOT NULL,
  iec_code VARCHAR(40) NOT NULL,
  ad_code VARCHAR(40) NOT NULL,
  lut_arn VARCHAR(80) NOT NULL,
  lut_fy VARCHAR(20) NOT NULL,
  gstin VARCHAR(30) NOT NULL,
  rcmc_texprocil VARCHAR(60) NOT NULL,
  aeo_tier VARCHAR(100) DEFAULT 'AEO-T1 Certified',
  bank_name VARCHAR(120) NOT NULL,
  bank_swift VARCHAR(40) NOT NULL,
  bank_account VARCHAR(60) NOT NULL,
  bank_ifsc VARCHAR(30) NOT NULL,
  default_port_loading VARCHAR(120) DEFAULT 'INNSA (Nhava Sheva / JNPT, Mumbai)',
  default_air_port VARCHAR(120) DEFAULT 'INBOM (Chhatrapati Shivaji Int\'l Air Cargo)',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO exp_compliance_profile (
  id, company_name, iec_code, ad_code, lut_arn, lut_fy, gstin, rcmc_texprocil, aeo_tier,
  bank_name, bank_swift, bank_account, bank_ifsc, default_port_loading, default_air_port
) VALUES (
  1,
  'AJMERA FASHION LIMITED (EXPORT DIVISION)',
  'AABCA9482K',
  '6390018-INNSA',
  'AD240426008192L (Zero-Rated Export LUT)',
  '2026-27',
  '24AABCA9482K1Z8',
  'TEXPROCIL/SRT/2026/88412 • AEPC/19402',
  'AEO-T1 Status • One-Star Export House',
  'HDFC Bank Ltd. — Ring Road Trade Finance Desk, Surat',
  'HDFCINBBXXX',
  '50200074918204 (EEFC USD / INR)',
  'HDFC0000104',
  'INNSA (Nhava Sheva / JNPT Sea Port)',
  'INBOM (Mumbai Air Cargo) / STV Surat Customs'
) ON DUPLICATE KEY UPDATE company_name = VALUES(company_name);

CREATE TABLE IF NOT EXISTS exp_fx_rates (
  currency_code VARCHAR(10) PRIMARY KEY,
  currency_name VARCHAR(60) NOT NULL,
  symbol VARCHAR(10) NOT NULL,
  rbi_rate DECIMAL(10,4) NOT NULL,
  bank_buy_rate DECIMAL(10,4) NOT NULL,
  forward_hedge_rate DECIMAL(10,4) NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO exp_fx_rates (currency_code, currency_name, symbol, rbi_rate, bank_buy_rate, forward_hedge_rate) VALUES
('USD', 'US Dollar', '$', 85.4000, 84.9500, 85.8500),
('AED', 'UAE Dirham', 'AED ', 23.2500, 23.0800, 23.3800),
('GBP', 'British Pound', '£', 108.6000, 107.9000, 109.1500),
('CAD', 'Canadian Dollar', 'C$', 61.8000, 61.3500, 62.1000),
('AUD', 'Australian Dollar', 'A$', 55.4000, 54.9500, 55.7500),
('SGD', 'Singapore Dollar', 'S$', 63.9000, 63.4500, 64.2500),
('EUR', 'Eurozone Euro', '€', 92.1000, 91.5000, 92.6000),
('MYR', 'Malaysian Ringgit', 'RM ', 19.3500, 19.1500, 19.4800),
('MUR', 'Mauritian Rupee', 'MUR ', 1.8500, 1.8100, 1.8700),
('ZAR', 'South African Rand', 'R ', 4.7200, 4.6500, 4.7600)
ON DUPLICATE KEY UPDATE rbi_rate = VALUES(rbi_rate), bank_buy_rate = VALUES(bank_buy_rate);

CREATE TABLE IF NOT EXISTS exp_buyers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  buyer_code VARCHAR(30) NOT NULL UNIQUE,
  company_name VARCHAR(180) NOT NULL,
  contact_person VARCHAR(120) NOT NULL,
  country VARCHAR(80) NOT NULL,
  city VARCHAR(80) NOT NULL,
  port_of_discharge VARCHAR(120) NOT NULL,
  tax_reg_no VARCHAR(80) DEFAULT '',
  preferred_currency VARCHAR(10) DEFAULT 'USD',
  preferred_incoterm ENUM('EXW','FOB','CFR','CIF','CIP','DDP') DEFAULT 'CIF',
  payment_terms VARCHAR(120) DEFAULT '100% TT Advance',
  phone_whatsapp VARCHAR(40) NOT NULL,
  email VARCHAR(120) DEFAULT '',
  total_orders INT DEFAULT 0,
  total_export_fx DECIMAL(14,2) DEFAULT 0,
  is_active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO exp_buyers (
  buyer_code, company_name, contact_person, country, city, port_of_discharge,
  tax_reg_no, preferred_currency, preferred_incoterm, payment_terms, phone_whatsapp, email, total_orders, total_export_fx
) VALUES
('EXP-BUY-01', 'Oak Tree Ethnic Couture LLC', 'Rohan Malhotra', 'United States', 'Edison, New Jersey', 'USNYC (Newark / JFK Air)', 'EIN 84-3920194', 'USD', 'DDP', '50% TT Advance / 50% Against AWB', '+1 732-555-0194', 'rohan@oaktreeethnic.com', 4, 28450.00),
('EXP-BUY-02', 'Al-Noor Heritage Textiles Trading LLC', 'Faisal Al-Mansoor', 'UAE', 'Deira, Dubai', 'AEDXB (Jebel Ali / DXB Air)', 'TRN 100492817200003', 'AED', 'CIF', '100% TT Advance', '+971 50-482-9102', 'procurement@alnooruae.ae', 6, 114200.00),
('EXP-BUY-03', 'Leicester Royal Saree Emporium Ltd', 'Priya Patel-Shah', 'United Kingdom', 'Leicester', 'GBLON (London Heathrow / Felixstowe)', 'GB EORI 849201948000', 'GBP', 'CIF', '30% Adv / 70% Irrevocable L/C', '+44 7700-900412', 'orders@leicesterroyal.co.uk', 3, 19800.00),
('EXP-BUY-04', 'Brampton Bridals & Heritage Inc.', 'Gurpreet Gill', 'Canada', 'Brampton, Ontario', 'CAYYZ (Toronto Pearson Air)', 'BN 829104920 RT0001', 'CAD', 'DDP', '100% TT Advance', '+1 905-555-0148', 'imports@bramptonbridals.ca', 2, 16500.00),
('EXP-BUY-05', 'Southern Cross Indian Silks Pty Ltd', 'Neha Deshmukh', 'Australia', 'Melbourne, VIC', 'AUMEL (Melbourne Port)', 'ABN 48 920 194 821', 'AUD', 'CIF', '50% Adv / 50% Against Scan BL', '+61 412-555-829', 'neha@southerncrosssilks.com.au', 2, 14200.00),
('EXP-BUY-06', 'Little India Silk Gallery Pte Ltd', 'Karthik Subramanian', 'Singapore', 'Serangoon Road', 'SGSIN (Singapore PSA / SIN Air)', 'UEN 201948291K', 'SGD', 'FOB', '100% TT Advance', '+65 9123-4821', 'karthik@littleindiasilk.sg', 3, 18900.00)
ON DUPLICATE KEY UPDATE company_name = VALUES(company_name);

CREATE TABLE IF NOT EXISTS exp_shipments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  shipment_no VARCHAR(40) NOT NULL UNIQUE,
  invoice_no VARCHAR(40) NOT NULL,
  buyer_id INT NOT NULL,
  buyer_name VARCHAR(180) NOT NULL,
  destination_country VARCHAR(80) NOT NULL,
  port_of_loading VARCHAR(100) NOT NULL DEFAULT 'INNSA (Nhava Sheva)',
  port_of_discharge VARCHAR(100) NOT NULL,
  shipment_mode ENUM('Air Cargo (DHL/FedEx)','Sea LCL Consolidation','Sea 20ft FCL','Sea 40ft HQ') DEFAULT 'Air Cargo (DHL/FedEx)',
  incoterm ENUM('EXW','FOB','CFR','CIF','CIP','DDP') DEFAULT 'CIF',
  currency_code VARCHAR(10) NOT NULL DEFAULT 'USD',
  fx_rate_locked DECIMAL(10,4) NOT NULL DEFAULT 85.4000,
  tax_regime ENUM('LUT 0% GST (Zero-Rated)','IGST Paid (Refundable)') DEFAULT 'LUT 0% GST (Zero-Rated)',
  line_items_json LONGTEXT NOT NULL,
  cartons_count INT NOT NULL DEFAULT 1,
  net_weight_kg DECIMAL(10,2) NOT NULL DEFAULT 20.00,
  gross_weight_kg DECIMAL(10,2) NOT NULL DEFAULT 22.50,
  total_cbm DECIMAL(10,3) NOT NULL DEFAULT 0.096,
  fob_value_fx DECIMAL(14,2) NOT NULL DEFAULT 0,
  freight_fx DECIMAL(14,2) NOT NULL DEFAULT 0,
  insurance_fx DECIMAL(14,2) NOT NULL DEFAULT 0,
  total_invoice_fx DECIMAL(14,2) NOT NULL DEFAULT 0,
  total_invoice_inr DECIMAL(14,2) NOT NULL DEFAULT 0,
  shipping_bill_no VARCHAR(60) DEFAULT '',
  shipping_bill_date DATE NULL,
  leo_status ENUM('Pending Filing','Examined / Query','LEO Granted','Loaded on Vessel/Flight') DEFAULT 'Pending Filing',
  carrier_name VARCHAR(100) DEFAULT 'DHL Express Cargo',
  awb_bl_no VARCHAR(80) DEFAULT '',
  container_no VARCHAR(60) DEFAULT '',
  stage ENUM('Proforma & Order','Packing & QC','CHA Customs & Shipping Bill','LEO & In-Transit','Delivered & e-BRC Closed') DEFAULT 'Proforma & Order',
  shipment_date DATE NOT NULL,
  eta_date DATE NULL,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO exp_shipments (
  shipment_no, invoice_no, buyer_id, buyer_name, destination_country, port_of_loading, port_of_discharge,
  shipment_mode, incoterm, currency_code, fx_rate_locked, tax_regime, line_items_json,
  cartons_count, net_weight_kg, gross_weight_kg, total_cbm,
  fob_value_fx, freight_fx, insurance_fx, total_invoice_fx, total_invoice_inr,
  shipping_bill_no, shipping_bill_date, leo_status, carrier_name, awb_bl_no, container_no,
  stage, shipment_date, eta_date, notes
) VALUES
(
  'EXP-2026-101', 'AJM/EXP/26-27/0101', 1, 'Oak Tree Ethnic Couture LLC', 'United States',
  'INBOM (Mumbai Air Cargo)', 'USNYC (JFK Air Cargo, New York)', 'Air Cargo (DHL/FedEx)', 'DDP', 'USD', 85.4000,
  'LUT 0% GST (Zero-Rated)',
  '[{"sku":"AJM-SAR-501","title":"Banarasi Katan Wedding Silk Saree (Export Pack)","hsn":"5407","fabric":"100% Viscose Silk Zari","qty":120,"rate_fx":24.50,"amount_fx":2940.00,"net_kg":78.0,"cartons":"1-4"},{"sku":"AJM-LEH-904","title":"Bridal Velvet Heavy Embroidery Lehenga Set","hsn":"6204","fabric":"Micro Velvet 9000","qty":45,"rate_fx":62.00,"amount_fx":2790.00,"net_kg":67.5,"cartons":"5-7"}]',
  7, 145.50, 161.00, 0.672,
  5730.00, 920.00, 65.00, 6715.00, 573461.00,
  'SB-9184720-INBOM', '2026-12-03', 'Loaded on Vessel/Flight', 'DHL Express Worldwide', 'AWB-7492019482', 'ULD-AKE8492DH',
  'LEO & In-Transit', '2026-12-02', '2026-12-09', 'Silica gel + export moisture poly sleeves verified. FDA/US Customs Textile Form 5106 attached.'
),
(
  'EXP-2026-102', 'AJM/EXP/26-27/0102', 2, 'Al-Noor Heritage Textiles Trading LLC', 'UAE',
  'INNSA (Nhava Sheva / JNPT)', 'AEDXB (Jebel Ali Sea Port, Dubai)', 'Sea 20ft FCL', 'CIF', 'AED', 23.2500,
  'LUT 0% GST (Zero-Rated)',
  '[{"sku":"AJM-KUR-302","title":"Festive Sequined Rayon Kurti & Palazzo 3-Pc Set","hsn":"6204","fabric":"14KG Rayon Foil","qty":600,"rate_fx":38.00,"amount_fx":22800.00,"net_kg":240.0,"cartons":"1-15"},{"sku":"AJM-SAR-218","title":"Surat Georgette Digital Print Saree Lots","hsn":"5407","fabric":"60gm Fox Georgette","qty":400,"rate_fx":32.00,"amount_fx":12800.00,"net_kg":180.0,"cartons":"16-25"}]',
  25, 420.00, 462.50, 2.400,
  35600.00, 2850.00, 350.00, 38800.00, 902100.00,
  'SB-9185012-INNSA', '2026-12-05', 'LEO Granted', 'Maersk Line India', 'MAEU-INNSA-884120', 'MSKU4829104 / SEAL-88412',
  'CHA Customs & Shipping Bill', '2026-12-04', '2026-12-14', 'GCC Non-Preferential Certificate of Origin attested by Surat Chamber.'
),
(
  'EXP-2026-103', 'AJM/EXP/26-27/0103', 3, 'Leicester Royal Saree Emporium Ltd', 'United Kingdom',
  'INBOM (Mumbai Air Cargo)', 'GBLON (London Heathrow)', 'Air Cargo (DHL/FedEx)', 'CIF', 'GBP', 108.6000,
  'LUT 0% GST (Zero-Rated)',
  '[{"sku":"AJM-SAR-812","title":"Kanjivaram Brocade Bridal Edition Saree","hsn":"5407","fabric":"Jacquard Silk Blend","qty":90,"rate_fx":28.00,"amount_fx":2520.00,"net_kg":63.0,"cartons":"1-3"}]',
  3, 63.00, 70.50, 0.288,
  2520.00, 410.00, 35.00, 2965.00, 321999.00,
  'SB-9179021-INBOM', '2026-11-26', 'Loaded on Vessel/Flight', 'FedEx International Priority', 'FDX-4920194821', 'AIR-PALLET-19',
  'Delivered & e-BRC Closed', '2026-11-25', '2026-11-30', 'UK EORI cleared under DCTS India-UK trade scheme.'
)
ON DUPLICATE KEY UPDATE invoice_no = VALUES(invoice_no);

CREATE TABLE IF NOT EXISTS exp_cartons (
  id INT AUTO_INCREMENT PRIMARY KEY,
  shipment_id INT NOT NULL,
  carton_no VARCHAR(30) NOT NULL,
  box_dimensions_cm VARCHAR(40) NOT NULL DEFAULT '60x40x40',
  cbm DECIMAL(8,4) NOT NULL DEFAULT 0.0960,
  net_wt_kg DECIMAL(8,2) NOT NULL DEFAULT 20.00,
  gross_wt_kg DECIMAL(8,2) NOT NULL DEFAULT 22.50,
  pieces_count INT NOT NULL DEFAULT 40,
  contents_summary VARCHAR(240) NOT NULL,
  barcode_sscc VARCHAR(60) NOT NULL,
  moisture_qc_ok TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO exp_cartons (shipment_id, carton_no, box_dimensions_cm, cbm, net_wt_kg, gross_wt_kg, pieces_count, contents_summary, barcode_sscc, moisture_qc_ok) VALUES
(1, 'CTN-001', '60x40x40', 0.0960, 19.50, 22.00, 30, 'Banarasi Katan Wedding Silk Saree (Assorted Red/Maroon/Wine) - 30 Pcs', 'SSCC-8904101001', 1),
(1, 'CTN-002', '60x40x40', 0.0960, 19.50, 22.00, 30, 'Banarasi Katan Wedding Silk Saree (Royal Blue/Green/Gold) - 30 Pcs', 'SSCC-8904101002', 1),
(1, 'CTN-005', '65x45x40', 0.1170, 22.50, 25.00, 15, 'Bridal Velvet Heavy Embroidery Lehenga Sets (Silica Sealed) - 15 Pcs', 'SSCC-8904101005', 1),
(2, 'CTN-001..015', '60x40x40', 1.4400, 240.00, 265.00, 600, 'Festive Sequined Rayon Kurti & Palazzo 3-Pc Sets (40 Sets/Box x 15 Boxes)', 'SSCC-8904102001', 1),
(3, 'CTN-001..003', '60x40x40', 0.2880, 63.00, 70.50, 90, 'Kanjivaram Brocade Bridal Edition Sarees (30 Pcs/Box x 3 Boxes)', 'SSCC-8904103001', 1);

CREATE TABLE IF NOT EXISTS exp_remittances (
  id INT AUTO_INCREMENT PRIMARY KEY,
  shipment_id INT NOT NULL,
  shipment_no VARCHAR(40) NOT NULL,
  buyer_name VARCHAR(180) NOT NULL,
  remittance_type ENUM('100% TT Advance','Part TT Balance','L/C Realization','EEFC Transfer') DEFAULT '100% TT Advance',
  bank_ref_uetr VARCHAR(80) NOT NULL,
  firc_ebrc_no VARCHAR(80) DEFAULT '',
  currency_code VARCHAR(10) NOT NULL,
  received_fx DECIMAL(14,2) NOT NULL,
  invoiced_fx_rate DECIMAL(10,4) NOT NULL,
  realized_fx_rate DECIMAL(10,4) NOT NULL,
  realized_inr DECIMAL(14,2) NOT NULL,
  bank_charges_fx DECIMAL(10,2) DEFAULT 25.00,
  forex_gain_loss_inr DECIMAL(14,2) DEFAULT 0,
  ebrc_status ENUM('Awaiting Remittance','FIRC Issued (Pending e-BRC)','DGFT e-BRC Realized') DEFAULT 'FIRC Issued (Pending e-BRC)',
  receipt_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO exp_remittances (
  shipment_id, shipment_no, buyer_name, remittance_type, bank_ref_uetr, firc_ebrc_no,
  currency_code, received_fx, invoiced_fx_rate, realized_fx_rate, realized_inr,
  bank_charges_fx, forex_gain_loss_inr, ebrc_status, receipt_date
) VALUES
(1, 'EXP-2026-101', 'Oak Tree Ethnic Couture LLC', 'Part TT Balance', 'HDFC-UETR-994820194', 'FIRC/2026/SUR/84920', 'USD', 3357.50, 85.4000, 85.7500, 287905.63, 25.00, 1175.13, 'FIRC Issued (Pending e-BRC)', '2026-12-01'),
(2, 'EXP-2026-102', 'Al-Noor Heritage Textiles Trading LLC', '100% TT Advance', 'HDFC-UETR-994850120', 'FIRC/2026/SUR/85104', 'AED', 38800.00, 23.2500, 23.2200, 900936.00, 75.00, -1164.00, 'FIRC Issued (Pending e-BRC)', '2026-12-03'),
(3, 'EXP-2026-103', 'Leicester Royal Saree Emporium Ltd', 'L/C Realization', 'HDFC-UETR-993810294', 'EBRC-AABCA9482K-261194', 'GBP', 2965.00, 108.6000, 109.1000, 323481.50, 20.00, 1482.50, 'DGFT e-BRC Realized', '2026-12-01');

CREATE TABLE IF NOT EXISTS exp_incentives (
  id INT AUTO_INCREMENT PRIMARY KEY,
  shipment_id INT NOT NULL,
  shipment_no VARCHAR(40) NOT NULL,
  fob_inr DECIMAL(14,2) NOT NULL,
  rodtep_rate_pct DECIMAL(5,2) NOT NULL DEFAULT 2.80,
  rodtep_inr DECIMAL(12,2) NOT NULL DEFAULT 0,
  dbk_rate_pct DECIMAL(5,2) NOT NULL DEFAULT 1.70,
  dbk_inr DECIMAL(12,2) NOT NULL DEFAULT 0,
  igst_lut_saved_inr DECIMAL(12,2) NOT NULL DEFAULT 0,
  scroll_no VARCHAR(60) DEFAULT '',
  claim_status ENUM('Eligible (Post-LEO)','Scroll Generated','Credited to ICEGATE/Bank') DEFAULT 'Eligible (Post-LEO)',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO exp_incentives (shipment_id, shipment_no, fob_inr, rodtep_rate_pct, rodtep_inr, dbk_rate_pct, dbk_inr, igst_lut_saved_inr, scroll_no, claim_status) VALUES
(1, 'EXP-2026-101', 489342.00, 2.80, 13701.58, 1.70, 8318.81, 24467.10, 'ICEGATE-SCR-749201', 'Scroll Generated'),
(2, 'EXP-2026-102', 827700.00, 2.50, 20692.50, 1.50, 12415.50, 41385.00, 'PENDING-EGM', 'Eligible (Post-LEO)'),
(3, 'EXP-2026-103', 273672.00, 2.90, 7936.49, 1.80, 4926.10, 13683.60, 'ICEGATE-SCR-748110', 'Credited to ICEGATE/Bank');

CREATE TABLE IF NOT EXISTS exp_tally_ledgers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  voucher_no VARCHAR(50) NOT NULL UNIQUE,
  shipment_no VARCHAR(40) DEFAULT '',
  voucher_type ENUM('Export Sales (LUT)','Forex Receipt','Forex Gain/Loss','RoDTEP/DBK Incentive','CHA & Freight Expense') NOT NULL,
  debit_ledger VARCHAR(140) NOT NULL,
  credit_ledger VARCHAR(140) NOT NULL,
  amount_inr DECIMAL(14,2) NOT NULL,
  narration VARCHAR(255) NOT NULL,
  voucher_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO exp_tally_ledgers (voucher_no, shipment_no, voucher_type, debit_ledger, credit_ledger, amount_inr, narration, voucher_date) VALUES
('EXP-SLS-0101', 'EXP-2026-101', 'Export Sales (LUT)', 'Oak Tree Ethnic Couture LLC (USA Debtors)', 'Export Sales (Zero-Rated LUT) A/c', 573461.00, 'DDP Air Export Commercial Inv AJM/EXP/26-27/0101 ($6,715 @ ₹85.40)', '2026-12-02'),
('EXP-FXR-0101', 'EXP-2026-101', 'Forex Receipt', 'HDFC Bank EEFC USD A/c', 'Oak Tree Ethnic Couture LLC (USA Debtors)', 287905.63, '50% Advance TT UETR HDFC-UETR-994820194 ($3,357.50 @ ₹85.75)', '2026-12-01'),
('EXP-FXG-0101', 'EXP-2026-101', 'Forex Gain/Loss', 'HDFC Bank EEFC USD A/c', 'Foreign Exchange Fluctuation Gain A/c', 1175.13, 'FEMA Realization Gain ₹85.75 vs Invoiced ₹85.40', '2026-12-01'),
('EXP-INC-0103', 'EXP-2026-103', 'RoDTEP/DBK Incentive', 'DGFT RoDTEP e-Scrip & Customs DBK Receivable', 'Export Incentives Income A/c', 12862.59, 'RoDTEP ₹7,936.49 + Duty Drawback ₹4,926.10 credited for EXP-2026-103', '2026-12-01')
ON DUPLICATE KEY UPDATE amount_inr = VALUES(amount_inr);
