'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Sparkles, ShoppingBag, ArrowRight, TrendingUp } from 'lucide-react';
import { useUi } from './UiContext';
import { formatMoney } from '@/lib/siteData';

export default function SmartRecommender({ products = [] }) {
  const { addBundleToQuoteCart, currency } = useUi();
  const [buyerType, setBuyerType] = useState('boutique');
  const [focus, setFocus] = useState('wedding');
  const [budget, setBudget] = useState('growth');

  const recommended = useMemo(() => {
    let pool = [...products];

    if (focus === 'wedding') {
      pool = pool.filter((p) =>
        ['lehenga', 'saree', 'gown'].includes(p.category_slug) &&
        (p.unit_price_inr >= 650 || p.section_group === 'palmera_edit')
      );
    } else if (focus === 'daily') {
      pool = pool.filter((p) => p.unit_price_inr <= 490);
    } else if (focus === 'kids') {
      pool = pool.filter((p) => p.category_slug === 'kids-wear' || p.category_slug === 'mens-wear');
    } else {
      pool = pool.filter((p) => ['kurti', 'suit', 'saree'].includes(p.category_slug));
    }

    if (pool.length < 4) {
      pool = products.slice(0, 4);
    }

    if (budget === 'starter') {
      pool.sort((a, b) => a.unit_price_inr - b.unit_price_inr);
    } else if (budget === 'showroom') {
      pool.sort((a, b) => b.unit_price_inr - a.unit_price_inr);
    }

    return pool.slice(0, 4);
  }, [products, focus, budget, buyerType]);

  const totalBundleCost = recommended.reduce(
    (s, p) => s + (Number(p.unit_price_inr) || 395) * (Number(p.moq_pieces) || 4),
    0
  );
  const totalMrpValue = recommended.reduce(
    (s, p) => s + (Number(p.suggested_mrp_inr) || 695) * (Number(p.moq_pieces) || 4),
    0
  );
  const estProfit = Math.max(0, totalMrpValue - totalBundleCost);

  return (
    <section id="smart-recommender" className="section">
      <div className="container">
        <div className="recommender-shell">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <div className="hero-kicker" style={{ marginBottom: '10px' }}>
                <Sparkles size={14} />
                B2B Growth Engine — Smart Stock Assortment
              </div>
              <h2 className="section-title" style={{ color: '#fff' }}>
                Build Your High-Margin <span style={{ color: 'var(--gold-light)' }}>Starter Lot</span> in 10 Seconds
              </h2>
              <p style={{ color: 'rgba(255,255,255,0.8)', maxWidth: '640px', marginTop: '6px' }}>
                Select your store profile, target occasion, and budget tier. We curate a ready-to-sell
                set bundle directly from live MySQL inventory with projected retail profit.
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '12px', color: 'var(--gold-light)', fontWeight: 700 }}>
                EST. BUNDLE WHOLESALE COST
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: 800 }}>
                {formatMoney(totalBundleCost, currency)}
              </div>
              <div style={{ fontSize: '12.5px', color: '#86efac', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <TrendingUp size={14} /> Est. Retail Profit: +{formatMoney(estProfit, currency)}
              </div>
            </div>
          </div>

          <div className="recommender-controls">
            <div className="form-field">
              <label style={{ color: 'var(--gold-light)' }}>1. Buyer Profile</label>
              <select
                className="recommender-select"
                value={buyerType}
                onChange={(e) => setBuyerType(e.target.value)}
              >
                <option value="boutique">Boutique &amp; Designer Showroom</option>
                <option value="retail">Retail Saree &amp; Ethnic Store</option>
                <option value="reseller">WhatsApp / Instagram Reseller</option>
                <option value="exporter">International Export Buyer</option>
              </select>
            </div>

            <div className="form-field">
              <label style={{ color: 'var(--gold-light)' }}>2. Collection Focus</label>
              <select
                className="recommender-select"
                value={focus}
                onChange={(e) => setFocus(e.target.value)}
              >
                <option value="wedding">Wedding, Bridal &amp; Palmera Silk</option>
                <option value="festive">Festive Suits, Kurtis &amp; Sarees</option>
                <option value="daily">Fast-Moving Daily &amp; Cotton Wear</option>
                <option value="kids">Kids Wear &amp; Family Ethnic</option>
              </select>
            </div>

            <div className="form-field">
              <label style={{ color: 'var(--gold-light)' }}>3. Investment Tier</label>
              <select
                className="recommender-select"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
              >
                <option value="starter">Starter Test Lot (Value Focus)</option>
                <option value="growth">Balanced Retail Mix</option>
                <option value="showroom">Premium Showroom Assortment</option>
              </select>
            </div>
          </div>

          <div className="cards-grid-4" style={{ marginBottom: '22px' }}>
            {recommended.map((item) => (
              <div
                key={item.id}
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.16)',
                  borderRadius: '14px',
                  padding: '12px',
                  display: 'flex',
                  gap: '12px',
                  alignItems: 'center',
                }}
              >
                <img
                  src={item.image_url}
                  alt={item.title}
                  style={{ width: '64px', height: '78px', objectFit: 'cover', borderRadius: '8px', flexShrink: 0 }}
                />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '11px', color: 'var(--gold-light)', fontWeight: 700 }}>{item.sku}</div>
                  <Link href={`/products/${item.slug}`} style={{ fontWeight: 700, fontSize: '13.5px', display: 'block', lineHeight: 1.25 }}>
                    {item.title}
                  </Link>
                  <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.82)', marginTop: '4px' }}>
                    {formatMoney(item.unit_price_inr, currency)}/pc • {item.moq}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.78)' }}>
              Add 1 more set to reach 5+ Sets and automatically unlock the <strong>6% Wholesale Bulk Discount</strong>.
            </span>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <Link href="/products" className="btn btn-outline btn-sm" style={{ background: 'transparent', color: '#fff', borderColor: 'rgba(255,255,255,0.35)' }}>
                Customize Full Catalog <ArrowRight size={14} />
              </Link>
              <button
                type="button"
                onClick={() => addBundleToQuoteCart(recommended)}
                className="btn btn-gold"
              >
                <ShoppingBag size={16} />
                Add All 4 Sets to Quote Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
