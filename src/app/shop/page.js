import Link from 'next/link';
import { ShoppingBag, Truck, ShieldCheck, Sparkles, ArrowRight } from 'lucide-react';
import { safeCachedQuery } from '@/lib/db';
import OnlineShopClient from '@/components/OnlineShopClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Ajmera Fashion Online Store | Single-Piece Boutique & Wholesale Shopping',
  description:
    'Shop single-piece Palmera designer sarees, festive suits, Kurtis, bridal lehengas, kids wear & cotton bedsheets direct from Ajmera Fashion Surat.',
};

export default async function OnlineShopPage({ searchParams }) {
  const params = await searchParams;
  const storeCode = String(params?.store || '').trim();

  const [products, categories, branchRows] = await Promise.all([
    safeCachedQuery('home:products', 'SELECT * FROM products ORDER BY id ASC', [], 15000, []),
    safeCachedQuery('home:categories', 'SELECT * FROM categories WHERE is_active = 1 ORDER BY display_order ASC', [], 15000, []),
    storeCode
      ? safeCachedQuery(`branch:${storeCode}`, 'SELECT * FROM erp_branches WHERE branch_code = ? LIMIT 1', [storeCode], 15000, [])
      : Promise.resolve([]),
  ]);
  const storeBranch = branchRows[0] || null;

  return (
    <>
      <section className="shop-hero">
        <div className="container shop-hero-grid">
          <div>
            <div className="hero-kicker" style={{ background: 'rgba(255,255,255,0.12)', color: '#fde68a' }}>
              <Sparkles size={13} />{' '}
              {storeBranch ? `${storeBranch.branch_name} (${storeBranch.city})` : 'Ajmera Fashion Online Store • Surat Direct'}
            </div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 3.8vw, 3rem)', lineHeight: 1.12, fontWeight: 800, marginBottom: '12px' }}>
              {storeBranch ? `Shop Online From ${storeBranch.branch_name}` : 'Shop Single-Piece Luxury & Factory Sets Online'}
            </h1>
            <p style={{ fontSize: '15.5px', color: 'rgba(255,255,255,0.86)', lineHeight: 1.65, maxWidth: '540px', marginBottom: '20px' }}>
              Upgraded directly from <strong>ajmerafashion.in</strong> — browse Palmera Couture linen
              sarees, Kurtis, party lehengas, Little Wings kids wear, and cotton bedsheets with
              live mode switching between <strong>1-Piece Trial</strong> and{' '}
              <strong>Wholesale Mill Sets</strong>.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', fontSize: '13px', color: '#fde68a', fontWeight: 600 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <Truck size={15} /> Free Dispatch above ₹10,000
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <ShieldCheck size={15} /> Instant GST Invoice &amp; Quality Check
              </span>
              <Link href="/products" style={{ color: '#fff', textDecoration: 'underline', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                Need Bulk RFQ Portal? <ArrowRight size={13} />
              </Link>
            </div>
          </div>

          <div className="shop-hero-showcase">
            <div className="shop-hero-card">
              <img src="/images/products/palmera-adhira-276.png" alt="Palmera Adhira Saree" />
              <span>Palmera Sarees</span>
            </div>
            <div className="shop-hero-card">
              <img src="/images/products/palmera-apricot-302.jpg" alt="Apricot Linen Saree" />
              <span>Apricot Linen</span>
            </div>
            <div className="shop-hero-card">
              <img src="/images/kids/kids-lehenga-choli.jpg" alt="Little Wings Festive" />
              <span>Festive &amp; Kids</span>
            </div>
          </div>
        </div>
      </section>

      <OnlineShopClient products={products} categories={categories} />
    </>
  );
}
