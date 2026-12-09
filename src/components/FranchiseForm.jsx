'use client';

import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

export default function FranchiseForm({ defaultModel = 'model_b_26l' }) {
  const [form, setForm] = useState({
    franchise_model: defaultModel,
    applicant_name: '',
    phone: '',
    email: '',
    city: '',
    state: '',
    investment_budget: '₹26 Lakhs (Model B)',
    shop_area_sqft: '600 - 800 sq.ft',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);
    try {
      const res = await fetch('/api/franchise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Submission failed');
      setStatus({
        ok: true,
        message: `Application #${data.id} submitted successfully and saved in MySQL (ajmera_fashion_db.franchise_applications).`,
      });
      setForm((prev) => ({
        ...prev,
        applicant_name: '',
        phone: '',
        email: '',
        city: '',
        state: '',
        notes: '',
      }));
    } catch (err) {
      setStatus({ ok: false, message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="seo-card" style={{ boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ fontSize: '24px', marginBottom: '6px' }}>Apply for Ajmera Franchise</h3>
      <p style={{ marginBottom: '20px' }}>
        Reserve your territory radius (2 km to 15 km exclusivity). Applications are saved directly into MySQL.
      </p>

      {status && (
        <div className={status.ok ? 'alert-success' : 'alert-error'} style={{ marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {status.ok && <CheckCircle2 size={18} />}
            <span>{status.message}</span>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="form-grid">
        <div className="form-field form-field-full">
          <label>Franchise Model *</label>
          <select
            value={form.franchise_model}
            onChange={(e) => setForm({ ...form, franchise_model: e.target.value })}
          >
            <option value="model_a_12_5l">Model A — Express Boutique (₹12.5 Lakhs / 250–300 sq.ft)</option>
            <option value="model_b_26l">Model B — Ajmera Trends Standard (₹26 Lakhs / 600–800 sq.ft)</option>
            <option value="model_c_58l">Model C — Destination Family Store (₹58 Lakhs / 900–1,200 sq.ft)</option>
            <option value="model_d_1_12cr">Model D — Mega Flagship Emporium (₹1.12 Crore / 4,500+ sq.ft)</option>
            <option value="kids_franchise">Little Wings Kids Wear Franchise (0–14 Years)</option>
          </select>
        </div>
        <div className="form-field">
          <label>Full Name *</label>
          <input
            required
            value={form.applicant_name}
            onChange={(e) => setForm({ ...form, applicant_name: e.target.value })}
            placeholder="Your full name"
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
            placeholder="Target showroom city"
          />
        </div>
        <div className="form-field">
          <label>State</label>
          <input
            value={form.state}
            onChange={(e) => setForm({ ...form, state: e.target.value })}
            placeholder="e.g. Gujarat, Maharashtra"
          />
        </div>
        <div className="form-field">
          <label>Investment Budget</label>
          <select
            value={form.investment_budget}
            onChange={(e) => setForm({ ...form, investment_budget: e.target.value })}
          >
            <option value="₹12.5 Lakhs (Model A)">₹12.5 Lakhs (Model A)</option>
            <option value="₹26 Lakhs (Model B)">₹26 Lakhs (Model B)</option>
            <option value="₹58 Lakhs (Model C)">₹58 Lakhs (Model C)</option>
            <option value="₹1.12 Cr (Model D)">₹1.12 Cr (Model D)</option>
          </select>
        </div>
        <div className="form-field">
          <label>Shop Area (Sq.Ft)</label>
          <input
            value={form.shop_area_sqft}
            onChange={(e) => setForm({ ...form, shop_area_sqft: e.target.value })}
            placeholder="e.g. 800 sq.ft"
          />
        </div>
        <div className="form-field form-field-full">
          <label>Email Address</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com"
          />
        </div>
        <div className="form-field form-field-full">
          <label>Additional Details / Location Notes</label>
          <textarea
            rows={3}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Tell us about your showroom location..."
          />
        </div>
        <div className="form-field-full">
          <button type="submit" className="btn btn-primary" disabled={submitting} style={{ width: '100%' }}>
            {submitting ? 'Submitting Application...' : 'Submit Franchise Application'}
          </button>
        </div>
      </form>
    </div>
  );
}
