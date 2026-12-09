import Link from 'next/link';
import { Search } from 'lucide-react';
import { searchCatalog } from '@/lib/catalogQueries';
import ProductCard from '@/components/ProductCard';

export const dynamic = 'force-dynamic';

export default async function SearchPage({ searchParams }) {
  const resolved = await searchParams;
  const q = resolved?.q || '';
  const { categories, products } = await searchCatalog(q);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>Search Catalog</span>
          </div>
          <h1>{q ? `Search Results for "${q}"` : 'Browse Wholesale Catalog'}</h1>
          <p>
            Search across Ajmera Fashion Limited’s MySQL-powered saree, lehenga, kurti, suit, and kids
            wear wholesale collections.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <form action="/search" method="GET" style={{ maxWidth: '580px', marginBottom: '36px' }}>
            <div className="search-box">
              <input
                type="search"
                name="q"
                defaultValue={q}
                placeholder="Search by product, fabric (Silk, Cotton, Rayon), or category..."
              />
              <button type="submit" className="search-submit-btn">
                <Search size={15} />
                Search
              </button>
            </div>
          </form>

          {categories.length > 0 && (
            <div style={{ marginBottom: '34px' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', marginBottom: '12px' }}>
                Matching Categories ({categories.length})
              </h3>
              <div className="tabs-bar">
                {categories.map((cat) => (
                  <Link key={cat.id} href={`/category/${cat.slug}`} className="tab-pill">
                    {cat.name} ({cat.subcategory_count}+)
                  </Link>
                ))}
              </div>
            </div>
          )}

          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '22px', marginBottom: '18px' }}>
            Wholesale Catalog Items ({products.length})
          </h3>

          {products.length === 0 ? (
            <div className="seo-card" style={{ textAlign: 'center', padding: '44px' }}>
              <h3>No matching catalog items found for &ldquo;{q}&rdquo;</h3>
              <p style={{ margin: '10px 0 18px' }}>
                Try searching for Saree, Silk, Cotton, Kurti, Lehenga, or Kids Wear.
              </p>
              <Link href="/search" className="btn btn-primary btn-sm">
                Reset Search
              </Link>
            </div>
          ) : (
            <div className="cards-grid-4">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} showCatalog />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
