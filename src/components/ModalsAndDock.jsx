'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Video, MessageCircle, Mail, Phone, ArrowUp, X, CheckCircle2, Headset, ShoppingBag, Play, Layers } from 'lucide-react';
import { BRAND } from '@/lib/siteData';
import { useUi } from './UiContext';

export default function ModalsAndDock() {
  const { enquiryModal, closeEnquiry, openEnquiry, videoModal, closeVideo, setCartOpen, cartSummary } = useUi();

  const [dockOpen, setDockOpen] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [installPrompt, setInstallPrompt] = useState(null);

  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setShowTop((window.scrollY || document.documentElement.scrollTop || 0) > 320);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    email: '',
    city: '',
    business_name: '',
    product_interest: '',
    quantity_estimate: '10-25 Sets',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (enquiryModal.open) {
      setResult(null);
      setForm((prev) => ({
        ...prev,
        product_interest: enquiryModal.productInterest || prev.product_interest || 'Wholesale Saree & Ethnic Catalog',
      }));
    }
  }, [enquiryModal]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enquiry_type: enquiryModal.type || 'wholesale',
          ...form,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not submit enquiry');
      setResult({
        ok: true,
        text: `Thank you! Your enquiry (#${data.id}) has been saved to MySQL (ajmera_fashion_db). Our Surat team will reach out shortly.`,
      });
      setForm({
        full_name: '',
        phone: '',
        email: '',
        city: '',
        business_name: '',
        product_interest: '',
        quantity_estimate: '10-25 Sets',
        message: '',
      });
    } catch (err) {
      setResult({ ok: false, text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappHref = `https://api.whatsapp.com/send?phone=${BRAND.whatsappNumber}&text=${encodeURIComponent(
    'Hello Ajmera Fashion Limited, I am exploring your wholesale catalog and would like factory price details.'
  )}`;

  const videoWhatsappHref = `https://api.whatsapp.com/send?phone=${BRAND.videoCallWhatsapp}&text=${encodeURIComponent(
    'Hello Ajmera Fashion, I would like to book a Live Video Call Showroom appointment.'
  )}`;

  return (
    <>
      {/* Collapsible Right Floating Quick-Connect Dock (Click to Show / Hide) */}
      <div className={`floating-dock-right ${dockOpen ? 'is-open' : ''}`}>
        {installPrompt && (
          <button
            type="button"
            className="btn btn-gold btn-xs"
            style={{ marginBottom: '4px', boxShadow: '0 8px 20px rgba(0,0,0,0.28)' }}
            onClick={async () => {
              installPrompt.prompt();
              await installPrompt.userChoice;
              setInstallPrompt(null);
            }}
          >
            Install B2B App
          </button>
        )}
        {showTop && (
          <button
            type="button"
            className="fab-btn fab-top"
            title="Scroll to Top"
            aria-label="Scroll to Top"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <ArrowUp size={17} />
          </button>
        )}

        {dockOpen && (
          <div className="fab-stack-items" role="menu" aria-label="Quick contact actions">
            <a
              href={videoWhatsappHref}
              target="_blank"
              rel="noreferrer"
              className="fab-item-row"
              style={{ '--fab-delay': '120ms' }}
              onClick={() => setDockOpen(false)}
            >
              <span className="fab-label">Book Video Call</span>
              <span className="fab-btn fab-video" aria-label="Book A Video Call">
                <Video size={18} />
              </span>
            </a>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="fab-item-row"
              style={{ '--fab-delay': '80ms' }}
              onClick={() => setDockOpen(false)}
            >
              <span className="fab-label">WhatsApp Desk</span>
              <span className="fab-btn fab-whatsapp" aria-label="WhatsApp Now">
                <MessageCircle size={18} />
              </span>
            </a>

            <button
              type="button"
              className="fab-item-row fab-row-btn"
              style={{ '--fab-delay': '40ms' }}
              onClick={() => {
                setDockOpen(false);
                openEnquiry('wholesale', 'Direct Wholesale Enquiry');
              }}
            >
              <span className="fab-label">Wholesale Enquiry</span>
              <span className="fab-btn fab-enquiry" aria-label="Send Wholesale Enquiry">
                <Mail size={18} />
              </span>
            </button>

            <a
              href={BRAND.phoneHref}
              className="fab-item-row"
              style={{ '--fab-delay': '0ms' }}
              onClick={() => setDockOpen(false)}
            >
              <span className="fab-label">Call {BRAND.phoneDisplay}</span>
              <span className="fab-btn fab-call" aria-label="Call Now">
                <Phone size={18} />
              </span>
            </a>
          </div>
        )}

        <button
          type="button"
          className={`fab-btn fab-toggle-main ${dockOpen ? 'open' : ''}`}
          title={dockOpen ? 'Hide Quick Contact Menu' : 'Show Quick Contact Options'}
          aria-label={dockOpen ? 'Hide Quick Contact Menu' : 'Show Quick Contact Options'}
          aria-expanded={dockOpen}
          onClick={() => setDockOpen((prev) => !prev)}
        >
          <span className="fab-toggle-icon">
            {dockOpen ? <X size={20} /> : <Headset size={20} />}
          </span>
        </button>
      </div>

      {/* Mobile Frosted Luxury App Dock (<= 780px only) */}
      <nav className="mobile-luxury-dock no-print" aria-label="Quick Mobile Navigation">
        <Link href="/products" className="mobile-dock-item">
          <Layers size={17} />
          <span>Catalog</span>
        </Link>
        <Link href="/reels" className="mobile-dock-item">
          <Play size={17} />
          <span>Reels</span>
        </Link>
        <button
          type="button"
          className="mobile-dock-item mobile-dock-bag"
          onClick={() => setCartOpen(true)}
        >
          <ShoppingBag size={17} />
          <span>Quote Bag</span>
          {cartSummary.totalSets > 0 && <em>{cartSummary.totalSets}</em>}
        </button>
        <button
          type="button"
          className="mobile-dock-item"
          onClick={() => openEnquiry('video_call', 'Mobile Video Showroom Request')}
        >
          <Video size={17} />
          <span>Video Call</span>
        </button>
        <a href={whatsappHref} target="_blank" rel="noreferrer" className="mobile-dock-item">
          <MessageCircle size={17} color="#4ade80" />
          <span>WhatsApp</span>
        </a>
      </nav>

      {/* Wholesale / Video Call Enquiry Modal */}
      {enquiryModal.open && (
        <div className="modal-backdrop" onClick={closeEnquiry}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="modal-head">
              <div>
                <h3>
                  {enquiryModal.type === 'video_call'
                    ? 'Book Live Video Call Showroom'
                    : 'Send Wholesale Enquiry'}
                </h3>
                <p style={{ fontSize: '12.5px', color: 'rgba(255,255,255,0.8)' }}>
                  Direct factory rates • GST billing • Worldwide shipping from Surat
                </p>
              </div>
              <button type="button" className="modal-close" onClick={closeEnquiry} aria-label="Close modal">
                <X size={18} />
              </button>
            </div>

            <div className="modal-body">
              {result ? (
                <div className={result.ok ? 'alert-success' : 'alert-error'} style={{ marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {result.ok && <CheckCircle2 size={18} />}
                    <span>{result.text}</span>
                  </div>
                </div>
              ) : null}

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
                    placeholder="e.g. Surat, Delhi, Dubai"
                  />
                </div>
                <div className="form-field">
                  <label>Shop / Business Name</label>
                  <input
                    value={form.business_name}
                    onChange={(e) => setForm({ ...form, business_name: e.target.value })}
                    placeholder="Boutique / Showroom name"
                  />
                </div>
                <div className="form-field">
                  <label>Product Category Interest</label>
                  <input
                    value={form.product_interest}
                    onChange={(e) => setForm({ ...form, product_interest: e.target.value })}
                    placeholder="Saree, Lehenga, Kurti, Kids Wear"
                  />
                </div>
                <div className="form-field">
                  <label>Estimated Order Volume</label>
                  <select
                    value={form.quantity_estimate}
                    onChange={(e) => setForm({ ...form, quantity_estimate: e.target.value })}
                  >
                    <option value="10-25 Sets">10 - 25 Sets (Starter)</option>
                    <option value="25-50 Sets">25 - 50 Sets (Retailer)</option>
                    <option value="50-200 Sets">50 - 200 Sets (Wholesaler)</option>
                    <option value="200+ Sets / Export">200+ Sets / Global Export</option>
                  </select>
                </div>
                <div className="form-field form-field-full">
                  <label>Email (Optional)</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@business.com"
                  />
                </div>
                <div className="form-field form-field-full">
                  <label>Requirements / Preferred Call Time</label>
                  <textarea
                    rows={3}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Share catalog preferences, budget range, or video call slot..."
                  />
                </div>
                <div className="form-field-full" style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '6px' }}>
                  <a href={whatsappHref} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">
                    Chat on WhatsApp
                  </a>
                  <button type="submit" className="btn btn-primary" disabled={submitting}>
                    {submitting ? 'Submitting...' : 'Submit Wholesale Enquiry'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* YouTube Lightbox Modal */}
      {videoModal.open && (
        <div className="modal-backdrop" onClick={closeVideo}>
          <div className="modal-card modal-video-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="modal-head" style={{ background: '#111' }}>
              <h3 style={{ fontSize: '16px' }}>{videoModal.title || 'Ajmera Fashion Video Tour'}</h3>
              <button type="button" className="modal-close" onClick={closeVideo} aria-label="Close video">
                <X size={18} />
              </button>
            </div>
            <div style={{ position: 'relative', aspectRatio: '16 / 9', width: '100%' }}>
              <iframe
                src={`https://www.youtube.com/embed/${videoModal.videoId}?autoplay=1`}
                title={videoModal.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{ width: '100%', height: '100%', border: 'none' }}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
