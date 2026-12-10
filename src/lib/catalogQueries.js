import { safeCachedQuery } from './db';

export async function getHomepageData() {
  try {
    const [categories, products, blogs, testimonials, leadership, reels, dispatchRows] = await Promise.all([
      safeCachedQuery('home:categories', 'SELECT * FROM categories WHERE is_active = 1 ORDER BY display_order ASC', [], 15000, []),
      safeCachedQuery('home:products', 'SELECT * FROM products ORDER BY id ASC', [], 15000, []),
      safeCachedQuery('home:blogs', 'SELECT * FROM blogs ORDER BY published_date DESC LIMIT 4', [], 15000, []),
      safeCachedQuery('home:testimonials', 'SELECT * FROM testimonials ORDER BY display_order ASC', [], 15000, []),
      safeCachedQuery('home:leadership', 'SELECT * FROM leadership ORDER BY display_order ASC', [], 15000, []),
      safeCachedQuery('home:reels', 'SELECT * FROM insta_reels ORDER BY is_featured DESC, display_order ASC, id DESC', [], 15000, []),
      safeCachedQuery(
        'home:dispatch',
        "SELECT DISTINCT COALESCE(NULLIF(city, ''), 'Surat') AS dest FROM wholesale_orders UNION SELECT DISTINCT COALESCE(NULLIF(port_of_discharge, ''), 'Global') AS dest FROM exp_shipments LIMIT 8",
        [],
        15000,
        []
      ),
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
      dbConnected: categories.length > 0 || products.length > 0,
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
    safeCachedQuery('reels:all', 'SELECT * FROM insta_reels ORDER BY is_featured DESC, display_order ASC, id DESC', [], 15000, []),
    safeCachedQuery('reels:products', 'SELECT id, sku, title, slug, unit_price_inr, moq_pieces, image_url FROM products ORDER BY id ASC LIMIT 30', [], 15000, []),
  ]);
  return { reels, products };
}

export async function getCategoryPageData(slug, subSlug = '') {
  const categories = await safeCachedQuery('cat:all', 'SELECT * FROM categories WHERE is_active = 1 ORDER BY display_order ASC', [], 15000, []);
  const category = categories.find((c) => c.slug === slug) || null;
  if (!category) return { category: null, categories, subcategories: [], products: [] };

  const subcategories = await safeCachedQuery(
    `subcat:${category.id}`,
    'SELECT * FROM subcategories WHERE category_id = ? ORDER BY display_order ASC',
    [category.id],
    15000,
    []
  );

  let products;
  if (subSlug) {
    products = await safeCachedQuery(
      `cat:${slug}:${subSlug}`,
      'SELECT * FROM products WHERE category_slug = ? AND subcategory_slug = ? ORDER BY id ASC',
      [slug, subSlug],
      15000,
      []
    );
    if (products.length === 0) {
      products = await safeCachedQuery(
        `cat:${slug}:all`,
        'SELECT * FROM products WHERE category_slug = ? ORDER BY id ASC',
        [slug],
        15000,
        []
      );
    }
  } else {
    products = await safeCachedQuery(
      `cat:${slug}:all`,
      'SELECT * FROM products WHERE category_slug = ? ORDER BY id ASC',
      [slug],
      15000,
      []
    );
  }

  return { category, categories, subcategories, products };
}

export async function getProductBySlug(slug) {
  const rows = await safeCachedQuery(`prod:${slug}`, 'SELECT * FROM products WHERE slug = ? LIMIT 1', [slug], 15000, []);
  const product = rows[0] || null;
  if (!product) return { product: null, related: [] };
  const related = await safeCachedQuery(
    `prod:rel:${product.category_slug}:${product.id}`,
    'SELECT * FROM products WHERE category_slug = ? AND id != ? ORDER BY id ASC LIMIT 4',
    [product.category_slug, product.id],
    15000,
    []
  );
  return { product, related };
}

export async function searchCatalog(q = '') {
  const term = `%${q.trim()}%`;
  if (!q.trim()) {
    const [categories, products] = await Promise.all([
      safeCachedQuery('home:categories', 'SELECT * FROM categories WHERE is_active = 1 ORDER BY display_order ASC', [], 15000, []),
      safeCachedQuery('home:products', 'SELECT * FROM products ORDER BY id ASC', [], 15000, []),
    ]);
    return { categories, products };
  }
  const [categories, products] = await Promise.all([
    safeCachedQuery(
      `search:cat:${q.trim().toLowerCase()}`,
      'SELECT * FROM categories WHERE is_active = 1 AND (name LIKE ? OR tagline LIKE ? OR description LIKE ?) ORDER BY display_order ASC',
      [term, term, term],
      10000,
      []
    ),
    safeCachedQuery(
      `search:prod:${q.trim().toLowerCase()}`,
      'SELECT * FROM products WHERE title LIKE ? OR sku LIKE ? OR fabric LIKE ? OR color_name LIKE ? OR occasion LIKE ? OR category_slug LIKE ? ORDER BY id ASC',
      [term, term, term, term, term, term],
      10000,
      []
    ),
  ]);
  return { categories, products };
}
