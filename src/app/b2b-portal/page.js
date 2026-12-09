'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, CheckCircle2, Search } from 'lucide-react';
import { formatMoney } from '@/lib/siteData';

export default function B2bPortalPage() {
  const [reg, setReg] = useState({
    business_name: '',
    owner_name: '',
    phone: '',
    email: '',
    gstin: '',
    buyer_type: 'Retailer',
    city: '',
    country: 'India',
  });
  const [regStatus, setRegStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [lookupTerm, setLookupTerm] = useState('');
  const [orders, setOrders] = useState([]);
  const [searched, setSearched] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setRegStatus(null);
    try {
      const res = await fetch('/api/buyers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reg),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not register B2B buyer');
      setRegStatus({
        ok: true,
        text: `B2B Buyer Account #${data.id} verified and saved in MySQL (ajmera_fashion_db.b2b_buyers)! You can now submit Proforma RFQs with GST invoicing.`,
      });
      setReg({
        business_name: '',
        owner_name: '',
        phone: '',
        email: '',
        gstin: '',
        buyer_type: 'Retailer',
        city: '',
        country: 'India',
      });
    } catch (err) {
      setRegStatus({ ok: false, text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrackOrders = async (e) => {
    e.preventDefault();
    setSearched(true);
    const param = lookupTerm.toUpperCase().startsWith('RFQ-')
      ? `quote=${encodeURIComponent(lookupTerm.trim())}`
      : `phone=${encodeURIComponent(lookupTerm.trim())}`;
    const res = await fetch(`/api/orders?${param}`);
    if (res.ok) {
      const data = await res.json();
      setOrders(data.orders || []);
    }
  };

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>B2B Buyer &amp; GST Portal</span>
          </div>
          <h1>B2B Trade Account &amp; GST Proforma Portal</h1>
          <p>
            Verify your business GSTIN for direct factory slab pricing, B2B credit terms eligibility,
            and live Proforma RFQ order tracking.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="founder-grid" style={{ alignItems: 'start' }}>
            {/* Registration Card */}
            <div className="seo-card" style={{ boxShadow: 'var(--shadow-md)' }}>
              <div className="eyebrow eyebrow-royal">
                <ShieldCheck size={14} /> Instant B2B KYC
              </div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', marginBottom: '8px' }}>
                Register Wholesale Buyer Account
              </h2>
              <p style={{ marginBottom: '18px' }}>
                Supports Indian 15-digit GSTIN verification as well as international export tax IDs.
              </p>

              {regStatus && (
                <div className={regStatus.ok ? 'alert-success' : 'alert-error'} style={{ marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {regStatus.ok && <CheckCircle2 size={18} />}
                    <span>{regStatus.text}</span>
                  </div>
                </div>
              )}

              <form onSubmit={handleRegister} className="form-grid">
                <div className="form-field">
                  <label>Business / Firm Name *</label>
                  <input
                    required
                    value={reg.business_name}
                    onChange={(e) => setReg({ ...reg, business_name: e.target.value })}
                    placeholder="e.g. Mahalaxmi Silk Emporium"
                  />
                </div>
                <div className="form-field">
                  <label>Owner / Buyer Name *</label>
                  <input
                    required
                    value={reg.owner_name}
                    onChange={(e) => setReg({ ...reg, owner_name: e.target.value })}
                    placeholder="Full name"
                  />
                </div>
                <div className="form-field">
                  <label>Phone / WhatsApp *</label>
                  <input
                    required
                    value={reg.phone}
                    onChange={(e) => setReg({ ...reg, phone: e.target.value })}
                    placeholder="+91 98XXXXXXXX"
                  />
                </div>
                <div className="form-field">
                  <label>Buyer Category</label>
                  <select
                    value={reg.buyer_type}
                    onChange={(e) => setReg({ ...reg, buyer_type: e.target.value })}
                  >
                    <option value="Retailer">Retail Showroom</option>
                    <option value="Boutique">Designer Boutique</option>
                    <option value="Wholesaler">Regional Wholesaler</option>
                    <option value="Reseller">Online / WhatsApp Reseller</option>
                    <option value="Exporter">International Importer</option>
                  </select>
                </div>
                <div className="form-field form-field-full">
                  <label>GSTIN (15-Character Format, Optional for Startups)</label>
                  <input
                    value={reg.gstin}
                    onChange={(e) => setReg({ ...reg, gstin: e.target.value.toUpperCase() })}
                    placeholder="e.g. 24AABCU9603R1ZM"
                  />
                </div>
                <div className="form-field">
                  <label>City *</label>
                  <input
                    required
                    value={reg.city}
                    onChange={(e) => setReg({ ...reg, city: e.target.value })}
                    placeholder="City"
                  />
                </div>
                <div className="form-field">
                  <label>Country</label>
                  <input
                    value={reg.country}
                    onChange={(e) => setReg({ ...reg, country: e.target.value })}
                    placeholder="India"
                  />
                </div>
                <div className="form-field form-field-full">
                  <label>Email Address</label>
                  <input
                    type="email"
                    value={reg.email}
                    onChange={(e) => setReg({ ...reg, email: e.target.value })}
                    placeholder="billing@business.com"
                  />
                </div>
                <div className="form-field-full">
                  <button type="submit" className="btn btn-primary" disabled={submitting} style={{ width: '100%' }}>
                    {submitting ? 'Verifying & Saving...' : 'Verify & Register B2B Account'}
                  </button>
                </div>
              </form>
            </div>

            {/* Order / Proforma RFQ Lookup */}
            <div className="seo-card" style={{ boxShadow: 'var(--shadow-md)' }}>
              <div className="eyebrow">Real-Time Order Tracking</div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', marginBottom: '8px' }}>
                Track Proforma Quote / Wholesale Order
              </h2>
              <p style={{ marginBottom: '16px' }}>
                Enter your Quote Number (e.g. <code>RFQ-2026-1001</code>) or registered mobile number
                to inspect order totals and dispatch status from MySQL.
              </p>

              <form onSubmit={handleTrackOrders} style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
                <input
                  value={lookupTerm}
                  onChange={(e) => setLookupTerm(e.target.value)}
                  placeholder="RFQ-2026-1001 or +91-98250..."
                  style={{ flex: 1, border: '1.5px solid var(--border)', borderRadius: '10px', padding: '10px 14px' }}
                />
                <button type="submit" className="btn btn-royal btn-sm">
                  <Search size={15} />
                  Track
                </button>
              </form>

              {searched && orders.length === 0 ? (
                <div className="alert-error">No matching wholesale quotes found for &ldquo;{lookupTerm}&rdquo;.</div>
              ) : null}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {orders.map((ord) => (
                  <div
                    key={ord.id}
                    style={{
                      border: '1px solid var(--border)',
                      borderRadius: '12px',
                      padding: '14px',
                      background: 'var(--surface)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Link href={`/proforma/${ord.quote_number}`} style={{ color: 'var(--royal-deep)', fontWeight: 800, textDecoration: 'underline' }}>
                        {ord.quote_number} (View Proforma PDF)
                      </Link>
                      <span className="eyebrow" style={{ margin: 0, padding: '3px 10px' }}>{ord.status}</span>
                    </div>
                    <div style={{ fontSize: '13.5px', marginTop: '6px' }}>
                      <strong>{ord.business_name || ord.buyer_name}</strong> ({ord.city || ord.country})
                    </div>
                    <div style={{ fontSize: '13px', color: 'var(--ink-muted)', marginTop: '4px' }}>
                      {ord.total_pieces} Pcs • Payment: {ord.payment_mode} • Total:{' '}
                      <strong style={{ color: 'var(--crimson)' }}>{formatMoney(ord.total_inr, 'INR')}</strong>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
