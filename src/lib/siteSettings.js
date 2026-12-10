import { invalidateDbCache, query, safeCachedQuery } from './db';

export const DEFAULT_SITE_SETTINGS = {
  announcement_text:
    'Surat’s #1 Factory-Direct Textile Hub • 32+ Years Legacy • 250+ Ajmera Trends Stores • 30+ Export Countries • GST Invoicing & 24-Hr Dispatch',
  brand_phone_display: '+91-884-942-9440',
  brand_whatsapp: '918849429440',
  brand_video_whatsapp: '919016230468',
  brand_email: 'trade@afsurat.com',
  brand_address:
    'G-1, Ground Floor & Tower B (701-706), Surana 101, Sahara Darwaja, Ring Road, Surat, Gujarat - 395002',
  hero_banner_note: 'Factory-Direct Luxury Sarees, Bridal Lehengas & Turnkey Franchises',
  lw_headline: 'Own a Profitable Little Wings Kidswear Store',
  lw_subheadline:
    'Capture India’s booming 0–15 years apparel segment with direct Surat factory margins, turnkey boutique interiors, newborn-to-teen assortments, and fast 12–24 month payback.',
  lw_investment_label: '₹20L – ₹30 Lakhs',
  lw_margin_label: '35% – 42% Profit',
  lw_area_label: '800 – 2,000 Sq.Ft',
  lw_payback_label: '12 – 24 Months',
  lw_phone: '+91-96620-64475',
  lw_email: 'info@littlewings.co',
  founder_role: 'Founder & CEO — Ajmera Fashion Limited | Ajmera Trends | Little Wings',
  founder_quote: 'A leader is one who knows the way, goes the way and shows the way.',
  founder_hindi_quote: 'गिर जाना बुरी बात नहीं है, पर गिर कर गिरे रह जाना बुरी बात है.',
  founder_phone: '+91-6358863689',
  founder_email: 'info@ajayajmera.com',
};

const KEY_GROUPS = {
  announcement_text: 'general',
  brand_phone_display: 'general',
  brand_whatsapp: 'general',
  brand_video_whatsapp: 'general',
  brand_email: 'general',
  brand_address: 'general',
  hero_banner_note: 'hero',
  lw_headline: 'little_wings',
  lw_subheadline: 'little_wings',
  lw_investment_label: 'little_wings',
  lw_margin_label: 'little_wings',
  lw_area_label: 'little_wings',
  lw_payback_label: 'little_wings',
  lw_phone: 'little_wings',
  lw_email: 'little_wings',
  founder_role: 'founder',
  founder_quote: 'founder',
  founder_hindi_quote: 'founder',
  founder_phone: 'founder',
  founder_email: 'founder',
};

let tableReady = false;

export async function ensureSiteSettingsTable() {
  if (tableReady) return;
  try {
    await query(`
      CREATE TABLE IF NOT EXISTS site_settings (
        setting_key VARCHAR(100) NOT NULL,
        setting_group VARCHAR(60) NOT NULL DEFAULT 'general',
        setting_value LONGTEXT,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (setting_key),
        KEY idx_settings_group (setting_group)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    tableReady = true;
  } catch (err) {
    console.error('ensureSiteSettingsTable error:', err.message);
  }
}

export async function getSiteSettingsMap() {
  const merged = { ...DEFAULT_SITE_SETTINGS };
  try {
    await ensureSiteSettingsTable();
    const rows = await safeCachedQuery('site_settings:all', 'SELECT setting_key, setting_value FROM site_settings', [], 15000, []);
    for (const row of rows) {
      if (row.setting_key && row.setting_value !== null && row.setting_value !== '') {
        merged[row.setting_key] = row.setting_value;
      }
    }
  } catch (err) {
    console.error('getSiteSettingsMap error:', err.message);
  }
  return merged;
}

export async function saveSiteSettings(updates = {}) {
  await ensureSiteSettingsTable();
  const entries = Object.entries(updates).filter(([k]) => Object.hasOwn(DEFAULT_SITE_SETTINGS, k));
  for (const [key, val] of entries) {
    const group = KEY_GROUPS[key] || 'general';
    await query(
      `INSERT INTO site_settings (setting_key, setting_group, setting_value)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE setting_group = VALUES(setting_group), setting_value = VALUES(setting_value)`,
      [key, group, String(val ?? '')]
    );
  }
  invalidateDbCache('site_settings:');
  return getSiteSettingsMap();
}
