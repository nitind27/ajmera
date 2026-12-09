-- ============================================================================
-- AJMERA FASHION LIMITED — GLOBAL BUYER LEAD FINDER & AUTO VIDEO SESSION ENGINE
-- Database: ajmera_fashion_db
-- Tables: exp_lead_prospects, exp_auto_sessions
-- ============================================================================

CREATE TABLE IF NOT EXISTS exp_lead_prospects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  lead_code VARCHAR(36) NOT NULL UNIQUE,
  company_name VARCHAR(180) NOT NULL,
  buyer_name VARCHAR(140) NOT NULL,
  country VARCHAR(80) NOT NULL,
  country_code VARCHAR(8) NOT NULL DEFAULT 'us',
  city VARCHAR(120) NOT NULL,
  buyer_niche VARCHAR(100) NOT NULL,
  categories_wanted VARCHAR(220) NOT NULL,
  est_monthly_volume_usd INT NOT NULL DEFAULT 8000,
  ai_match_score INT NOT NULL DEFAULT 90,
  timezone_label VARCHAR(80) NOT NULL DEFAULT 'America/New_York (EST)',
  preferred_currency VARCHAR(10) NOT NULL DEFAULT 'USD',
  phone_whatsapp VARCHAR(40) NOT NULL,
  email VARCHAR(160) DEFAULT '',
  website_handle VARCHAR(160) DEFAULT '',
  source_channel ENUM('Inbound Auto-Match','Diaspora Directory','Trade Exhibition','Social Discovery') DEFAULT 'Diaspora Directory',
  lead_stage ENUM('New Match','WhatsApp Outreach Sent','Auto-Session Booked','Converted to Buyer') DEFAULT 'New Match',
  booked_session_code VARCHAR(40) DEFAULT '',
  booked_slot_label VARCHAR(120) DEFAULT '',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS exp_auto_sessions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  session_code VARCHAR(40) NOT NULL UNIQUE,
  lead_id INT NULL,
  buyer_name VARCHAR(140) NOT NULL,
  company_name VARCHAR(180) NOT NULL,
  country VARCHAR(80) NOT NULL,
  city VARCHAR(120) NOT NULL,
  timezone_label VARCHAR(80) NOT NULL,
  session_date DATE NOT NULL,
  buyer_local_slot VARCHAR(60) NOT NULL,
  surat_ist_slot VARCHAR(60) NOT NULL,
  categories_focus VARCHAR(220) NOT NULL,
  language_pref VARCHAR(40) DEFAULT 'English / Hindi',
  est_budget_label VARCHAR(80) DEFAULT '$5,000 - $15,000',
  assigned_specialist VARCHAR(100) DEFAULT 'Rohan Mehta (US/UK Export Head)',
  meeting_room_url VARCHAR(255) NOT NULL,
  phone_whatsapp VARCHAR(40) NOT NULL,
  email VARCHAR(160) DEFAULT '',
  status ENUM('Auto-Confirmed','Completed','Rescheduled') DEFAULT 'Auto-Confirmed',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO exp_lead_prospects (
  lead_code, company_name, buyer_name, country, country_code, city, buyer_niche,
  categories_wanted, est_monthly_volume_usd, ai_match_score, timezone_label, preferred_currency,
  phone_whatsapp, email, website_handle, source_channel, lead_stage, notes
) VALUES
('GLD-US-101', 'Oak Tree Silk & Bridal Palace', 'Meera Desai', 'United States', 'us', 'Edison, New Jersey', 'Bridal Boutique', 'Banarasi Silk Sarees, Bridal Lehengas, Designer Blouses', 18000, 97, 'EST (New York / NJ)', 'USD', '+1 732-555-0188', 'buying@oaktreesilk.com', '@oaktreesilknj', 'Diaspora Directory', 'New Match', 'Located on Oak Tree Road Indian shopping corridor; high demand for heavy zari Banarasi & bridal sets before wedding season.'),
('GLD-US-102', 'Hillcroft Ethnic Couture LLC', 'Vikram Patel', 'United States', 'us', 'Houston, Texas', 'Multi-Brand Ethnic Store', 'Surat Georgette Sarees, Festive Kurti Sets, Dupattas', 12500, 94, 'CST (Houston / Chicago)', 'USD', '+1 713-555-0142', 'vikram@hillcroftethnic.com', '@hillcroftcouture', 'Diaspora Directory', 'New Match', 'Needs regular bi-weekly DHL Air refills of fast-moving 4-pc assorted Kurti & Saree catalog sets.'),
('GLD-GB-103', 'Belgrave Royal Sarees Ltd', 'Ananya Parekh', 'United Kingdom', 'gb', 'Leicester', 'Saree & Silk Importer', 'Kanjivaram Silk, Wedding Sarees, Organza & Paithani', 22000, 96, 'GMT / BST (London)', 'GBP', '+44 7700-900521', 'imports@belgraveroyalsarees.co.uk', '@belgraveroyalsarees', 'Trade Exhibition', 'Auto-Session Booked', 'Leicester Golden Mile wholesaler serving 14 UK retail boutiques; requires EORI & DCTS origin certificate.'),
('GLD-GB-104', 'Southall Bridal & Indo-Western Studio', 'Harpreet Kaur', 'United Kingdom', 'gb', 'Southall, London', 'Bridal Boutique', 'Heavy Bridal Lehenga, Velvet Choli, Little Wings Kids Ethnic', 14000, 92, 'GMT / BST (London)', 'GBP', '+44 7700-900894', 'harpreet@southallbridal.co.uk', '@southallbridaluk', 'Social Discovery', 'New Match', 'Strong Punjabi/Gujarati wedding clientele seeking matching mom-and-kids festive ethnic wear.'),
('GLD-AE-105', 'Meena Bazaar Heritage Textiles LLC', 'Tariq Al-Sayed', 'UAE', 'ae', 'Bur Dubai', 'Wholesale Importer / Distributor', 'Daily Wear Sarees, Rayon Printed Kurtis, Salwar Suits', 32000, 98, 'GST (Dubai / UAE)', 'AED', '+971 50-492-8810', 'sourcing@meenaheritage.ae', '@meenaheritageuae', 'Trade Exhibition', 'WhatsApp Outreach Sent', 'Sea LCL/20ft container buyer distributing to GCC re-export traders across Dubai, Sharjah & Oman.'),
('GLD-CA-106', 'Queen Street Indian Couture Inc.', 'Simranjit Sandhu', 'Canada', 'ca', 'Brampton, Ontario', 'Multi-Brand Ethnic Store', 'Patiala Suits, Heavy Embroidered Kurtis, Bridal Lehengas', 15500, 95, 'EST (Toronto / Brampton)', 'CAD', '+1 905-555-0174', 'orders@queenstreetcouture.ca', '@queenstreetindian', 'Diaspora Directory', 'New Match', 'Peak Diwali & Karwa Chauth buying window; prefers DDP doorstep FedEx Priority delivery.'),
('GLD-AU-107', 'Harris Park Silk & Saree Emporium', 'Kavita Iyer', 'Australia', 'au', 'Sydney, NSW', 'Saree & Silk Importer', 'Pure Viscose Sarees, Cotton Chanderi, Temple Border Silk', 11000, 91, 'AEST (Sydney / Melbourne)', 'AUD', '+61 412-555-734', 'kavita@harrisparksilk.com.au', '@harrisparksilk', 'Diaspora Directory', 'New Match', 'Serves Sydney South Asian hub; looking for curated under-$35 wholesale saree range.'),
('GLD-SG-108', 'Serangoon Ethnic Pavilion Pte Ltd', 'Rajeshwaran Nair', 'Singapore', 'sg', 'Little India, Singapore', 'Multi-Brand Ethnic Store', 'Kanjivaram Brocade, Cotton Sarees, Boys Sherwani & Kids Wear', 16000, 93, 'SGT (Singapore)', 'SGD', '+65 9124-8820', 'procurement@serangoonpavilion.sg', '@serangoonpavilion', 'Trade Exhibition', 'New Match', 'Needs Deepavali & Thaipusam festival fresh assortment every 30 days.'),
('GLD-MY-109', 'Masjid India Ethnic Mart Sdn Bhd', 'Devika Subramaniam', 'Malaysia', 'my', 'Kuala Lumpur', 'Wholesale Importer / Distributor', 'Festive Kurtis, Banarasi Sarees, Party Wear Anarkalis', 13500, 90, 'MYT (Kuala Lumpur)', 'MYR', '+60 12-555-4910', 'devika@masjidindiamart.my', '@masjidindiamart', 'Social Discovery', 'New Match', 'Supplies Brickfields & Klang retail shops; interested in CIF Port Klang LCL consolidation.'),
('GLD-MU-110', 'Port Louis Mauritian Saree House', 'Roshni Ramgoolam', 'Mauritius', 'mu', 'Port Louis', 'Saree & Silk Importer', 'Bridal Sarees, Bandhani, Lightweight Georgette Prints', 9500, 89, 'MUT (Mauritius)', 'MUR', '+230 5550-4821', 'roshni@portlouissaree.mu', '@portlouissarees', 'Diaspora Directory', 'New Match', 'High year-round demand for lightweight floral georgette & pastel bridal sarees.'),
('GLD-ZA-111', 'Gateway Durban Indian Fashion Hub', 'Yusuf Dadoo', 'South Africa', 'za', 'Durban / Umhlanga', 'Wholesale Importer / Distributor', 'Saree Sets, Embroidered Dress Materials, Festive Kids', 14500, 88, 'SAST (Johannesburg / Durban)', 'ZAR', '+27 82-555-9104', 'yusuf@gatewaydurbanfashion.co.za', '@durbanindianhub', 'Diaspora Directory', 'New Match', 'Distributes across KwaZulu-Natal & Gauteng; prefers USD CIF Durban Port.'),
('GLD-FJ-112', 'Suva Pacific Ethnic Collection', 'Priyanka Sharma', 'Fiji', 'fj', 'Suva / Nadi', 'Multi-Brand Ethnic Store', 'Vibrant Sarees, Kurti Combos, Wedding Lehengas', 7500, 87, 'FJT (Suva, Fiji)', 'USD', '+679 992-4810', 'priyanka@suvaethnic.fj', '@suvapacificethnic', 'Inbound Auto-Match', 'New Match', 'Regular air parcel shipments from Mumbai Air Cargo; high margin on wedding & Diwali lots.')
ON DUPLICATE KEY UPDATE company_name = VALUES(company_name);

INSERT INTO exp_auto_sessions (
  session_code, lead_id, buyer_name, company_name, country, city, timezone_label,
  session_date, buyer_local_slot, surat_ist_slot, categories_focus, language_pref,
  est_budget_label, assigned_specialist, meeting_room_url, phone_whatsapp, email, status
) VALUES
(
  'AUTO-VID-2026-801', 3, 'Ananya Parekh', 'Belgrave Royal Sarees Ltd', 'United Kingdom', 'Leicester', 'GMT / BST (London)',
  DATE_ADD(CURDATE(), INTERVAL 1 DAY), '11:00 AM GMT (London)', '04:30 PM IST (Surat)', 'Kanjivaram Silk, Wedding Sarees & Organza',
  'English / Gujarati', '£15,000 - £25,000 / mo', 'Karan Singhania (UK/EU Export Desk)',
  'https://meet.ajmerafashion.com/export-uk-801', '+44 7700-900521', 'imports@belgraveroyalsarees.co.uk', 'Auto-Confirmed'
)
ON DUPLICATE KEY UPDATE status = VALUES(status);
