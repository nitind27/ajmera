'use client';

import { useEffect, useState } from 'react';
import { Video, Calendar, Clock, Languages, CheckCircle2, MessageCircle } from 'lucide-react';
import { BRAND } from '@/lib/siteData';

const TIME_SLOTS = ['10:30 AM', '12:00 PM', '02:00 PM', '03:30 PM', '05:00 PM', '06:30 PM'];
const LANGUAGES = ['Hindi', 'Gujarati', 'English', 'Marathi', 'Tamil', 'Telugu', 'Bengali', 'Kannada'];

export default function VideoCallBookingClient() {
  const today = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(today);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState('12:00 PM');
  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    city: '',
    language: 'Hindi',
    category_interest: 'Palmera & Wedding Sarees',
  });
  const [submitting, setSubmitting] = useState(false);
  const [bookedCode, setBookedCode] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`/api/video-slots?date=${encodeURIComponent(date)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.bookedSlots) setBookedSlots(d.bookedSlots);
      })
      .catch(() => {});
  }, [date]);

  const handleBook = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/video-slots', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, preferred_date: date, time_slot: selectedSlot }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not confirm slot.');
        return;
      }
      setBookedCode(data.booking_code);
      setBookedSlots((prev) => [...prev, selectedSlot]);
    } catch {
      setError('Network error booking video slot.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="founder-grid" style={{ alignItems: 'start' }}>
      <div className="seo-card">
        <div className="eyebrow" style={{ marginBottom: '8px' }}>
          <Video size={13} /> Virtual Showroom Tour
        </div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '26px', color: 'var(--royal-deep)', marginBottom: '12px' }}>
          Inspect Surat Stock Live on HD Video Call
        </h2>
        <p style={{ color: 'var(--ink-muted)', marginBottom: '18px' }}>
          Don&apos;t need to travel to Surat immediately. Our multilingual textile advisors open actual
          sets live in front of the camera so you check fabric fall, embroidery, and exact pricing.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ padding: '14px', borderRadius: '12px', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
            <strong style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#13294b' }}>
              <Languages size={16} color="#b91c24" /> 8+ Regional Sales Advisors Available
            </strong>
            <div style={{ fontSize: '13px', color: '#475569', marginTop: '4px' }}>
              Hindi, Gujarati, English, Marathi, Tamil, Telugu, Bengali &amp; Kannada.
            </div>
          </div>
          <div style={{ padding: '14px', borderRadius: '12px', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
            <strong style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#13294b' }}>
              <Calendar size={16} color="#b91c24" /> Instant Booking ID &amp; WhatsApp Link
            </strong>
            <div style={{ fontSize: '13px', color: '#475569', marginTop: '4px' }}>
              Dedicated Video Call Desk: {BRAND.videoCallWhatsapp}
            </div>
          </div>
        </div>
      </div>

      <div className="adm-panel">
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '22px', marginBottom: '14px' }}>
          Select Date, Slot &amp; Advisor Language
        </h3>

        {bookedCode ? (
          <div className="alert-success" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <strong style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '16px' }}>
              <CheckCircle2 size={20} /> Video Call Slot Confirmed: {bookedCode}
            </strong>
            <p style={{ fontSize: '14px', margin: 0 }}>
              Scheduled for <strong>{date}</strong> at <strong>{selectedSlot}</strong> ({form.language} Advisor) for{' '}
              <strong>{form.category_interest}</strong>.
            </p>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <a
                href={`https://api.whatsapp.com/send?phone=${BRAND.videoCallWhatsapp}&text=${encodeURIComponent(
                  `Namaste! Confirming my Video Call Slot ${bookedCode} on ${date} at ${selectedSlot} (${form.language}) for ${form.category_interest}.`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary btn-sm"
              >
                <MessageCircle size={15} /> Ping Video Desk on WhatsApp
              </a>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setBookedCode('')}>
                Book Another Slot
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleBook} className="form-grid">
            {error && <div className="form-field-full" style={{ color: '#b91c24', fontWeight: 600 }}>{error}</div>}
            <div className="form-field">
              <label>Preferred Date *</label>
              <input type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} required />
            </div>
            <div className="form-field">
              <label>Preferred Language *</label>
              <select value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })}>
                {LANGUAGES.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>

            <div className="form-field form-field-full">
              <label>Choose Time Slot (IST) *</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '8px' }}>
                {TIME_SLOTS.map((slot) => {
                  const isBooked = bookedSlots.includes(slot);
                  const active = selectedSlot === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      disabled={isBooked}
                      onClick={() => setSelectedSlot(slot)}
                      style={{
                        padding: '9px',
                        borderRadius: '10px',
                        border: `1.5px solid ${active ? '#b91c24' : '#cbd5e1'}`,
                        background: isBooked ? '#f1f5f9' : active ? '#fff1f2' : '#fff',
                        color: isBooked ? '#94a3b8' : active ? '#9f1239' : '#0f172a',
                        fontWeight: 700,
                        fontSize: '12.5px',
                        cursor: isBooked ? 'not-allowed' : 'pointer',
                      }}
                    >
                      <Clock size={12} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                      {isBooked ? `${slot} (Full)` : slot}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="form-field">
              <label>Full Name *</label>
              <input required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
            </div>
            <div className="form-field">
              <label>WhatsApp Number *</label>
              <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="form-field">
              <label>City / State *</label>
              <input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            </div>
            <div className="form-field">
              <label>Stock Category</label>
              <select value={form.category_interest} onChange={(e) => setForm({ ...form, category_interest: e.target.value })}>
                <option value="Palmera & Wedding Sarees">Palmera &amp; Wedding Sarees</option>
                <option value="Bridal Zardozi Lehengas">Bridal Zardozi Lehengas</option>
                <option value="Wholesale Kurtis & Suits">Wholesale Kurtis &amp; Suits</option>
                <option value="Little Wings Kids Wear">Little Wings Kids Wear</option>
                <option value="Franchise Store Walkthrough">Franchise Store Walkthrough</option>
              </select>
            </div>
            <div className="form-field-full">
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
                {submitting ? 'Reserving Slot...' : `Confirm Video Call • ${selectedSlot}`}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
