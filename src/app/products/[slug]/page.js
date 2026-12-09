import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getProductBySlug } from '@/lib/catalogQueries';
import ProductDetailClient from '@/components/ProductDetailClient';
import ProductCard from '@/components/ProductCard';

export const dynamic = 'force-dynamic';

export default async function ProductDetailPage({ params }) {
  const { slug } = await params;
  const { product, related } = await getProductBySlug(slug);
  if (!product) notFound();

  return (
    <>
      <section className="page-hero" style={{ padding: '26px 0' }}>
        <div className="container">
          <div className="breadcrumb" style={{ marginBottom: 0 }}>
            <Link href="/">Home</Link>
            <span>/</span>
            <Link href="/products">Products</Link>
            <span>/</span>
            <Link href={`/category/${product.category_slug}`}>{product.category_slug}</Link>
            <span>/</span>
            <span>{product.sku}</span>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="pdp-grid">
            <div className="founder-photo-wrap">
              <img
                src={product.image_url}
                alt={product.title}
                style={{ aspectRatio: '3 / 3.8', objectFit: 'cover' }}
              />
            </div>
            <ProductDetailClient product={product} />
          </div>

          {related.length > 0 && (
            <div style={{ marginTop: '64px', paddingTop: '44px', borderTop: '1px solid var(--border)' }}>
              <h2 className="section-title" style={{ fontSize: '26px', marginBottom: '22px' }}>
                Related <span>Wholesale Catalogs</span>
              </h2>
              <div className="cards-grid-4">
                {related.map((item) => (
                  <ProductCard key={item.id} product={item} showCatalog />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
