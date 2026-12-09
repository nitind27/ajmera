-- Ajmera Fashion Limited - Unified B2B, Corporate, Franchise & Export Database
-- Compatible with MySQL 8.0 / MariaDB (XAMPP phpMyAdmin)

SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

CREATE DATABASE IF NOT EXISTS `ajmera_fashion_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `ajmera_fashion_db`;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `wholesale_order_items`;
DROP TABLE IF EXISTS `wholesale_orders`;
DROP TABLE IF EXISTS `b2b_buyers`;
DROP TABLE IF EXISTS `investor_documents`;
DROP TABLE IF EXISTS `leadership`;
DROP TABLE IF EXISTS `subcategories`;
DROP TABLE IF EXISTS `categories`;
DROP TABLE IF EXISTS `products`;
DROP TABLE IF EXISTS `enquiries`;
DROP TABLE IF EXISTS `franchise_applications`;
DROP TABLE IF EXISTS `blogs`;
DROP TABLE IF EXISTS `testimonials`;

SET FOREIGN_KEY_CHECKS = 1;

-- 1. Categories
CREATE TABLE `categories` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(120) NOT NULL,
  `slug` VARCHAR(120) NOT NULL,
  `tagline` VARCHAR(255) DEFAULT NULL,
  `description` TEXT,
  `image_url` VARCHAR(255) NOT NULL,
  `subcategory_count` INT UNSIGNED NOT NULL DEFAULT 0,
  `display_order` INT UNSIGNED NOT NULL DEFAULT 1,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_category_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Subcategories
CREATE TABLE `subcategories` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `category_id` INT UNSIGNED NOT NULL,
  `name` VARCHAR(150) NOT NULL,
  `slug` VARCHAR(150) NOT NULL,
  `image_url` VARCHAR(255) DEFAULT NULL,
  `is_featured` TINYINT(1) NOT NULL DEFAULT 0,
  `display_order` INT UNSIGNED NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_subcat_slug` (`slug`),
  KEY `idx_subcat_cat` (`category_id`),
  CONSTRAINT `fk_subcat_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Products (Unified with Unit Price, MOQ Pieces, MRP, Color, Occasion & Assortment)
CREATE TABLE `products` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `sku` VARCHAR(60) NOT NULL,
  `title` VARCHAR(220) NOT NULL,
  `slug` VARCHAR(220) NOT NULL,
  `category_slug` VARCHAR(120) NOT NULL,
  `subcategory_slug` VARCHAR(150) DEFAULT NULL,
  `fabric` VARCHAR(120) DEFAULT NULL,
  `color_name` VARCHAR(80) NOT NULL DEFAULT 'Assorted Set',
  `occasion` VARCHAR(80) NOT NULL DEFAULT 'Festive & Retail',
  `unit_price_inr` INT UNSIGNED NOT NULL DEFAULT 395,
  `suggested_mrp_inr` INT UNSIGNED NOT NULL DEFAULT 695,
  `moq_pieces` INT UNSIGNED NOT NULL DEFAULT 4,
  `price_range` VARCHAR(80) NOT NULL DEFAULT '₹395 / Pc',
  `moq` VARCHAR(80) NOT NULL DEFAULT '1 Set (4 Pcs)',
  `assortment_note` VARCHAR(255) DEFAULT '4 curated colorways per catalog set with matching blouse/dupatta',
  `short_description` TEXT,
  `image_url` VARCHAR(255) NOT NULL,
  `catalog_pdf` VARCHAR(255) DEFAULT '/docs/brochure.pdf',
  `badge` VARCHAR(60) DEFAULT NULL,
  `section_group` ENUM('saree_range', 'suit_range', 'kurti_range', 'latest_arrivals', 'kids_collection', 'palmera_edit', 'catalog') NOT NULL DEFAULT 'catalog',
  `stock_status` ENUM('Ready Stock', 'Made to Order', 'Export Ready') NOT NULL DEFAULT 'Ready Stock',
  `is_featured` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_product_sku` (`sku`),
  UNIQUE KEY `uniq_product_slug` (`slug`),
  KEY `idx_prod_cat` (`category_slug`),
  KEY `idx_prod_group` (`section_group`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. B2B Buyers (GSTIN & Portal Registration)
CREATE TABLE `b2b_buyers` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `business_name` VARCHAR(180) NOT NULL,
  `owner_name` VARCHAR(140) NOT NULL,
  `phone` VARCHAR(40) NOT NULL,
  `email` VARCHAR(160) DEFAULT NULL,
  `gstin` VARCHAR(25) DEFAULT NULL,
  `buyer_type` ENUM('Retailer', 'Boutique', 'Wholesaler', 'Reseller', 'Exporter') NOT NULL DEFAULT 'Retailer',
  `city` VARCHAR(120) NOT NULL,
  `country` VARCHAR(100) NOT NULL DEFAULT 'India',
  `is_verified` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_buyer_phone` (`phone`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Wholesale RFQ / Proforma Orders
CREATE TABLE `wholesale_orders` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `quote_number` VARCHAR(40) NOT NULL,
  `buyer_name` VARCHAR(140) NOT NULL,
  `business_name` VARCHAR(180) DEFAULT NULL,
  `phone` VARCHAR(40) NOT NULL,
  `email` VARCHAR(160) DEFAULT NULL,
  `gstin` VARCHAR(25) DEFAULT NULL,
  `city` VARCHAR(120) DEFAULT NULL,
  `country` VARCHAR(100) NOT NULL DEFAULT 'India',
  `currency` VARCHAR(10) NOT NULL DEFAULT 'INR',
  `payment_mode` ENUM('NEFT / RTGS', 'UPI / Advance', 'Export Wire (TT)', 'B2B Credit Terms') NOT NULL DEFAULT 'NEFT / RTGS',
  `subtotal_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `discount_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `gst_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `total_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `total_pieces` INT UNSIGNED NOT NULL DEFAULT 0,
  `notes` TEXT,
  `status` ENUM('submitted', 'proforma_sent', 'confirmed', 'dispatched') NOT NULL DEFAULT 'submitted',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_quote_num` (`quote_number`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `wholesale_order_items` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_id` INT UNSIGNED NOT NULL,
  `product_id` INT UNSIGNED DEFAULT NULL,
  `sku` VARCHAR(60) NOT NULL,
  `title` VARCHAR(220) NOT NULL,
  `sets_qty` INT UNSIGNED NOT NULL DEFAULT 1,
  `pieces_qty` INT UNSIGNED NOT NULL DEFAULT 4,
  `unit_price_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `line_total_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_order_id` (`order_id`),
  CONSTRAINT `fk_order_item_order` FOREIGN KEY (`order_id`) REFERENCES `wholesale_orders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Enquiries
CREATE TABLE `enquiries` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `enquiry_type` ENUM('wholesale', 'video_call', 'whatsapp', 'contact', 'catalog', 'investor') NOT NULL DEFAULT 'wholesale',
  `full_name` VARCHAR(140) NOT NULL,
  `phone` VARCHAR(40) NOT NULL,
  `email` VARCHAR(160) DEFAULT NULL,
  `city` VARCHAR(120) DEFAULT NULL,
  `business_name` VARCHAR(180) DEFAULT NULL,
  `gstin` VARCHAR(25) DEFAULT NULL,
  `product_interest` VARCHAR(220) DEFAULT NULL,
  `quantity_estimate` VARCHAR(100) DEFAULT NULL,
  `message` TEXT,
  `status` ENUM('new', 'contacted', 'converted', 'archived') NOT NULL DEFAULT 'new',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Franchise Applications
CREATE TABLE `franchise_applications` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `franchise_model` ENUM('model_a_12_5l', 'model_b_26l', 'model_c_58l', 'model_d_1_12cr', 'kids_franchise', 'ajmera_fashion') NOT NULL DEFAULT 'model_b_26l',
  `applicant_name` VARCHAR(140) NOT NULL,
  `phone` VARCHAR(40) NOT NULL,
  `email` VARCHAR(160) DEFAULT NULL,
  `city` VARCHAR(120) NOT NULL,
  `state` VARCHAR(120) DEFAULT NULL,
  `investment_budget` VARCHAR(100) DEFAULT NULL,
  `shop_area_sqft` VARCHAR(80) DEFAULT NULL,
  `notes` TEXT,
  `status` ENUM('new', 'reviewing', 'approved', 'declined') NOT NULL DEFAULT 'new',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Leadership Team (from afsurat.com)
CREATE TABLE `leadership` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(120) NOT NULL,
  `role` VARCHAR(140) NOT NULL,
  `bio` TEXT,
  `photo_url` VARCHAR(255) NOT NULL,
  `display_order` INT UNSIGNED NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Investor & Compliance Documents
CREATE TABLE `investor_documents` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(220) NOT NULL,
  `doc_type` ENUM('Annual Reports', 'Financial Results', 'Corporate Governance', 'Trade & Export Compliance', 'Policies') NOT NULL,
  `fiscal_year` VARCHAR(20) NOT NULL,
  `summary` TEXT,
  `file_url` VARCHAR(255) DEFAULT '/docs/brochure.pdf',
  `published_date` DATE NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Blogs
CREATE TABLE `blogs` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(220) NOT NULL,
  `slug` VARCHAR(220) NOT NULL,
  `excerpt` TEXT NOT NULL,
  `content` LONGTEXT NOT NULL,
  `image_url` VARCHAR(255) NOT NULL,
  `category_label` VARCHAR(80) NOT NULL DEFAULT 'Wholesale Guide',
  `published_date` DATE NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_blog_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Testimonials
CREATE TABLE `testimonials` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `customer_name` VARCHAR(140) NOT NULL,
  `location` VARCHAR(160) NOT NULL,
  `rating` TINYINT UNSIGNED NOT NULL DEFAULT 5,
  `quote` TEXT NOT NULL,
  `photo_url` VARCHAR(255) NOT NULL,
  `display_order` INT UNSIGNED NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================================
-- SEED DATA
-- ========================================================

INSERT INTO `categories` (`id`, `name`, `slug`, `tagline`, `description`, `image_url`, `subcategory_count`, `display_order`) VALUES
(1, 'Saree', 'saree', '66+ Wholesale & Palmera Designer Saree Ranges', 'Direct Surat manufacturing across Banarasi Silk, Viscose Dola, Linen Silk, Bhagalpuri, Cotton, Net, Jimmy Choo, and Bridal sarees at factory rates.', '/images/products/palmera-adhira-276.png', 66, 1),
(2, 'Lehenga', 'lehenga', 'Bridal, Zardozi & Party Wear Surat Lehengas', 'Handcrafted bridal lehengas, Indo-Western styles, velvet, net, and festive chaniya choli ranges engineered for boutiques and wedding showrooms.', '/images/products/af-lehenga-1.jpg', 8, 2),
(3, 'Suit', 'suit', 'Salwar Suits, Dress Material & Pakistani Suits', 'Chanderi, Pashmina, Silk, Embroidered, Cotton Dress Materials, Jaipuri, and Punjabi wholesale ladies suits with matching dupatta sets.', '/images/products/af-suit-1.jpg', 9, 3),
(4, 'Kurti', 'kurti', '27+ Trending Wholesale Kurti Collections', 'Anarkali, Nayra Cut, Aliya Cut, Lucknowi Chikankari, Jaipuri Cotton, Rayon Embroidered, and Designer Party Wear kurtis direct from manufacturer.', '/images/products/af-kurti-1.jpg', 27, 4),
(5, 'Gown', 'gown', 'Designer Evening & Festive Ethnic Gowns', 'Ready-to-retail embroidered and georgette ethnic gowns tailored for wedding receptions and boutique collections.', '/images/products/af-gown-1.jpg', 5, 5),
(6, 'Dupatta', 'dupatta', '17+ Ethnic & Fancy Dupatta Ranges', 'Cotton, Chiffon, Banarasi Silk, Net, Velvet, Gota Patti, Bandhani, and Heavy Embroidered dupattas for mix-and-match wholesale buyers.', '/images/collections/festive-collection.webp', 17, 6),
(7, 'Blouse', 'blouse', 'Designer, Stretchable & Readymade Blouses', 'Ready-to-wear designer blouses, stretchable lycra blouses, and unstitched blouse pieces crafted to pair seamlessly with every saree range.', '/images/categories/dyed-fancy-matching-saree.jpg', 4, 7),
(8, 'Petticoat', 'petticoat', 'Saree Shapewear & Poplin Petticoats', 'Comfortable poplin petticoats, stitched cotton petticoats, poplin than petticoats, and stretch saree shapewear in bulk sets.', '/images/categories/cotton-sarees.jpg', 4, 8),
(9, 'Kids Wear', 'kids-wear', 'Little Wings — Boys & Girls Wholesale Apparel', '40+ boys & girls categories including Kids Lehenga Choli, Kurta Sets, Sherwani, Dresses, Tops, T-Shirts, Dungarees, and Ethnic Wear.', '/images/kids/kids-lehenga-choli.jpg', 40, 9),
(10, 'Women Bottom Wear', 'women-bottom-wear', 'Leggings, Palazzos, Pants & Jeans', '16+ bottom wear essentials including Comfort Leggings, Jeggings, Palazzo Pants, Lycra Yoga Pants, Bell Bottoms, and Cotton Pants.', '/images/categories/printed-cotton-kurti.jpg', 16, 10),
(11, 'Mens Wear', 'mens-wear', 'Trusted Worldwide Menswear Supplier', '19+ menswear lines covering Shirts, Trousers, Surat Kurta Pajama, Sherwani, Indo-Western, Blazers, Denim, and Casual Streetwear.', '/images/hero/slide-5-mens-wear.jpg', 19, 11),
(12, 'Towel & Home Textiles', 'towel', 'Cotton Bath Towels & Wholesale Bedsheets', 'High-absorbency cotton bath towels, hand towels, and institutional wholesale bedsheet bundles at direct mill rates.', '/images/categories/cotton-dress-material.jpg', 6, 12);

INSERT INTO `subcategories` (`category_id`, `name`, `slug`, `image_url`, `is_featured`, `display_order`) VALUES
(1, 'Linen Silk Saree', 'linen-silk-saree', '/images/categories/linen-silk-saree.jpg', 1, 1),
(1, 'Viscose Dola & Palmera Sarees', 'viscose-dola-saree', '/images/products/palmera-adhira-276.png', 1, 2),
(1, 'Bhagalpuri & Tussar Silk', 'bhagalpuri-tussar-saree', '/images/products/palmera-womaniya-2502.jpg', 1, 3),
(1, 'Net Sarees', 'net-sarees', '/images/categories/net-sarees.jpg', 1, 4),
(1, 'Cotton Sarees', 'cotton-sarees', '/images/categories/cotton-sarees.jpg', 1, 5),
(1, 'Dyed Fancy Matching Saree', 'dyed-fancy-matching-saree', '/images/categories/dyed-fancy-matching-saree.jpg', 1, 6),
(1, 'Dyed Matching Saree', 'dyed-matching-saree', '/images/categories/dyed-matching-saree.jpg', 1, 7),
(1, 'Banarasi Silk Saree', 'banarasi-silk-saree', '/images/products/af-saree-1.jpg', 1, 8),
(1, 'Kanchipuram Silk Saree', 'kanchipuram-silk-saree', '/images/products/saree-boutique-owners.jpg', 0, 9),
(1, 'Jimmy Choo Saree', 'jimmy-choo-saree', '/images/products/saree-resellers-distributors.jpg', 0, 10),
(1, 'Ready to Wear Saree', 'ready-to-wear-saree', '/images/products/saree-retail-businesses.jpg', 0, 11),
(2, 'Wedding Lehenga', 'wedding-lehenga', '/images/collections/wedding-collection.webp', 1, 1),
(2, 'Bridal Lehenga', 'bridal-lehenga', '/images/hero/slide-4-lehenga.jpg', 1, 2),
(2, 'Designer Lehenga', 'designer-lehenga', '/images/products/af-lehenga-1.jpg', 1, 3),
(3, 'Pashmina Ladies Suits', 'pashmina-ladies-suits', '/images/categories/pashmina-ladies-suits.jpg', 1, 1),
(3, 'Silk Ladies Suits', 'silk-ladies-suits', '/images/categories/silk-ladies-suits.jpg', 1, 2),
(3, 'Chanderi Ladies Suits', 'chanderi-ladies-suits', '/images/categories/chanderi-ladies-suits.jpg', 1, 3),
(3, 'Cotton Dress Material', 'cotton-dress-material', '/images/categories/cotton-dress-material.jpg', 1, 4),
(3, 'Embroidered Ladies Suit', 'embroidered-ladies-suit', '/images/categories/embroidered-ladies-suit.jpg', 1, 5),
(4, 'Printed Cotton Kurti', 'printed-cotton-kurti', '/images/categories/printed-cotton-kurti.jpg', 1, 1),
(4, 'Rayon Embroidered Kurti', 'rayon-embroidered-kurti', '/images/categories/rayon-embroidered-kurti.jpg', 1, 2),
(4, 'Anarkali Kurti', 'anarkali-kurti', '/images/categories/anarkali-kurti.jpg', 1, 3),
(4, 'Designer Kurtis', 'designer-kurtis', '/images/categories/designer-kurtis.jpg', 1, 4),
(4, 'Jaipuri Kurtis', 'jaipuri-kurtis', '/images/categories/jaipuri-kurtis.jpg', 1, 5),
(5, 'Party Wear Ethnic Gown', 'ethnic-gown', '/images/products/af-gown-1.jpg', 1, 1),
(6, 'Banarasi & Silk Dupatta', 'silk-dupatta', '/images/collections/festive-collection.webp', 1, 1),
(7, 'Designer & Readymade Blouse', 'designer-blouse', '/images/categories/dyed-fancy-matching-saree.jpg', 1, 1),
(8, 'Saree Shapewear Petticoat', 'saree-shapewear-petticoat', '/images/categories/cotton-sarees.jpg', 1, 1),
(9, 'Kids Lehenga Choli', 'kids-lehenga-choli', '/images/kids/kids-lehenga-choli.jpg', 1, 1),
(9, 'Kids Kurta Sets', 'kids-kurta-sets', '/images/kids/kids-kurta-sets.jpg', 1, 2),
(9, 'Kids Dress', 'kids-dress', '/images/kids/kids-dress.jpg', 1, 3),
(9, 'Kids Tops', 'kids-tops', '/images/kids/kids-tops.jpg', 1, 4),
(9, 'Girls T-shirts', 'girls-tshirts', '/images/kids/girls-tshirts.jpg', 1, 5),
(10, 'Palazzo & Comfort Leggings', 'palazzo-pants', '/images/categories/printed-cotton-kurti.jpg', 1, 1),
(11, 'Mens Kurta Pajama & Sherwani', 'kurta-pajama', '/images/hero/slide-5-mens-wear.jpg', 1, 1),
(12, 'Pure Cotton Bath Towels', 'cotton-towels', '/images/categories/cotton-dress-material.jpg', 1, 1);

INSERT INTO `products`
(`sku`, `title`, `slug`, `category_slug`, `subcategory_slug`, `fabric`, `color_name`, `occasion`, `unit_price_inr`, `suggested_mrp_inr`, `moq_pieces`, `price_range`, `moq`, `assortment_note`, `short_description`, `image_url`, `badge`, `section_group`, `stock_status`)
VALUES
-- Range of Sarees
('AJM-SAR-101', 'Linen Silk Saree', 'linen-silk-saree', 'saree', 'linen-silk-saree', 'Pure Linen Silk', 'Emerald & Gold', 'Festive & Office', 485, 890, 4, '₹485 / Pc', '1 Set (4 Pcs)', '4-color pastel & jewel catalog with zari border', 'Breathable linen silk weave with zari border, ideal for boutiques & festive retail counters.', '/images/categories/linen-silk-saree.jpg', 'Bestseller', 'saree_range', 'Ready Stock'),
('AJM-SAR-102', 'Net Sarees', 'net-sarees', 'saree', 'net-sarees', 'Butterfly Net & Zari', 'Rose Mauve', 'Wedding & Party', 790, 1450, 4, '₹790 / Pc', '1 Set (4 Pcs)', '4 sequined bridal shades with satin blouse', 'Sequined and embroidered designer net sarees crafted for wedding and party collections.', '/images/categories/net-sarees.jpg', 'Trending', 'saree_range', 'Ready Stock'),
('AJM-SAR-103', 'Cotton Sarees', 'cotton-sarees', 'saree', 'cotton-sarees', 'Combed Pure Cotton', 'Ivory & Rust', 'Daily & Summer', 320, 580, 6, '₹320 / Pc', '1 Set (6 Pcs)', '6 breathable regional prints per bale', 'All-season printed and handloom cotton sarees with crisp finish and color-fast guarantee.', '/images/categories/cotton-sarees.jpg', 'High Margin', 'saree_range', 'Ready Stock'),
('AJM-SAR-104', 'Dyed Fancy Matching Saree', 'dyed-fancy-matching-saree', 'saree', 'dyed-fancy-matching-saree', 'Georgette & Moss', 'Plum & Gold', 'Festive Retail', 395, 690, 6, '₹395 / Pc', '1 Set (6 Pcs)', '6 dyed tones with contrast jacquard blouse', 'Vibrant dyed fancy sarees with matching lace and contrast designer blouse pieces.', '/images/categories/dyed-fancy-matching-saree.jpg', 'New Arrival', 'saree_range', 'Ready Stock'),
('AJM-SAR-105', 'Dyed Matching Saree', 'dyed-matching-saree', 'saree', 'dyed-matching-saree', 'Chiffon & Weightless', 'Rani Magenta', 'Daily Wear', 265, 490, 8, '₹265 / Pc', '1 Set (8 Pcs)', '8 high-turnover shades per wholesale lot', 'Fast-moving daily wear dyed matching saree sets engineered for high-volume retailers.', '/images/categories/dyed-matching-saree.jpg', 'Fast Mover', 'saree_range', 'Ready Stock'),

-- Palmera & Export Designer Sarees (merged from ajmerafashion.in & afsurat.com)
('PAL-ADH-276', 'Adhira-276 Viscose Designer Saree', 'adhira-276-viscose-saree', 'saree', 'viscose-dola-saree', 'Pure Viscose Dola', 'Royal Plum', 'Wedding & Reception', 1046, 1899, 4, '₹1,046 / Pc', '1 Set (4 Pcs)', '4 boutique colorways • ₹4,184 per catalog set', 'Signature Palmera collection viscose saree with rich zari weave and luxury fall.', '/images/products/palmera-adhira-276.png', 'Palmera Edit', 'palmera_edit', 'Export Ready'),
('PAL-APR-302', 'Apricot-302 Pure Linen Saree', 'apricot-302-linen-saree', 'saree', 'linen-silk-saree', 'Handloom Linen', 'Warm Ivory', 'Day Festive', 895, 1599, 4, '₹895 / Pc', '1 Set (4 Pcs)', '4 subtle summer shades • ₹3,580 per set', 'Crisp woven linen saree with artisanal pallu tassels and contrast unstitched blouse.', '/images/products/palmera-apricot-302.jpg', 'Palmera Edit', 'palmera_edit', 'Ready Stock'),
('PAL-ADH-195', 'Adhira-195 Viscose Dola Zari Saree', 'adhira-195-viscose-dola', 'saree', 'viscose-dola-saree', 'Viscose Dola Silk', 'Festive Coral', 'Bridal Trousseau', 1240, 2250, 4, '₹1,240 / Pc', '1 Set (4 Pcs)', '4 rich jewel tones • ₹4,960 per set', 'High-margin boutique saree engineered for wedding trousseaus and diaspora showrooms.', '/images/products/palmera-adhira-195.jpg', 'Export Hit', 'palmera_edit', 'Export Ready'),
('PAL-WOM-2502', 'Womaniya-2502 Bhagalpuri Silk Saree', 'womaniya-2502-bhagalpuri', 'saree', 'bhagalpuri-tussar-saree', 'Bhagalpuri Tussar', 'Ochre & Maroon', 'Heritage & Puja', 680, 1250, 5, '₹680 / Pc', '1 Set (5 Pcs)', '5 traditional prints • ₹3,400 per set', 'Authentic Bhagalpuri textured silk saree celebrating regional craft at factory price.', '/images/products/palmera-womaniya-2502.jpg', 'Heritage', 'palmera_edit', 'Ready Stock'),
('AFL-1001', 'Banarasi Heritage Silk Blend Saree', 'banarasi-heritage-silk-saree', 'saree', 'banarasi-silk-saree', 'Banarasi Silk Blend', 'Olive & Plum Zari', 'Bridal & Festive', 1150, 2100, 4, '₹1,150 / Pc', '1 Set (4 Pcs)', '4 temple-border heritage weaves per set', 'Woven gold-zari temple border saree crafted in Surat for premium retail counters.', '/images/products/af-saree-1.jpg', 'Factory Direct', 'palmera_edit', 'Export Ready'),

-- Range of Suits
('AJM-SUT-201', 'Pashmina Ladies Suits', 'pashmina-ladies-suits', 'suit', 'pashmina-ladies-suits', 'Winter Pashmina Wool', 'Kashmiri Maroon', 'Winter Ethnic', 645, 1150, 4, '₹645 / Pc', '1 Set (4 Pcs)', '4 winter jacquard sets with pashmina shawl', 'Warm Kashmiri-inspired woven Pashmina suits with jacquard shawls.', '/images/categories/pashmina-ladies-suits.jpg', 'Winter Hit', 'suit_range', 'Ready Stock'),
('AJM-SUT-202', 'Silk Ladies Suits', 'silk-ladies-suits', 'suit', 'silk-ladies-suits', 'Banarasi & Jam Silk', 'Teal & Gold', 'Wedding & Festive', 820, 1490, 4, '₹820 / Pc', '1 Set (4 Pcs)', '4 festive shades with woven zari dupatta', 'Rich festive silk suits paired with zari woven dupattas for bridal & showroom buyers.', '/images/categories/silk-ladies-suits.jpg', 'Festive', 'suit_range', 'Ready Stock'),
('AJM-SUT-203', 'Chanderi Ladies Suits', 'chanderi-ladies-suits', 'suit', 'chanderi-ladies-suits', 'Chanderi Cotton Silk', 'Dusty Rose', 'Boutique Wear', 710, 1290, 4, '₹710 / Pc', '1 Set (4 Pcs)', '4 embroidered top-bottom-dupatta sets', 'Graceful Chanderi silk-cotton dress sets with delicate thread & gota embroidery.', '/images/categories/chanderi-ladies-suits.jpg', 'Boutique Choice', 'suit_range', 'Ready Stock'),
('AJM-SUT-204', 'Cotton Dress Material', 'cotton-dress-material', 'suit', 'cotton-dress-material', '100% Pure Cotton', 'Assorted Floral', 'Daily Wear', 360, 650, 6, '₹360 / Pc', '1 Set (6 Pcs)', '6 unstitched 2.5m cut cotton catalogs', 'Unstitched breathable cotton salwar kameez dress material catalogs in vibrant prints.', '/images/categories/cotton-dress-material.jpg', 'Daily Wear', 'suit_range', 'Ready Stock'),
('AJM-SUT-205', 'Embroidered Ladies Suit', 'embroidered-ladies-suit', 'suit', 'embroidered-ladies-suit', 'Georgette & Organza', 'Ivory & Mint', 'Bridal Trousseau', 940, 1690, 4, '₹940 / Pc', '1 Set (4 Pcs)', '4 heavy resham & mirror embroidered sets', 'Heavy zari, mirror & resham embroidered suits ready for wedding trousseaus.', '/images/categories/embroidered-ladies-suit.jpg', 'Premium', 'suit_range', 'Ready Stock'),

-- Range of Kurtis
('AJM-KUR-301', 'Printed Cotton Kurti', 'printed-cotton-kurti', 'kurti', 'printed-cotton-kurti', 'Cambric Cotton 60x60', 'Indigo Print', 'Everyday Retail', 245, 450, 4, '₹245 / Pc', '1 Set (M-XXL)', '4 sizes (M, L, XL, XXL) in single catalog color', 'Everyday comfortable printed cotton kurtis in M to XXL size sets.', '/images/categories/printed-cotton-kurti.jpg', 'Bestseller', 'kurti_range', 'Ready Stock'),
('AJM-KUR-302', 'Rayon Embroidered Kurti', 'rayon-embroidered-kurti', 'kurti', 'rayon-embroidered-kurti', '14kg Heavy Rayon', 'Wine & Mustard', 'Office & Festive', 325, 599, 4, '₹325 / Pc', '1 Set (M-XXL)', '4 sizes with neckline thread & sequin work', 'Soft drape rayon kurtis featuring intricate neckline thread and sequin embroidery.', '/images/categories/rayon-embroidered-kurti.jpg', 'Trending', 'kurti_range', 'Ready Stock'),
('AJM-KUR-303', 'Anarkali Kurti', 'anarkali-kurti', 'kurti', 'anarkali-kurti', 'Georgette & Cotton', 'Emerald Flare', 'Party & Festive', 560, 999, 4, '₹560 / Pc', '1 Set (M-XXL)', '4 sizes flared floor-length Anarkali set', 'Flared floor-length and calf-length Anarkali kurtis for festive & party retail.', '/images/categories/anarkali-kurti.jpg', 'Festive', 'kurti_range', 'Ready Stock'),
('AJM-KUR-304', 'Designer Kurtis', 'designer-kurtis', 'kurti', 'designer-kurtis', 'Muslin & Silk Blend', 'Pastel Peach', 'Boutique Edit', 680, 1250, 4, '₹680 / Pc', '1 Set (M-XXL)', '4 sizes Alia & Nayra cut boutique kurtis', 'Boutique-grade designer kurtis with Alia cut, Nayra cut, and organza detailing.', '/images/categories/designer-kurtis.jpg', 'Boutique', 'kurti_range', 'Ready Stock'),
('AJM-KUR-305', 'Jaipuri Kurtis', 'jaipuri-kurtis', 'kurti', 'jaipuri-kurtis', 'Jaipuri Cotton', 'Sanganeri Red', 'Ethnic Casual', 385, 699, 4, '₹385 / Pc', '1 Set (M-XXL)', '4 sizes kurti-pant-dupatta Jaipuri trio', 'Authentic Sanganeri & block-print Jaipuri kurti sets with matching pant & dupatta.', '/images/categories/jaipuri-kurtis.jpg', 'Ethnic', 'kurti_range', 'Ready Stock'),

-- Latest Arrivals
('AJM-LATE-401', 'Retail Starter Saree Wholesale Lot', 'affordable-saree-wholesale-retail', 'saree', 'ready-to-wear-saree', 'Mixed Silk & Georgette', 'Multi Assorted', 'Retail Launch', 240, 450, 10, '₹240 / Pc', '10 Pcs Bundle', 'Curated 10-piece fast-moving saree bundle', 'Curated fast-selling retail starter bundle engineered for new and established saree shops across India.', '/images/products/saree-retail-businesses.jpg', 'Factory Rate', 'latest_arrivals', 'Ready Stock'),
('AJM-LATE-402', 'Bulk Buyer Saree Mill Lot', 'best-saree-wholesale-bulk-buyers', 'saree', 'banarasi-silk-saree', 'Silk, Cotton & Synthetics', 'Assorted Bulk', 'Wholesale Trade', 295, 599, 20, '₹295 / Pc', '20 Pcs Lot', '20-piece export-packed mill-rate lot', 'Direct mill-rate bulk lots with assured dispatch within 24 hours and global export packaging.', '/images/products/saree-bulk-buyers.jpg', 'Bulk Lot', 'latest_arrivals', 'Export Ready'),
('AJM-LATE-403', 'Reseller & Distributor Trending Sarees', 'best-saree-wholesale-resellers', 'saree', 'jimmy-choo-saree', 'Jimmy Choo & Fancy Net', 'Shimmer Pastel', 'Social Commerce', 580, 1099, 6, '₹580 / Pc', '1 Set (6 Pcs)', '6 high-margin viral catalog designs', 'High-margin trending catalogs designed specifically for WhatsApp/Instagram resellers and distributors.', '/images/products/saree-resellers-distributors.jpg', 'Reseller Top', 'latest_arrivals', 'Ready Stock'),
('AJM-LATE-404', 'Boutique Owners Limited Silk Edit', 'saree-wholesale-boutique-owners', 'saree', 'kanchipuram-silk-saree', 'Handloom & Designer Silk', 'Royal Gold & Crimson', 'Showroom Exclusive', 1290, 2400, 4, '₹1,290 / Pc', '1 Set (4 Pcs)', '4 exclusive boutique silk pieces per box', 'Exclusive limited-edition boutique sarees with rich zari pallus, digital prints, and artisanal handwork.', '/images/products/saree-boutique-owners.jpg', 'Boutique Edit', 'latest_arrivals', 'Export Ready'),

-- Kids Collection (Little Wings)
('AJM-KID-501', 'Kids Lehenga Choli', 'kids-lehenga-choli', 'kids-wear', 'kids-lehenga-choli', 'Art Silk & Net', 'Festive Pink', 'Kids Wedding', 590, 1050, 4, '₹590 / Pc', '1 Set (4 Ages)', 'Ages 2-12 yrs set of 4 pieces', 'Festive embroidered lehenga choli sets for girls aged 2 to 12 years.', '/images/kids/kids-lehenga-choli.jpg', 'Festive', 'kids_collection', 'Ready Stock'),
('AJM-KID-502', 'Kids Kurta Sets', 'kids-kurta-sets', 'kids-wear', 'kids-kurta-sets', 'Cotton Silk & Jacquard', 'Saffron & Cream', 'Kids Ethnic', 440, 799, 5, '₹440 / Pc', '1 Set (5 Ages)', 'Boys ethnic kurta & jacket 5-size pack', 'Boys ethnic kurta pajama and Modi jacket sets for weddings & celebrations.', '/images/kids/kids-kurta-sets.jpg', 'Bestseller', 'kids_collection', 'Ready Stock'),
('AJM-KID-503', 'Kids Party Dress', 'kids-dress', 'kids-wear', 'kids-dress', 'Satin & Organza Net', 'Blush Pink', 'Party Wear', 480, 899, 5, '₹480 / Pc', '1 Set (5 Ages)', '5-size birthday & party frock pack', 'Party-wear frocks and western gowns crafted with skin-friendly cotton lining.', '/images/kids/kids-dress.jpg', 'Party Wear', 'kids_collection', 'Ready Stock'),
('AJM-KID-504', 'Kids Casual Tops', 'kids-tops', 'kids-wear', 'kids-tops', '100% Combed Cotton', 'Assorted Prints', 'Daily Wear', 185, 349, 6, '₹185 / Pc', '1 Set (6 Pcs)', '6 assorted sizes & colors', 'Trendy casual & printed tops for girls with durable stitching and soft finish.', '/images/kids/kids-tops.jpg', 'Daily Wear', 'kids_collection', 'Ready Stock'),
('AJM-KID-505', 'Girls Cotton T-shirts', 'girls-tshirts', 'kids-wear', 'girls-tshirts', 'Bio-Wash Cotton Jersey', 'Multi Colors', 'Everyday Casual', 155, 299, 6, '₹155 / Pc', '1 Set (6 Pcs)', '6-pack bio-wash cotton jersey', 'Breathable graphic and everyday cotton T-shirts for active kids retail counters.', '/images/kids/girls-tshirts.jpg', 'Value Pack', 'kids_collection', 'Ready Stock'),

-- Remaining Categories (Zero Empty Categories!)
('AJM-LEH-601', 'Royal Bridal Zardozi Lehenga', 'wedding-lehenga', 'lehenga', 'wedding-lehenga', 'Micro Velvet & Silk', 'Bridal Crimson', 'Wedding Bridal', 4450, 8900, 2, '₹4,450 / Pc', '1 Set (2 Pcs)', 'Double-dupatta bridal lehenga set', 'Heirloom bridal lehenga featuring hand-inspired zari, stone, and double-dupatta styling.', '/images/products/af-lehenga-1.jpg', 'Bridal', 'catalog', 'Export Ready'),
('AJM-LEH-602', 'Designer Party Wear Lehenga', 'designer-lehenga', 'lehenga', 'designer-lehenga', 'Georgette & Sequin', 'Wine & Rose', 'Sangeet & Party', 1950, 3800, 3, '₹1,950 / Pc', '1 Set (3 Pcs)', '3 pastel & jewel sangeet shades', 'Lightweight flared sangeet & reception lehengas in pastel and jewel tones.', '/images/hero/slide-4-lehenga.jpg', 'Designer', 'catalog', 'Ready Stock'),
('AJM-GWN-651', 'Designer Festive Ethnic Gown', 'ethnic-gown', 'gown', 'ethnic-gown', 'Georgette & Satin', 'Emerald & Gold', 'Reception & Party', 1120, 2150, 4, '₹1,120 / Pc', '1 Set (4 Pcs)', '4-size M-XXL embroidered gown catalog', 'Floor-length flared ethnic gown crafted for modern party and reception retail.', '/images/products/af-gown-1.jpg', 'Showstopper', 'catalog', 'Ready Stock'),
('AJM-DUP-701', 'Banarasi & Bandhani Wholesale Dupattas', 'silk-dupatta', 'dupatta', 'silk-dupatta', 'Banarasi Silk & Georgette', 'Assorted Festive', 'Mix & Match', 195, 390, 10, '₹195 / Pc', '10 Pcs Bundle', '10 assorted 2.25m festive dupattas', 'Full-length 2.25m wholesale dupattas with tassels and traditional bandhej/zari weaves.', '/images/collections/festive-collection.webp', 'Wholesale Lot', 'catalog', 'Ready Stock'),
('AJM-BLO-801', 'Readymade Stretchable & Designer Blouses', 'designer-blouse', 'blouse', 'designer-blouse', 'Phantom Silk & Lycra', '10 Festive Shades', 'Saree Pairing', 210, 420, 6, '₹210 / Pc', '1 Set (6 Pcs)', '6 free-size padded stretch blouses', 'Padded designer, brocade, and stretchable blouses in assorted festive shades.', '/images/categories/dyed-fancy-matching-saree.jpg', 'Ready Stock', 'catalog', 'Ready Stock'),
('AJM-PET-901', 'Saree Shapewear & Pure Poplin Petticoats', 'saree-shapewear-petticoat', 'petticoat', 'saree-shapewear-petticoat', 'Lycra & 100% Poplin', 'Assorted Shades', 'Saree Essential', 145, 280, 10, '₹145 / Pc', '10 Pcs Bundle', '10 assorted color-fast saree essentials', 'Mermaid-fit saree shapewear and color-fast cotton poplin petticoats.', '/images/categories/cotton-sarees.jpg', 'Essential', 'catalog', 'Ready Stock'),
('AJM-BOT-1001', 'Women Comfort Leggings & Palazzo Sets', 'palazzo-pants', 'women-bottom-wear', 'palazzo-pants', '4-Way Lycra & Cotton', 'Multi Basics', 'Daily Wear', 175, 340, 6, '₹175 / Pc', '1 Set (6 Pcs)', '6 fast-moving bottom wear pieces', 'Stretchable ankle leggings, chikankari palazzos, and formal trousers.', '/images/categories/printed-cotton-kurti.jpg', 'Fast Mover', 'catalog', 'Ready Stock'),
('AJM-MEN-1101', 'Mens Ethnic Kurta Pajama & Sherwani Lot', 'kurta-pajama', 'mens-wear', 'kurta-pajama', 'Jacquard Silk & Cotton', 'Ivory & Navy', 'Wedding & Festive', 890, 1790, 4, '₹890 / Pc', '1 Set (4 Sizes)', 'Sizes 38-44 festive kurta-jacket set', 'Complete men\'s wedding sherwanis, Nehru jackets, and everyday cotton kurtas.', '/images/hero/slide-5-mens-wear.jpg', 'Menswear', 'catalog', 'Ready Stock'),
('AJM-TWL-1201', 'Super-Soft Cotton Bath Towels & Bedsheets', 'cotton-towels', 'towel', 'cotton-towels', '450 GSM Combed Cotton', 'Hotel White & Pastel', 'Home Textiles', 165, 320, 12, '₹165 / Pc', '12 Pcs Bale', '12-piece hotel & retail cotton bale', 'Hotel-grade and retail-packed 100% cotton bath towels & bedsheets direct from mill.', '/images/categories/cotton-dress-material.jpg', 'Mill Rate', 'catalog', 'Ready Stock');

INSERT INTO `leadership` (`name`, `role`, `bio`, `photo_url`, `display_order`) VALUES
('Mr. Ajay Ajmera', 'Founder & Chief Executive Officer', 'Known widely as "The Textile Man of India," Ajay Ajmera founded Ajmera Fashion Limited to give independent retailers, women entrepreneurs, and global boutiques direct factory access from Surat.', '/images/leadership/ajay-ajmera.jpg', 1),
('Mr. Vijay Ajmera', 'Co-Founder & Chief Financial Officer', 'Leads financial strategy, transparent GST & export trade governance, and sustainable franchise capital planning across 250+ retail locations.', '/images/leadership/vijay-ajmera.png', 2),
('Mr. Mohit Ajmera', 'Managing Director', 'Drives manufacturing scale (10 Lacs+ pcs/month), digital B2B supply chain modernization, and global export partnerships across 30+ countries.', '/images/leadership/mohit-ajmera.png', 3),
('Mr. Tarun Kumar Sharma', 'Vice President', 'Oversees pan-India wholesale distribution, retail franchise onboarding, and multi-state merchandising teams.', '/images/leadership/tarun-sharma.png', 4);

INSERT INTO `investor_documents` (`title`, `doc_type`, `fiscal_year`, `summary`, `published_date`) VALUES
('Ajmera Fashion Limited — Corporate Profile & Manufacturing Capacity Report', 'Annual Reports', 'FY 2025-26', 'Overview of CIN U17299GJ2022PLC129445, Surat manufacturing operations, 250+ FOFO franchise network, and 30+ country export footprint.', '2026-04-15'),
('Wholesale & Franchise Unit Economics Summary (FOFO Models A–D)', 'Financial Results', 'FY 2025-26', 'Capital expenditure, gross retail margin benchmarks (38–42%), inventory turns, and ~15-month payback profile across Models A, B, C, and D.', '2026-06-01'),
('Board Composition, Audit Committee & Related Party Governance Charter', 'Corporate Governance', 'FY 2025-26', 'Governance structure led by CEO Ajay Ajmera, CFO Vijay Ajmera, and MD Mohit Ajmera with standardized statutory compliance.', '2026-05-10'),
('IEC Export Readiness, GST Compliance & 5-Stage Textile Quality Assurance Policy', 'Trade & Export Compliance', 'FY 2025-26', 'Documentation covering Importer-Exporter Code (IEC), GST wholesale invoicing, and mandatory Shrinkage/Color Bleeding/Finishing checks.', '2026-07-20');

INSERT INTO `blogs` (`title`, `slug`, `excerpt`, `content`, `image_url`, `category_label`, `published_date`) VALUES
('Designer Mehndi Ceremony Lehengas Wholesale in India', 'designer-mehndi-ceremony-lehengas-wholesale-in-india', 'Explore vibrant lime, emerald, and mirror-work Mehndi lehenga wholesale trends directly from Surat textile manufacturers.', 'Mehndi ceremonies demand lightweight, breathable silhouettes bursting with cheerful greens, mustard yellows, and intricate mirror or gota patti accents. At Ajmera Fashion Limited, Surat, retailers and boutique owners can source curated Mehndi lehenga catalogs at direct factory prices with low MOQ sets and worldwide dispatch.', '/images/blogs/mehndi-lehengas.png', 'Bridal & Wedding', '2026-10-12'),
('Best Surat Kurti Manufacturer – Ajmera Fashion Limited', 'best-surat-kurti-manufacturer', 'How 100,000+ retailers scale their women\'s ethnic wear business with direct-from-factory Surat kurti catalogs.', 'From everyday 60x60 cambric cotton kurtis to festive Nayra Cut, Alia Cut, and rayon embroidered ensembles, Ajmera Fashion Limited manufactures over 10 lakh garments monthly under strict 5-stage quality control. Partner directly with Surat\'s trusted textile house to boost retail margins by 35-50%.', '/images/blogs/surat-kurti-manufacturer.png', 'Manufacturing', '2026-10-28'),
('Chikankari Kurti Wholesale Market in Lucknow', 'chikankari-kurti-wholesale-market-in-lucknow', 'A complete buyer\'s guide to sourcing authentic Lucknowi Chikankari kurtis alongside Surat\'s fastest-moving wholesale catalogs.', 'Chikankari embroidery blends timeless Awadhi heritage with modern pastel georgette and cotton mulmul silhouettes. Discover how multi-brand showrooms combine Lucknowi Chikankari collections with Ajmera Fashion\'s ready-stock wholesale kurtis for year-round customer demand.', '/images/blogs/chikankari-kurti-lucknow.png', 'Wholesale Guide', '2026-11-09'),
('Best Gharara Suits Wholesale Suppliers in India – Ajmera Fashion Limited', 'best-gharara-suits-wholesale-suppliers-in-india', 'Stock festive-ready embroidered Gharara and Sharara suit sets at factory prices for wedding and Eid seasons.', 'Flared Gharara and Sharara suits remain top sellers across Indian and international ethnic boutiques. Ajmera Fashion Limited offers multi-piece embroidered georgette, silk, and organza Gharara catalogs crafted with strict color-bleeding and finishing checks.', '/images/blogs/gharara-suits-wholesale.png', 'Festive Trends', '2026-11-24');

INSERT INTO `testimonials` (`customer_name`, `location`, `rating`, `quote`, `photo_url`, `display_order`) VALUES
('Jothi', 'Virudhanagar, Tamil Nadu', 5, 'I purchased cotton sarees and silk varieties in bulk for my boutique in Virudhanagar. The fabric quality, packaging, and factory pricing gave me great margins and repeat customers.', '/images/testimonials/testimonial41.jpg', 1),
('Sunil Kadve', 'Madhya Pradesh', 5, 'Ajmera Fashion\'s video call shopping experience made selecting 40+ saree catalogs effortless from Madhya Pradesh. Every bundle matched what was shown live.', '/images/testimonials/testimonial57.jpg', 2),
('Datta Somvanshi', 'Ambikapur, Chhattisgarh', 5, 'Starting my ethnic showroom was smooth thanks to Ajay Ajmera sir\'s team guiding us on regional tastes, pricing tiers, and fast-moving stock.', '/images/testimonials/testimonial32.jpg', 3),
('Rahul Kumar', 'Puri, Odisha', 5, 'Consistent quality control and timely transport delivery to Puri. Their Banarasi and festive sarees sell out fastest during wedding season.', '/images/testimonials/testimonial34.jpg', 4),
('Devi Prasad', 'Odisha', 5, 'Zero middleman markup and genuine Surat manufacturer rates. We have been ordering sarees, kurtis, and dress materials for over 3 years.', '/images/testimonials/testimonial45.jpg', 5),
('Kerala Retail Partner', 'Thiruvananthapuram, Kerala', 5, 'Authentic Kasavu, tissue silk, and linen sarees tailored for our Kerala showroom clientele. Dispatch and billing transparency are top notch.', '/images/testimonials/testimonial16.jpg', 6),
('Gayatri Verma', 'Ghaziabad, Uttar Pradesh', 5, 'As a women entrepreneur running a home-based boutique, Ajmera Fashion helped me start with low investment and high-demand designer kurtis and suits.', '/images/testimonials/testimonial00.jpg', 7),
('Ashokbhai Babubhai Rathod', 'Kheda, Gujarat', 5, '32+ years of trust shows in their workmanship. Every shipment passes proper checking and finishing without defective pieces.', '/images/testimonials/testimonial07.jpg', 8),
('Srijukto Subhash Chandra Sinha', 'Kolkata & North-East Partner', 5, 'Exceptional variety in handloom cotton, pure silk, and bridal lehengas. Best wholesale hub in Ring Road, Surat.', '/images/testimonials/testimonial52.jpg', 9),
('Eliyaz', 'Andhra Pradesh', 5, 'Fast WhatsApp & video call support, transparent GST invoicing, and awesome South Indian silk saree range at unbeatable wholesale rates.', '/images/testimonials/testimonial51.jpg', 10);

INSERT INTO `b2b_buyers` (`business_name`, `owner_name`, `phone`, `email`, `gstin`, `buyer_type`, `city`, `country`, `is_verified`) VALUES
('Rameshwar Saree Emporium', 'Rameshwar Agarwal', '+91-9825011223', 'rameshwar@example.com', '24AABCU9603R1ZM', 'Wholesaler', 'Jaipur', 'India', 1),
('Lakshmi Silks & Bridal', 'Meenakshi Sundaram', '+91-9443188990', 'lakshmi.silks@example.com', '33AAACL1234F1Z5', 'Boutique', 'Madurai', 'India', 1);

INSERT INTO `wholesale_orders` (`quote_number`, `buyer_name`, `business_name`, `phone`, `email`, `gstin`, `city`, `country`, `currency`, `payment_mode`, `subtotal_inr`, `discount_inr`, `gst_inr`, `total_inr`, `total_pieces`, `notes`, `status`) VALUES
('RFQ-2026-1001', 'Rameshwar Agarwal', 'Rameshwar Saree Emporium', '+91-9825011223', 'rameshwar@example.com', '24AABCU9603R1ZM', 'Jaipur', 'India', 'INR', 'NEFT / RTGS', 20920, 1255, 983, 20648, 20, 'Wedding season initial lot dispatch via VRL Logistics.', 'proforma_sent');

INSERT INTO `wholesale_order_items` (`order_id`, `product_id`, `sku`, `title`, `sets_qty`, `pieces_qty`, `unit_price_inr`, `line_total_inr`) VALUES
(1, 6, 'PAL-ADH-276', 'Adhira-276 Viscose Designer Saree', 5, 20, 1046, 20920);

INSERT INTO `enquiries` (`enquiry_type`, `full_name`, `phone`, `email`, `city`, `business_name`, `gstin`, `product_interest`, `quantity_estimate`, `message`, `status`) VALUES
('wholesale', 'Rameshwar Textiles', '+91-9825011223', 'rameshwar@example.com', 'Jaipur', 'Rameshwar Saree Emporium', '24AABCU9603R1ZM', 'Banarasi & Linen Silk Sarees', '50+ Sets', 'Looking for latest wedding season saree catalog with GST invoice.', 'contacted'),
('video_call', 'Meenakshi Boutique', '+91-9443188990', 'meenakshi@example.com', 'Madurai', 'Meenakshi Silks', NULL, 'Kanchipuram & Cotton Sarees', '30 Sets', 'Please schedule a WhatsApp video call tomorrow at 3 PM.', 'new');

INSERT INTO `franchise_applications` (`franchise_model`, `applicant_name`, `phone`, `email`, `city`, `state`, `investment_budget`, `shop_area_sqft`, `notes`, `status`) VALUES
('model_b_26l', 'Vikram Patel', '+91-9898012345', 'vikram.patel@example.com', 'Vadodara', 'Gujarat', '₹26 Lakhs (Model B)', '750 sq.ft', 'Main market road showroom available for Ajmera Trends.', 'reviewing');
