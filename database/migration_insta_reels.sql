-- ============================================================================
-- AJMERA FASHION LIMITED — SHOPPABLE INSTAGRAM REELS & VERTICAL SHORTS HUB
-- Database: ajmera_fashion_db
-- ============================================================================

CREATE TABLE IF NOT EXISTS insta_reels (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(220) NOT NULL,
  category_tag VARCHAR(80) NOT NULL DEFAULT 'Sarees',
  platform ENUM('instagram','youtube') NOT NULL DEFAULT 'youtube',
  reel_url VARCHAR(255) NOT NULL,
  embed_code VARCHAR(120) NOT NULL UNIQUE,
  poster_image VARCHAR(255) NOT NULL DEFAULT '/images/products/af-saree-1.jpg',
  views_label VARCHAR(40) DEFAULT '48K Views',
  duration VARCHAR(20) DEFAULT '0:45',
  product_slug VARCHAR(220) DEFAULT 'adhira-276-viscose-saree',
  product_title VARCHAR(220) DEFAULT 'Adhira 276 Viscose Wedding Saree',
  price_label VARCHAR(60) DEFAULT '₹395 / Pc',
  is_featured TINYINT(1) DEFAULT 1,
  display_order INT DEFAULT 10,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT IGNORE INTO `site_settings` (`setting_key`, `setting_group`, `setting_value`) VALUES
('ig_handle', 'social', '@ajmerafashion'),
('ig_profile_url', 'social', 'https://www.instagram.com/ajmerafashion/'),
('ig_access_token', 'social', ''),
('yt_channel_id', 'social', 'UCX05ggNIYFyMKonA1JvGqxQ');

INSERT INTO insta_reels (
  title, category_tag, platform, reel_url, embed_code, poster_image, views_label, duration,
  product_slug, product_title, price_label, is_featured, display_order
) VALUES
(
  'Wholesaler ya Retailer — Direct Factory Rate Ek Jagah | Ajmera Fashion Surat',
  'Factory Tour', 'youtube', 'https://www.youtube.com/shorts/1dzoD_bewGg', '1dzoD_bewGg',
  '/images/products/af-saree-1.jpg', '142K Views', '0:52',
  'adhira-276-viscose-saree', 'Adhira 276 Viscose Wedding Saree', '₹395 / Pc', 1, 1
),
(
  'Shaadi & Puja-Path Ki Sabse Demanding Silk & Wedding Sarees',
  'Sarees', 'youtube', 'https://www.youtube.com/watch?v=YVrcFCJQEzE', 'YVrcFCJQEzE',
  '/images/products/palmera-adhira-276.png', '98K Views', '0:58',
  'adhira-276-viscose-saree', 'Palmera Viscose Wedding Saree Collection', '₹495 / Pc', 1, 2
),
(
  'Ladies Suit Business Ideas | Surat Unstitched Suit Wholesale',
  'Suits & Kurtis', 'youtube', 'https://www.youtube.com/watch?v=aHGXWp_MzjI', 'aHGXWp_MzjI',
  '/images/products/af-suit-1.jpg', '86K Views', '0:55',
  'womaniya-2502-embroidered-suit', 'Womaniya 2502 Embroidered Suit Set', '₹545 / Pc', 1, 3
),
(
  'Viral Reel Star at Ajmera Fashion Surat | Festive Ethnic Showcase',
  'Trending Reels', 'youtube', 'https://www.youtube.com/watch?v=1JnGkP62G78', '1JnGkP62G78',
  '/images/products/af-lehenga-1.jpg', '210K Views', '0:49',
  'bridal-velvet-lehenga-set', 'Bridal Velvet Designer Lehenga', '₹1,850 / Set', 1, 4
),
(
  'India Top 5 Saree Wholesale Market | Kapde Ka Business Guide',
  'Franchise & B2B', 'youtube', 'https://www.youtube.com/watch?v=Al99bgG9LAk', 'Al99bgG9LAk',
  '/images/products/af-saree-2.jpg', '118K Views', '0:59',
  'adhira-195-silk-saree', 'Adhira 195 Zari Woven Saree', '₹425 / Pc', 1, 5
),
(
  'Job vs Kapde Ka Business | Direct Factory Margin Shorts',
  'Business Guide', 'youtube', 'https://www.youtube.com/shorts/nULbn_R6aqw', 'nULbn_R6aqw',
  '/images/products/af-kurti-1.jpg', '175K Views', '0:42',
  'apricot-302-rayon-kurti', 'Apricot 302 Foil Print Kurti Set', '₹315 / Pc', 1, 6
),
(
  'Inside Ajmera Fashion Surat — 7-Stage Quality & Dispatch Tour',
  'Factory Tour', 'youtube', 'https://www.youtube.com/watch?v=fjlA50u1zWU', 'fjlA50u1zWU',
  '/images/products/saree-bulk-buyers.jpg', '320K Views', '08:42',
  'adhira-276-viscose-saree', 'Surat Wholesale Bulk Saree Lot', '₹395 / Pc', 1, 7
),
(
  'Bridal Lehenga & Heavy Festive Saree Collection Tour | Ajmera',
  'Bridal Lehenga', 'youtube', 'https://www.youtube.com/watch?v=NJHcbmXWdBU', 'NJHcbmXWdBU',
  '/images/products/af-gown-1.jpg', '164K Views', '09:30',
  'bridal-velvet-lehenga-set', 'Royal Bridal & Party Gown Collection', '₹1,450 / Pc', 1, 8
)
ON DUPLICATE KEY UPDATE title = VALUES(title), poster_image = VALUES(poster_image);
