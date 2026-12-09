'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Calculator,
  Sparkles,
  ShoppingBag,
  ArrowRight,
  MessageCircle,
} from 'lucide-react';
import { AGE_COLLECTIONS, LITTLE_WINGS_BRAND } from '@/lib/littleWingsData';
import { formatMoney } from '@/lib/siteData';
import StoreBlueprintCard from './StoreBlueprintCard';

export default function LittleWingsClient({ kidsProducts = [] }) {
  const [activeAge, setActiveAge] = useState('juniors');
  const [storeSqft, setStoreSqft] = useState(1200);
  const [monthlySales, setMonthlySales] = useState(750000);

  const [form, setForm] = useState({
    applicant_name: '',
    phone: '',
    email: '',
    city: '',
    state: '',
    investment_budget: '₹20 – ₹25 Lakhs (Standard Store)',
    shop_area_sqft: '1,200 sq.ft',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  const currentAge = AGE_COLLECTIONS.find((a) => a.key === activeAge) || AGE_COLLECTIONS[2];

  const estInvestment = storeSqft <= 1000 ? 2000000 : storeSqft <= 1500 ? 2500000 : 3000000;
  const grossMarginPct = 38;
  const grossProfit = Math.round((monthlySales * grossMarginPct) / 100);
  const estOpex = Math.round(storeSqft * 85);
  const monthlyNet = Math.max(45000, grossProfit - estOpex);
  const annualRoiPct = Math.round(((monthlyNet * 12) / estInvestment) * 100);
  const paybackMonths = Math.max(11, Math.min(24, Math.round(estInvestment / monthlyNet)));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);
    try {
      const res = await fetch('/api/franchise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          franchise_model: 'kids_franchise',
          ...form,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Submission failed');
      setStatus({
        ok: true,
        text: `Congratulations! Your Little Wings Franchise Application (#${data.id}) is saved in MySQL. Our Kidswear Expansion Manager will contact you shortly.`,
      });
      setForm({
        applicant_name: '',
        phone: '',
        email: '',
        city: '',
        state: '',
        investment_budget: '₹20 – ₹25 Lakhs (Standard Store)',
        shop_area_sqft: '1,200 sq.ft',
        notes: '',
      });
    } catch (err) {
      setStatus({ ok: false, text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Interactive Age-Group Collection Explorer */}
      <section id="collections" className="section" style={{ background: '#fff' }}>
        <div className="container">
          <div className="section-header">
            <div>
              <div className="eyebrow" style={{ background: '#ecfdf5', color: '#0f766e' }}>0 to 15 Years Complete Merchandise</div>
              <h2 className="section-title" style={{ color: '#0b162c' }}>
                Shop-Ready Collections by <span>Age Group</span>
              </h2>
            </div>

            <div className="tabs-bar" role="tablist" aria-label="Kids age groups">
              {AGE_COLLECTIONS.map((age) => (
                <button
                  key={age.key}
                  type="button"
                  role="tab"
                  aria-selected={activeAge === age.key}
                  className={`tab-pill ${activeAge === age.key ? 'active' : ''}`}
                  style={
                    activeAge === age.key
                      ? { background: '#0f766e', borderColor: '#0f766e', color: '#fff' }
                      : { borderColor: '#e7dfd3', color: '#0b162c' }
                  }
                  onClick={() => setActiveAge(age.key)}
                >
                  {age.label}
                </button>
              ))}
            </div>
          </div>

          <div
            className="virtual-showroom-card"
            style={{ background: 'linear-gradient(135deg, #faf8f4, #ffffff)', borderColor: '#e7dfd3' }}
          >
            <div>
              <div className="eyebrow eyebrow-royal">{currentAge.label} Segment</div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '28px', color: '#0b162c', marginBottom: '10px' }}>
                {currentAge.title}
              </h3>
              <p style={{ color: '#475569', marginBottom: '18px' }}>{currentAge.desc}</p>

              <div className="lw-hero-card-grid" style={{ margin: '0 0 18px' }}>
                <div className="lw-mini-stat">
                  <span>Factory Price Range</span>
                  <strong style={{ fontSize: '17px' }}>{currentAge.avgWholesale}</strong>
                </div>
                <div className="lw-mini-stat">
                  <span style={{ color: '#0f766e' }}>Retail Gross Margin</span>
                  <strong style={{ fontSize: '17px', color: '#0f766e' }}>{currentAge.retailMargin} Profit</strong>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px' }}>
                {currentAge.highlights.map((h) => (
                  <div key={h} className="showroom-feat">
                    <CheckCircle2 size={16} color="#0f766e" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>

              <a href="#apply" className="btn btn-primary btn-sm">
                Request {currentAge.label} Catalog &amp; Margin Sheet <ArrowRight size={14} />
              </a>
            </div>

            <div className="lw-age-frame">
              <img
                src={currentAge.image}
                alt={currentAge.title}
                className="lw-age-photo"
              />
              <div className="lw-age-caption">
                <strong>{currentAge.label}</strong> • {currentAge.retailMargin} Avg Margin
              </div>
            </div>
          </div>

          {/* 5 Verified Wholesale Kids Catalog Cards */}
          <div style={{ marginTop: '48px' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', color: '#0b162c', marginBottom: '18px' }}>
              Bestselling Kids Franchise &amp; Wholesale Sets
            </h3>
            <div className="cards-grid-5">
              {kidsProducts.map((item) => {
                const mrp = Number(item.suggested_mrp_inr) || 799;
                const unit = Number(item.unit_price_inr) || 395;
                const margin = Math.round(((mrp - unit) / mrp) * 100);
                return (
                  <article key={item.id} className="product-card" style={{ borderRadius: '18px', borderColor: '#e7dfd3' }}>
                    <Link href={`/products/${item.slug}`} className="product-thumb lw-product-thumb">
                      <img src={item.image_url} alt={item.title} loading="lazy" />
                      {item.badge && <span className="product-badge product-badge-glass product-badge-crimson">{item.badge}</span>}
                    </Link>
                    <div className="product-body">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                        <span className="product-fabric" style={{ marginBottom: 0 }}>{item.fabric}</span>
                        <span className="margin-pill" style={{ padding: '2px 7px', fontSize: '10.5px' }}>~{margin}%</span>
                      </div>
                      <h4 className="product-title">{item.title}</h4>
                      <div className="product-meta">
                        <span className="product-price">{formatMoney(unit, 'INR')} / Pc</span>
                        <span>{item.moq}</span>
                      </div>
                      <a href="#apply" className="btn btn-primary btn-sm" style={{ marginTop: '10px', width: '100%' }}>
                        <ShoppingBag size={13} /> Stock in Store
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Deep Midnight-Navy & Teal Franchise ROI Calculator */}
      <section id="roi" className="section" style={{ background: '#faf8f4' }}>
        <div className="container">
          <div className="lw-roi-panel">
            <div className="founder-grid" style={{ alignItems: 'center' }}>
              <div>
                <div className="hero-kicker" style={{ background: 'rgba(200, 148, 60, 0.2)', borderColor: 'rgba(200, 148, 60, 0.45)', color: '#fef3c7' }}>
                  <Calculator size={14} /> Little Wings Store Profit Simulator
                </div>
                <h2 className="section-title" style={{ color: '#fff', marginBottom: '10px' }}>
                  Why Kidswear Delivers <span style={{ color: '#fde68a' }}>Fastest Repeat ROI</span>
                </h2>
                <p style={{ color: 'rgba(255,255,255,0.84)', fontSize: '14.5px', marginBottom: '20px' }}>
                  Slide your store area and monthly revenue target to preview your gross profit,
                  monthly net profit, annual ROI %, and break-even timeline.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#fde68a', marginBottom: '6px' }}>
                      Showroom Area: {storeSqft} sq.ft (Est. Capex: {formatMoney(estInvestment, 'INR')})
                    </label>
                    <input
                      type="range"
                      min={800}
                      max={2000}
                      step={100}
                      value={storeSqft}
                      onChange={(e) => setStoreSqft(Number(e.target.value))}
                      style={{ width: '100%', accentColor: '#14b8a6' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#fde68a', marginBottom: '6px' }}>
                      Target Monthly Retail Sales: {formatMoney(monthlySales, 'INR')}
                    </label>
                    <input
                      type="range"
                      min={400000}
                      max={1800000}
                      step={50000}
                      value={monthlySales}
                      onChange={(e) => setMonthlySales(Number(e.target.value))}
                      style={{ width: '100%', accentColor: '#c8943c' }}
                    />
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '14px' }}>
                <div className="lw-roi-metric">
                  <div style={{ fontSize: '12px', color: '#fde68a' }}>Monthly Gross Profit (38%)</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '26px', fontWeight: 800, marginTop: '4px' }}>
                    {formatMoney(grossProfit, 'INR')}
                  </div>
                  <div style={{ fontSize: '11.5px', color: 'rgba(255,255,255,0.75)' }}>Direct Surat factory rates</div>
                </div>

                <div className="lw-roi-metric">
                  <div style={{ fontSize: '12px', color: '#86efac' }}>Est. Monthly Net Profit</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '26px', fontWeight: 800, marginTop: '4px', color: '#86efac' }}>
                    +{formatMoney(monthlyNet, 'INR')}
                  </div>
                  <div style={{ fontSize: '11.5px', color: 'rgba(255,255,255,0.75)' }}>After est. rent &amp; staff</div>
                </div>

                <div className="lw-roi-metric">
                  <div style={{ fontSize: '12px', color: '#fde68a' }}>Projected Annual ROI</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '26px', fontWeight: 800, marginTop: '4px' }}>
                    ~{annualRoiPct}% / Yr
                  </div>
                  <div style={{ fontSize: '11.5px', color: 'rgba(255,255,255,0.75)' }}>0% Ongoing Royalty</div>
                </div>

                <div className="lw-roi-metric" style={{ background: 'rgba(200, 148, 60, 0.16)', borderColor: 'rgba(200, 148, 60, 0.45)' }}>
                  <div style={{ fontSize: '12px', color: '#fde68a', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <Sparkles size={13} /> Est. Break-Even
                  </div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '26px', fontWeight: 800, marginTop: '4px', color: '#fde68a' }}>
                    {paybackMonths} Months
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#fff' }}>5-Year Renewable Term</div>
                </div>
              </div>
            </div>
          </div>

          <div style={{ marginTop: '24px' }}>
            <StoreBlueprintCard areaSqft={storeSqft} brandLabel="Little Wings Kidswear Store" />
          </div>
        </div>
      </section>

      {/* Clean Franchise Application Form */}
      <section id="apply" className="section" style={{ background: '#f3efe6', borderTop: '1px solid #e7dfd3' }}>
        <div className="container">
          <div className="founder-grid" style={{ alignItems: 'start' }}>
            <div>
              <div className="eyebrow" style={{ background: '#ecfdf5', color: '#0f766e' }}>30–45 Day Launch Roadmap</div>
              <h2 className="section-title" style={{ color: '#0b162c', marginBottom: '12px' }}>
                Reserve Your City for <span>Little Wings Kidswear</span>
              </h2>
              <p style={{ color: '#475569', marginBottom: '20px' }}>
                Launch a vibrant, high-repeat kidswear destination backed by Ajmera Fashion Limited’s
                32+ years of manufacturing scale.
              </p>

              <div className="lw-pastel-card" style={{ marginBottom: '18px' }}>
                <h4 style={{ color: '#0b162c', marginBottom: '10px' }}>Franchise Summary</h4>
                <ul className="seo-bullets" style={{ marginTop: 0 }}>
                  <li><strong>Investment Range:</strong> ₹20 Lakhs – ₹30 Lakhs (setup + initial stock)</li>
                  <li><strong>Store Area:</strong> 800 – 2,000 sq.ft (Main Market / High Street)</li>
                  <li><strong>Target Payback:</strong> 12 – 24 Months | <strong>Term:</strong> 5 Years</li>
                  <li><strong>Helpline:</strong> {LITTLE_WINGS_BRAND.phone} | {LITTLE_WINGS_BRAND.email}</li>
                </ul>
              </div>

              <a
                href={`https://api.whatsapp.com/send?phone=919662064475&text=${encodeURIComponent(
                  'Hello Little Wings Team, I want the Kidswear Franchise ROI Brochure & city availability details.'
                )}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-royal"
              >
                <MessageCircle size={17} />
                WhatsApp Little Wings Expansion Desk
              </a>
            </div>

            <div className="lw-pastel-card" style={{ boxShadow: '0 20px 50px rgba(30,27,75,0.1)' }}>
              <h3 style={{ fontSize: '23px', color: '#1e1b4b', marginBottom: '6px' }}>Apply for Little Wings Franchise</h3>
              <p style={{ marginBottom: '18px', fontSize: '13.5px', color: '#475569' }}>
                Submit your city &amp; shop details (saved directly into MySQL CRM).
              </p>

              {status && (
                <div className={status.ok ? 'alert-success' : 'alert-error'} style={{ marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {status.ok && <CheckCircle2 size={18} />}
                    <span>{status.text}</span>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="form-grid">
                <div className="form-field">
                  <label>Full Name *</label>
                  <input
                    required
                    value={form.applicant_name}
                    onChange={(e) => setForm({ ...form, applicant_name: e.target.value })}
                    placeholder="Your name"
                  />
                </div>
                <div className="form-field">
                  <label>Phone / WhatsApp *</label>
                  <input
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98XXXXXXXX"
                  />
                </div>
                <div className="form-field">
                  <label>Target City *</label>
                  <input
                    required
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    placeholder="e.g. Surat, Indore, Patna"
                  />
                </div>
                <div className="form-field">
                  <label>State</label>
                  <input
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    placeholder="State"
                  />
                </div>
                <div className="form-field">
                  <label>Investment Budget</label>
                  <select
                    value={form.investment_budget}
                    onChange={(e) => setForm({ ...form, investment_budget: e.target.value })}
                  >
                    <option value="₹20 – ₹25 Lakhs (Standard Store)">₹20 – ₹25 Lakhs (Standard Store)</option>
                    <option value="₹25 – ₹30 Lakhs (Flagship Store)">₹25 – ₹30 Lakhs (Flagship Store)</option>
                  </select>
                </div>
                <div className="form-field">
                  <label>Shop Area (Sq.Ft)</label>
                  <input
                    value={form.shop_area_sqft}
                    onChange={(e) => setForm({ ...form, shop_area_sqft: e.target.value })}
                    placeholder="800 - 2000 sq.ft"
                  />
                </div>
                <div className="form-field form-field-full">
                  <label>Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@domain.com"
                  />
                </div>
                <div className="form-field form-field-full">
                  <label>Location / Retail Experience Notes</label>
                  <textarea
                    rows={3}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="Share property status (owned/rented) and market location..."
                  />
                </div>
                <div className="form-field-full">
                  <button type="submit" className="btn btn-primary" disabled={submitting} style={{ width: '100%' }}>
                    {submitting ? 'Submitting...' : 'Submit Little Wings Franchise Application'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
