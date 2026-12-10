import Link from 'next/link';
import { safeCachedQuery } from '@/lib/db';
import ProductsExplorer from '@/components/ProductsExplorer';

export const dynamic = 'force-dynamic';

export default async function ProductsPage() {
  const [products, categories] = await Promise.all([
    safeCachedQuery('home:products', 'SELECT * FROM products ORDER BY id ASC', [], 15000, []),
    safeCachedQuery('home:categories', 'SELECT * FROM categories WHERE is_active = 1 ORDER BY display_order ASC', [], 15000, []),
  ]);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>B2B Wholesale Catalog</span>
          </div>
          <h1>Unified B2B Wholesale Catalog</h1>
          <p>
            Browse all 12 populated categories with live factory prices, set MOQs, volume tier
            discounts (6%–12% off), and 1-click Proforma RFQ Cart ordering.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <ProductsExplorer products={products} categories={categories} />
        </div>
      </section>
    </>
  );
}
