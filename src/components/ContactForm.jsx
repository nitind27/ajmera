'use client';

import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

export default function ContactForm() {
  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    email: '',
    city: '',
    business_name: '',
    product_interest: 'General Wholesale Inquiry',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enquiry_type: 'contact', ...form }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not send message');
      setStatus({
        ok: true,
        text: `Thank you! Message #${data.id} saved in MySQL (ajmera_fashion_db.enquiries). Our Surat desk will respond shortly.`,
      });
      setForm({
        full_name: '',
        phone: '',
        email: '',
        city: '',
        business_name: '',
        product_interest: 'General Wholesale Inquiry',
        message: '',
      });
    } catch (err) {
      setStatus({ ok: false, text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="seo-card" style={{ boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ fontSize: '24px', marginBottom: '6px' }}>Send Us a Message</h3>
      <p style={{ marginBottom: '20px' }}>
        Need wholesale price lists, transport details, or a Surat showroom appointment?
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
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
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
          <label>City / Country</label>
          <input
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            placeholder="e.g. Surat, Jaipur, UK"
          />
        </div>
        <div className="form-field">
          <label>Shop / Business Name</label>
          <input
            value={form.business_name}
            onChange={(e) => setForm({ ...form, business_name: e.target.value })}
            placeholder="Your store name"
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
          <label>Inquiry Message *</label>
          <textarea
            required
            rows={4}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            placeholder="Tell us what products or catalogs you are looking for..."
          />
        </div>
        <div className="form-field-full">
          <button type="submit" className="btn btn-primary" disabled={submitting} style={{ width: '100%' }}>
            {submitting ? 'Sending...' : 'Send Message'}
          </button>
        </div>
      </form>
    </div>
  );
}
