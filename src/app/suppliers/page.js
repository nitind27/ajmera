'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Factory } from 'lucide-react';

export default function SuppliersPage() {
  const [form, setForm] = useState({
    company_name: '',
    contact_person: '',
    phone: '',
    email: '',
    gstin: '',
    city: '',
    supply_category: 'Greige & Dyed Fabrics',
    monthly_capacity: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);
    try {
      const res = await fetch('/api/suppliers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Submission failed');
      setStatus({
        ok: true,
        text: `Supplier Registration #${data.id} saved in MySQL (ajmera_fashion_db.supplier_applications). Our procurement team will review it shortly.`,
      });
      setForm({
        company_name: '',
        contact_person: '',
        phone: '',
        email: '',
        gstin: '',
        city: '',
        supply_category: 'Greige & Dyed Fabrics',
        monthly_capacity: '',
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
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>Suppliers &amp; Mills Portal</span>
          </div>
          <h1>Vendor, Mill &amp; Weaver Onboarding</h1>
          <p>
            Partner with Ajmera Fashion Limited’s 10 Lacs+ pcs/month manufacturing supply chain across
            fabrics, zari, embroidery job-work, and packaging.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="founder-grid" style={{ alignItems: 'start' }}>
            <div className="seo-card">
              <div className="eyebrow eyebrow-royal">
                <Factory size={14} /> Supply Chain Partnership
              </div>
              <h2 className="section-title" style={{ fontSize: '28px', marginBottom: '12px' }}>
                Supply Directly to <span>Surat’s Leading Textile House</span>
              </h2>
              <p style={{ marginBottom: '16px' }}>
                We collaborate with reliable weaving mills, dyeing houses, handloom clusters, and
                ancillary packaging vendors on transparent GST terms and scheduled procurement cycles.
              </p>
              <ul className="seo-bullets">
                <li><strong>Raw &amp; Greige Fabrics:</strong> Viscose Dola, Linen, Cotton, Georgette, Chiffon, Silk.</li>
                <li><strong>Job Work &amp; Value Addition:</strong> Zari weaving, digital printing, multi-head embroidery.</li>
                <li><strong>Packaging &amp; Logistics:</strong> Custom catalog boxes, polybags, pan-India freight fleets.</li>
              </ul>
            </div>

            <div className="seo-card" style={{ boxShadow: 'var(--shadow-md)' }}>
              <h3 style={{ fontSize: '22px', marginBottom: '12px' }}>Supplier Onboarding Application</h3>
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
                  <label>Company / Mill Name *</label>
                  <input
                    required
                    value={form.company_name}
                    onChange={(e) => setForm({ ...form, company_name: e.target.value })}
                    placeholder="e.g. Shree Balaji Weaving Mills"
                  />
                </div>
                <div className="form-field">
                  <label>Contact Person *</label>
                  <input
                    required
                    value={form.contact_person}
                    onChange={(e) => setForm({ ...form, contact_person: e.target.value })}
                    placeholder="Full name"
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
                  <label>City *</label>
                  <input
                    required
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    placeholder="e.g. Surat, Bhiwandi, Erode"
                  />
                </div>
                <div className="form-field">
                  <label>Supply Category *</label>
                  <select
                    value={form.supply_category}
                    onChange={(e) => setForm({ ...form, supply_category: e.target.value })}
                  >
                    <option value="Greige & Dyed Fabrics">Greige &amp; Dyed Fabrics</option>
                    <option value="Embroidery & Zari Job Work">Embroidery &amp; Zari Job Work</option>
                    <option value="Ready Garments / Kurtis">Ready Garments / Kurtis</option>
                    <option value="Packaging & Logistics">Packaging &amp; Logistics</option>
                  </select>
                </div>
                <div className="form-field">
                  <label>Monthly Capacity</label>
                  <input
                    value={form.monthly_capacity}
                    onChange={(e) => setForm({ ...form, monthly_capacity: e.target.value })}
                    placeholder="e.g. 50,000 meters / month"
                  />
                </div>
                <div className="form-field form-field-full">
                  <label>GSTIN</label>
                  <input
                    value={form.gstin}
                    onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })}
                    placeholder="15-character GSTIN"
                  />
                </div>
                <div className="form-field form-field-full">
                  <label>Notes / Product Specifications</label>
                  <textarea
                    rows={3}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="Share fabric counts, GSM, or minimum lead times..."
                  />
                </div>
                <div className="form-field-full">
                  <button type="submit" className="btn btn-primary" disabled={submitting} style={{ width: '100%' }}>
                    {submitting ? 'Submitting...' : 'Submit Supplier Application'}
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
