import { query } from './db';

export async function fetchGlobalLeadsBootstrap() {
  const [prospects, sessions, fxRates, matchedCatalog] = await Promise.all([
    query('SELECT * FROM exp_lead_prospects ORDER BY ai_match_score DESC, id DESC'),
    query('SELECT * FROM exp_auto_sessions ORDER BY session_date ASC, id DESC LIMIT 60'),
    query('SELECT currency_code, rbi_rate, symbol FROM exp_fx_rates ORDER BY currency_code ASC'),
    query(
      'SELECT id, sku, title, slug, fabric, category_slug, unit_price_inr, moq_pieces, image_url FROM products WHERE is_featured = 1 ORDER BY id ASC LIMIT 12'
    ),
  ]);

  return {
    prospects,
    sessions,
    fxRates,
    matchedCatalog,
  };
}
