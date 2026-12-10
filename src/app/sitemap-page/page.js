import Link from 'next/link';
import { safeCachedQuery } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function SitemapPage() {
  const [categories, subcategories] = await Promise.all([
    safeCachedQuery('sitemap:cats', 'SELECT * FROM categories ORDER BY display_order ASC', [], 15000, []),
    safeCachedQuery('sitemap:subcats', 'SELECT * FROM subcategories ORDER BY category_id ASC, display_order ASC', [], 15000, []),
  ]);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>Sitemap</span>
          </div>
          <h1>Ajmera Fashion Complete Site Directory</h1>
          <p>Browse all 11 wholesale textile categories, subcategories, franchise pages, and insights.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="seo-grid">
            {categories.map((cat) => {
              const subs = subcategories.filter((s) => s.category_id === cat.id);
              return (
                <div key={cat.id} className="seo-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <Link href={`/category/${cat.slug}`}>
                      <h3 style={{ margin: 0 }}>{cat.name}</h3>
                    </Link>
                    <span className="eyebrow" style={{ margin: 0 }}>
                      {cat.subcategory_count}+ Varieties
                    </span>
                  </div>
                  <p style={{ marginBottom: '12px' }}>{cat.tagline}</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {subs.map((sub) => (
                      <Link
                        key={sub.id}
                        href={`/category/${cat.slug}?sub=${encodeURIComponent(sub.slug)}`}
                        className="tab-pill"
                        style={{ padding: '6px 12px', fontSize: '12.5px' }}
                      >
                        {sub.name}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
