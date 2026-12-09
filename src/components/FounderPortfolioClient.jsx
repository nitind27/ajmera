'use client';

import { useState } from 'react';
import {
  Play,
  Award,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  ExternalLink,
  CheckCircle2,
  Quote,
  X,
  ZoomIn,
} from 'lucide-react';
import {
  FOUNDER_TIMELINE,
  FOUNDER_AWARDS,
  ALL_AWARD_TITLES,
  FOUNDER_PODCASTS,
  FOUNDER_PROFILE,
} from '@/lib/founderData';
import { useUi } from './UiContext';

export default function FounderPortfolioClient() {
  const { openVideo } = useUi();
  const [activeIdx, setActiveIdx] = useState(4);
  const [showAllAwards, setShowAllAwards] = useState(false);
  const [lightboxImg, setLightboxImg] = useState(null);

  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    email: '',
    city: '',
    product_interest: 'Executive Keynote / Franchise Discussion with Ajay Ajmera Office',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  const activeMilestone = FOUNDER_TIMELINE[activeIdx];
  const progressPct = Math.round(((activeIdx + 1) / FOUNDER_TIMELINE.length) * 100);

  const handleConnect = async (e) => {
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
      if (!res.ok) throw new Error(data.error || 'Submission failed');
      setStatus({
        ok: true,
        text: `Thank you! Your message (#${data.id}) for Mr. Ajay Ajmera’s office has been saved cleanly.`,
      });
      setForm((prev) => ({ ...prev, full_name: '', phone: '', email: '', city: '', message: '' }));
    } catch (err) {
      setStatus({ ok: false, text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Interactive 16-Milestone Timeline */}
      <section id="journey" className="section section-alt">
        <div className="container">
          <div className="section-header">
            <div>
              <div className="eyebrow">1973 – 2026 • Sikar to Global Textile Pioneer</div>
              <h2 className="section-title">
                The Journey of <span>Mr. Ajay Ajmera</span>
              </h2>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--royal-deep)' }}>
                Chapter {activeIdx + 1} of {FOUNDER_TIMELINE.length}
              </span>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setActiveIdx((i) => (i - 1 + FOUNDER_TIMELINE.length) % FOUNDER_TIMELINE.length)}
                aria-label="Previous milestone"
              >
                <ChevronLeft size={16} /> Prev
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setActiveIdx((i) => (i + 1) % FOUNDER_TIMELINE.length)}
                aria-label="Next milestone"
              >
                Next <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <div style={{ height: '6px', background: '#e2dcd0', borderRadius: '999px', overflow: 'hidden', marginBottom: '18px' }}>
            <div style={{ width: `${progressPct}%`, height: '100%', background: 'linear-gradient(90deg, #b91c24, #c8943c)', transition: 'width 0.3s ease' }} />
          </div>

          <div className="tabs-bar" style={{ marginBottom: '24px' }}>
            {FOUNDER_TIMELINE.map((m, idx) => (
              <button
                key={m.year}
                type="button"
                className={`tab-pill ${idx === activeIdx ? 'active' : ''}`}
                onClick={() => setActiveIdx(idx)}
              >
                {m.year}
              </button>
            ))}
          </div>

          <div className="recommender-shell" style={{ padding: '36px' }}>
            <div className="founder-grid">
              <div>
                <div className="hero-kicker" style={{ marginBottom: '10px' }}>
                  MILESTONE YEAR: {activeMilestone.year}
                </div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '30px', marginBottom: '10px' }}>
                  {activeMilestone.title}
                </h3>
                <p style={{ fontSize: '16px', color: 'rgba(255,255,255,0.88)', lineHeight: 1.75 }}>
                  {activeMilestone.desc}
                </p>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(212,162,76,0.35)', borderRadius: '18px', padding: '24px' }}>
                <Quote size={26} color="#f6e7c8" style={{ marginBottom: '10px' }} />
                <div style={{ fontSize: '17px', fontWeight: 700, color: '#f6e7c8', lineHeight: 1.55 }}>
                  &ldquo;{FOUNDER_PROFILE.hindiQuote}&rdquo;
                </div>
                <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.78)', marginTop: '8px' }}>
                  &ldquo;{FOUNDER_PROFILE.hindiQuoteTranslation}&rdquo;
                </div>
                <img
                  src="/images/founder/signature.png"
                  alt="Ajay Ajmera Signature"
                  style={{ height: '56px', width: 'auto', marginTop: '16px', filter: 'brightness(0) invert(1)' }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Awards & Honors Showcase */}
      <section id="awards" className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <div className="eyebrow eyebrow-royal">24+ National &amp; Global Honors</div>
              <h2 className="section-title">
                Awards &amp; <span>Accolades</span>
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setShowAllAwards((s) => !s)}
              className="btn btn-outline btn-sm"
            >
              <Award size={15} />
              {showAllAwards ? 'Hide Complete Roll' : 'View All 24 Honors List'}
            </button>
          </div>

          <div className="cards-grid-3" style={{ marginBottom: '26px' }}>
            {FOUNDER_AWARDS.map((aw) => (
              <article
                key={aw.title}
                className="blog-card"
                style={{ cursor: 'pointer' }}
                onClick={() => setLightboxImg({ src: aw.image, title: aw.title, sub: aw.presenter })}
              >
                <div className="blog-thumb" style={{ position: 'relative' }}>
                  <img src={aw.image} alt={aw.title} loading="lazy" />
                  <span
                    style={{
                      position: 'absolute',
                      right: '10px',
                      bottom: '10px',
                      background: 'rgba(7,13,27,0.8)',
                      color: '#f6e7c8',
                      borderRadius: '999px',
                      padding: '5px 10px',
                      fontSize: '11px',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <ZoomIn size={12} /> View
                  </span>
                </div>
                <div className="blog-body">
                  <span style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--crimson)', textTransform: 'uppercase' }}>
                    {aw.presenter}
                  </span>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', marginTop: '6px' }}>
                    {aw.title}
                  </h3>
                </div>
              </article>
            ))}
          </div>

          {showAllAwards && (
            <div className="seo-card" style={{ background: 'var(--surface)' }}>
              <h3 style={{ marginBottom: '12px' }}>Complete Roll of Honors &amp; Recognitions</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '10px' }}>
                {ALL_AWARD_TITLES.map((item) => (
                  <div key={item} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '13.5px' }}>
                    <CheckCircle2 size={15} color="var(--crimson)" style={{ flexShrink: 0, marginTop: '4px' }} />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Motivational Book ("Farsh Se Arsh Tak") */}
      <section id="book" className="section section-surface">
        <div className="container">
          <div className="virtual-showroom-card" style={{ background: 'linear-gradient(135deg, #0b162a, #172b4d)', color: '#fff', border: '1px solid rgba(212,162,76,0.35)' }}>
            <div style={{ textAlign: 'center', padding: '12px 0' }}>
              <img
                src="/images/founder/book-farsh-se-arsh.jpg"
                alt="Farsh Se Arsh Tak Book by Ajay Ajmera"
                className="fp-book-cover"
              />
            </div>
            <div>
              <div className="hero-kicker">Published Author • Inspirational Bestseller</div>
              <h2 className="section-title" style={{ color: '#fff', marginBottom: '10px' }}>
                Farsh Se <span style={{ color: '#f6e7c8' }}>Arsh Tak</span>
              </h2>
              <p style={{ fontSize: '16px', fontWeight: 600, color: '#f6e7c8', marginBottom: '12px' }}>
                A practical blueprint to building a resilient entrepreneurial career from scratch.
              </p>
              <p style={{ color: 'rgba(255,255,255,0.82)', marginBottom: '22px' }}>
                Real entrepreneurial lessons from leaving school after Class 11 in Sikar, starting as a
                broker in Surat at age 19, and scaling a textile empire serving 100,000+ retailers and
                empowering 17,000+ women entrepreneurs across India.
              </p>
              <a
                href={FOUNDER_PROFILE.bookUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-gold"
              >
                <BookOpen size={16} />
                Get Your Copy on Amazon
                <ExternalLink size={14} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Podcasts, Talks & Photo Gallery */}
      <section id="media" className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <div className="eyebrow eyebrow-royal">1M+ Social Followers • Josh Talks &amp; Podcasts</div>
              <h2 className="section-title">
                Podcasts, Keynotes &amp; <span>Gallery</span>
              </h2>
            </div>
          </div>

          <div className="cards-grid-4" style={{ marginBottom: '34px' }}>
            {FOUNDER_PODCASTS.map((pod) => (
              <div
                key={pod.id}
                className="video-card"
                onClick={() => openVideo(pod.id, pod.title)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && openVideo(pod.id, pod.title)}
              >
                <div className="video-thumb-wrap">
                  <img src={pod.thumb} alt={pod.title} loading="lazy" />
                  <div className="video-play-btn">
                    <Play size={22} fill="currentColor" />
                  </div>
                </div>
                <div className="video-card-body">
                  <h4 style={{ fontSize: '14px' }}>{pod.title}</h4>
                </div>
              </div>
            ))}
          </div>

          <div className="cards-grid-4">
            {[
              { img: '/images/founder/gallery-trends.jpg', label: 'Ajmera Trends Store Launches' },
              { img: '/images/founder/gallery-events.jpg', label: 'Industry Summits & Keynotes' },
              { img: '/images/founder/press-women.webp', label: '17,000+ Women Entrepreneurs' },
              { img: '/images/founder/gallery-celebration.jpg', label: 'Team & Milestone Celebrations' },
            ].map((g) => (
              <div
                key={g.label}
                className="product-card"
                style={{ cursor: 'pointer' }}
                onClick={() => setLightboxImg({ src: g.img, title: g.label, sub: 'Ajay Ajmera Official Gallery' })}
              >
                <div className="product-thumb" style={{ aspectRatio: '4 / 3' }}>
                  <img src={g.img} alt={g.label} loading="lazy" />
                </div>
                <div style={{ padding: '12px 14px', fontWeight: 700, fontSize: '14px', color: 'var(--royal-deep)' }}>
                  {g.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Connect with Founder Office */}
      <section id="connect" className="section section-alt">
        <div className="container" style={{ maxWidth: '820px' }}>
          <div className="seo-card" style={{ boxShadow: 'var(--shadow-lg)' }}>
            <div className="eyebrow">Executive Connect</div>
            <h2 className="section-title" style={{ fontSize: '28px', marginBottom: '8px' }}>
              Invite or Connect with <span>Ajay Ajmera’s Office</span>
            </h2>
            <p style={{ marginBottom: '20px' }}>
              For speaking invitations, podcasts, media interviews, strategic partnerships, or franchise
              discussions.
            </p>

            {status && (
              <div className={status.ok ? 'alert-success' : 'alert-error'} style={{ marginBottom: '16px' }}>
                {status.text}
              </div>
            )}

            <form onSubmit={handleConnect} className="form-grid">
              <div className="form-field">
                <label>Your Full Name *</label>
                <input
                  required
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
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
                <label>Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@domain.com"
                />
              </div>
              <div className="form-field">
                <label>City</label>
                <input
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="City"
                />
              </div>
              <div className="form-field form-field-full">
                <label>Purpose / Topic</label>
                <select
                  value={form.product_interest}
                  onChange={(e) => setForm({ ...form, product_interest: e.target.value })}
                >
                  <option value="Executive Keynote / Franchise Discussion with Ajay Ajmera Office">
                    Franchise / Strategic Partnership
                  </option>
                  <option value="Keynote Speaking / Podcast / Media Invitation">
                    Keynote Speaking / Podcast / Media Interview
                  </option>
                  <option value="Large-Scale B2B Wholesale / Export Sourcing">
                    Large-Scale B2B Wholesale / Export Sourcing
                  </option>
                </select>
              </div>
              <div className="form-field form-field-full">
                <label>Message *</label>
                <textarea
                  required
                  rows={3}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Share event details, partnership proposal, or inquiry..."
                />
              </div>
              <div className="form-field-full">
                <button type="submit" className="btn btn-primary" disabled={submitting} style={{ width: '100%' }}>
                  {submitting ? 'Submitting...' : 'Send Message to Founder Office'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Photo Lightbox */}
      {lightboxImg && (
        <div className="modal-backdrop" onClick={() => setLightboxImg(null)}>
          <div className="modal-card" style={{ maxWidth: '820px', background: '#070d1b', color: '#fff' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-head" style={{ background: '#0b162a' }}>
              <div>
                <h3 style={{ fontSize: '16px' }}>{lightboxImg.title}</h3>
                <div style={{ fontSize: '12px', color: '#f6e7c8' }}>{lightboxImg.sub}</div>
              </div>
              <button type="button" className="modal-close" onClick={() => setLightboxImg(null)} aria-label="Close photo">
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: '14px', textAlign: 'center' }}>
              <img
                src={lightboxImg.src}
                alt={lightboxImg.title}
                style={{ maxHeight: '72vh', width: 'auto', margin: '0 auto', borderRadius: '10px' }}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
