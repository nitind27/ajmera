import { query } from './db';

export async function getHomepageData() {
  try {
    const [categories, products, blogs, testimonials, leadership, reels, dispatchRows] = await Promise.all([
      query('SELECT * FROM categories WHERE is_active = 1 ORDER BY display_order ASC'),
      query('SELECT * FROM products ORDER BY id ASC'),
      query('SELECT * FROM blogs ORDER BY published_date DESC LIMIT 4'),
      query('SELECT * FROM testimonials ORDER BY display_order ASC'),
      query('SELECT * FROM leadership ORDER BY display_order ASC'),
      query('SELECT * FROM insta_reels ORDER BY is_featured DESC, display_order ASC, id DESC'),
      query("SELECT DISTINCT COALESCE(NULLIF(city, ''), 'Surat') AS dest FROM wholesale_orders UNION SELECT DISTINCT COALESCE(NULLIF(port_of_discharge, ''), 'Global') AS dest FROM exp_shipments LIMIT 8"),
    ]);

    return {
      categories,
      sareeRange: products.filter((p) => p.section_group === 'saree_range'),
      palmeraEdit: products.filter((p) => p.section_group === 'palmera_edit'),
      suitRange: products.filter((p) => p.section_group === 'suit_range'),
      kurtiRange: products.filter((p) => p.section_group === 'kurti_range'),
      latestArrivals: products.filter((p) => p.section_group === 'latest_arrivals'),
      kidsCollection: products.filter((p) => p.section_group === 'kids_collection'),
      allProducts: products,
      blogs,
      testimonials,
      leadership,
      reels,
      dispatchCities: dispatchRows.map((d) => d.dest).filter(Boolean),
      dbConnected: true,
    };
  } catch (err) {
    console.error('MySQL getHomepageData error:', err.message);
    return {
      categories: [],
      sareeRange: [],
      palmeraEdit: [],
      suitRange: [],
      kurtiRange: [],
      latestArrivals: [],
      kidsCollection: [],
      allProducts: [],
      blogs: [],
      testimonials: [],
      leadership: [],
      reels: [],
      dispatchCities: [],
      dbConnected: false,
    };
  }
}

export async function getReelsPageData() {
  const [reels, products] = await Promise.all([
    query('SELECT * FROM insta_reels ORDER BY is_featured DESC, display_order ASC, id DESC'),
    query('SELECT id, sku, title, slug, unit_price_inr, moq_pieces, image_url FROM products ORDER BY id ASC LIMIT 30'),
  ]);
  return { reels, products };
}

export async function getCategoryPageData(slug, subSlug = '') {
  const categories = await query('SELECT * FROM categories WHERE is_active = 1 ORDER BY display_order ASC');
  const category = categories.find((c) => c.slug === slug) || null;
  if (!category) return { category: null, categories, subcategories: [], products: [] };

  const subcategories = await query(
    'SELECT * FROM subcategories WHERE category_id = ? ORDER BY display_order ASC',
    [category.id]
  );

  let products;
  if (subSlug) {
    products = await query(
      'SELECT * FROM products WHERE category_slug = ? AND subcategory_slug = ? ORDER BY id ASC',
      [slug, subSlug]
    );
    if (products.length === 0) {
      products = await query('SELECT * FROM products WHERE category_slug = ? ORDER BY id ASC', [slug]);
    }
  } else {
    products = await query('SELECT * FROM products WHERE category_slug = ? ORDER BY id ASC', [slug]);
  }

  return { category, categories, subcategories, products };
}

export async function getProductBySlug(slug) {
  const rows = await query('SELECT * FROM products WHERE slug = ? LIMIT 1', [slug]);
  const product = rows[0] || null;
  if (!product) return { product: null, related: [] };
  const related = await query(
    'SELECT * FROM products WHERE category_slug = ? AND id != ? ORDER BY id ASC LIMIT 4',
    [product.category_slug, product.id]
  );
  return { product, related };
}

export async function searchCatalog(q = '') {
  const term = `%${q.trim()}%`;
  if (!q.trim()) {
    const [categories, products] = await Promise.all([
      query('SELECT * FROM categories WHERE is_active = 1 ORDER BY display_order ASC'),
      query('SELECT * FROM products ORDER BY id ASC'),
    ]);
    return { categories, products };
  }
  const [categories, products] = await Promise.all([
    query(
      'SELECT * FROM categories WHERE is_active = 1 AND (name LIKE ? OR tagline LIKE ? OR description LIKE ?) ORDER BY display_order ASC',
      [term, term, term]
    ),
    query(
      'SELECT * FROM products WHERE title LIKE ? OR sku LIKE ? OR fabric LIKE ? OR color_name LIKE ? OR occasion LIKE ? OR category_slug LIKE ? ORDER BY id ASC',
      [term, term, term, term, term, term]
    ),
  ]);
  return { categories, products };
}
