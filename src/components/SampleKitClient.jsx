'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Package, ShieldCheck, CheckCircle2, Sparkles, ArrowRight } from 'lucide-react';

const KIT_OPTIONS = [
  {
    title: 'Saree & Palmera Silk Swatch Box',
    desc: '8 handpicked Surat fabric swatches (Linen, Viscose Dola, Banarasi Silk, Net, Cotton) + 1 full saree sample piece.',
    categories: ['Saree', 'Palmera Edit'],
  },
  {
    title: 'Kurti, Suits & Dress Material Trial Box',
    desc: '6 fabric cuttings covering Chanderi, Cotton, Rayon Chikankari, Embroidered Work + shade cards.',
    categories: ['Kurti', 'Suit'],
  },
  {
    title: 'Little Wings Kids Wear Fabric Box',
    desc: 'Bio-wash 100% combed cotton, toddler ethnic brocade, and kids party dress fabric cards.',
    categories: ['Kids Wear'],
  },
  {
    title: 'All-Category Master Boutique Kit',
    desc: 'Mixed 12-fabric swatch book + shade cards covering Sarees, Lehengas, Kurtis, Menswear & Home Textiles.',
    categories: ['Saree', 'Lehenga', 'Suit', 'Kurti', 'Kids Wear'],
  },
];

export default function SampleKitClient() {
  const [selectedKit, setSelectedKit] = useState(KIT_OPTIONS[0].title);
  const [selectedCats, setSelectedCats] = useState(['Saree', 'Palmera Edit']);
  const [form, setForm] = useState({
    full_name: '',
    business_name: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    pincode: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(null);
  const [error, setError] = useState('');

  const toggleCat = (cat) => {
    setSelectedCats((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/sample-kit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          kit_type: selectedKit,
          selected_categories: selectedCats,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not place sample kit order.');
        return;
      }
      setConfirmed(data);
    } catch {
      setError('Network error submitting sample box.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="founder-grid" style={{ alignItems: 'start' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className="seo-card">
          <div className="eyebrow" style={{ marginBottom: '8px' }}>
            <Sparkles size={13} /> Zero-Risk Quality Check
          </div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '25px', color: 'var(--royal-deep)', marginBottom: '8px' }}>
            100% Refundable on Your First Wholesale Order
          </h2>
          <p style={{ fontSize: '14px', color: 'var(--ink-muted)' }}>
            Feel our mill-grade fabric weight, zari finishing, and stitch quality in person before
            ordering full sets. Your <strong>₹999</strong> adjusts automatically against your first
            ₹15,000+ wholesale invoice!
          </p>
        </div>

        {KIT_OPTIONS.map((kit) => {
          const active = selectedKit === kit.title;
          return (
            <button
              key={kit.title}
              type="button"
              onClick={() => {
                setSelectedKit(kit.title);
                setSelectedCats(kit.categories);
              }}
              style={{
                textAlign: 'left',
                padding: '18px',
                borderRadius: '14px',
                border: `2px solid ${active ? '#b91c24' : '#e2e8f0'}`,
                background: active ? '#fff1f2' : '#fff',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <strong style={{ fontFamily: 'var(--font-display)', fontSize: '17px', color: '#13294b' }}>
                  {kit.title}
                </strong>
                <span className="adm-pill adm-pill-green">₹999 Refundable</span>
              </div>
              <p style={{ fontSize: '13px', color: '#475569', margin: 0 }}>{kit.desc}</p>
            </button>
          );
        })}
      </div>

      <div className="adm-panel">
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '22px', marginBottom: '12px' }}>
          <Package size={20} color="#b91c24" style={{ verticalAlign: 'middle', marginRight: '8px' }} />
          Order Fabric Swatch &amp; Sample Box (₹999)
        </h3>

        {confirmed ? (
          <div className="alert-success" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <strong style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '16px' }}>
              <CheckCircle2 size={20} /> Sample Box Reserved: {confirmed.request_code}
            </strong>
            <p style={{ fontSize: '14px', margin: 0 }}>
              Kit: <strong>{selectedKit}</strong> • Credit Voucher Active:{' '}
              <strong>{confirmed.credit_code}</strong> (₹999 redeemable on your first wholesale order!).
            </p>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <Link href="/buyer-account" className="btn btn-royal btn-sm">
                View in Buyer Account <ArrowRight size={14} />
              </Link>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setConfirmed(null)}>
                Order Another Box
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="form-grid">
            {error && <div className="form-field-full" style={{ color: '#b91c24', fontWeight: 600 }}>{error}</div>}
            <div className="form-field form-field-full">
              <label>Include Extra Swatch Categories</label>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {['Saree', 'Palmera Edit', 'Lehenga', 'Suit', 'Kurti', 'Kids Wear', 'Mens Wear', 'Towels & Bedsheets'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleCat(cat)}
                    className={`tab-pill ${selectedCats.includes(cat) ? 'active' : ''}`}
                    style={{ padding: '6px 12px', fontSize: '12px' }}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-field"><label>Your Name *</label><input required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} /></div>
            <div className="form-field"><label>Boutique / Store Name</label><input value={form.business_name} onChange={(e) => setForm({ ...form, business_name: e.target.value })} /></div>
            <div className="form-field"><label>Phone / WhatsApp *</label><input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div className="form-field"><label>Email</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div className="form-field form-field-full"><label>Courier Street Address *</label><input required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
            <div className="form-field"><label>City *</label><input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></div>
            <div className="form-field"><label>PIN Code *</label><input required value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} /></div>

            <div className="form-field-full" style={{ fontSize: '12.5px', color: '#047857', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}>
              <ShieldCheck size={16} /> 48-Hr Express Dispatch from Ring Road, Surat • Full ₹999 Refund Credit Included
            </div>

            <div className="form-field-full">
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
                {submitting ? 'Submitting Request...' : 'Request Sample Box (₹999 Refundable)'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
