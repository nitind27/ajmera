import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, FileText } from 'lucide-react';
import { getCategoryPageData } from '@/lib/catalogQueries';
import ProductCard from '@/components/ProductCard';
import { BRAND } from '@/lib/siteData';

export const dynamic = 'force-dynamic';

export default async function CategoryPage({ params, searchParams }) {
  const { slug } = await params;
  const resolvedSearch = await searchParams;
  const subSlug = resolvedSearch?.sub || '';

  const { category, categories, subcategories, products } = await getCategoryPageData(slug, subSlug);
  if (!category) notFound();

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>{category.name}</span>
          </div>
          <h1>{category.name} Wholesale Collection</h1>
          <p>{category.description}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '20px' }}>
            <a href={BRAND.brochurePdf} target="_blank" rel="noreferrer" className="btn btn-gold btn-sm">
              <FileText size={15} />
              Download Master Catalog PDF
            </a>
            <Link href="/contact-us" className="btn btn-outline btn-sm">
              Visit Surat Showroom
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {/* Subcategory filter pills */}
          {subcategories.length > 0 && (
            <div style={{ marginBottom: '34px' }}>
              <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--crimson)', textTransform: 'uppercase', marginBottom: '12px' }}>
                Filter {category.name} Varieties ({category.subcategory_count}+ Available)
              </div>
              <div className="tabs-bar">
                <Link href={`/category/${category.slug}`} className={`tab-pill ${!subSlug ? 'active' : ''}`}>
                  All {category.name}
                </Link>
                {subcategories.map((sub) => (
                  <Link
                    key={sub.id}
                    href={`/category/${category.slug}?sub=${encodeURIComponent(sub.slug)}`}
                    className={`tab-pill ${subSlug === sub.slug ? 'active' : ''}`}
                  >
                    {sub.name}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Products grid */}
          <div className="cards-grid-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} showCatalog />
            ))}
          </div>

          {/* Other Categories quick jump */}
          <div style={{ marginTop: '60px', paddingTop: '40px', borderTop: '1px solid var(--border)' }}>
            <h2 className="section-title" style={{ fontSize: '26px', marginBottom: '20px' }}>
              Explore Other <span>Wholesale Categories</span>
            </h2>
            <div className="tabs-bar">
              {categories
                .filter((c) => c.slug !== category.slug)
                .map((c) => (
                  <Link key={c.id} href={`/category/${c.slug}`} className="tab-pill">
                    {c.name} <ArrowRight size={13} style={{ display: 'inline', verticalAlign: 'middle' }} />
                  </Link>
                ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
