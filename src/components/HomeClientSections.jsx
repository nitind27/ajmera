'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Play,
  Star,
  Video,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Youtube,
} from 'lucide-react';
import ProductCard from './ProductCard';
import { useUi } from './UiContext';
import { BRAND, YOUTUBE_VIDEOS } from '@/lib/siteData';

export function VirtualShowroomSection() {
  const { openEnquiry } = useUi();
  const whatsappVideoLink = `https://api.whatsapp.com/send?phone=${BRAND.whatsappNumber}&text=${encodeURIComponent(
    'Hello, I was on your website and wanted to book a Video Call Showroom session.'
  )}`;

  return (
    <section className="section">
      <div className="container">
        <div className="virtual-showroom-card">
          <div>
            <div className="eyebrow eyebrow-royal">Live Digital Sourcing</div>
            <div className="script-accent">
              Discover Your Style in Ajmera Fashion Limited&apos; Virtual Showroom Experience
            </div>
            <h2 className="section-title" style={{ marginBottom: '14px' }}>
              Explore Our <span>Video Call Shopping</span> Experience
            </h2>
            <p style={{ color: 'var(--ink-muted)', fontSize: '15px' }}>
              Inspect fabric drape, zari embroidery, color shades, and catalog sets live with our
              dedicated Surat textile specialists on HD Video Call before placing your bulk order.
            </p>
            <div className="showroom-features">
              <div className="showroom-feat">
                <CheckCircle2 size={17} /> Live Fabric &amp; Shade Inspection
              </div>
              <div className="showroom-feat">
                <CheckCircle2 size={17} /> Direct Factory Price Quotes
              </div>
              <div className="showroom-feat">
                <CheckCircle2 size={17} /> Multilingual Sales Support
              </div>
              <div className="showroom-feat">
                <CheckCircle2 size={17} /> Same-Day Transport Dispatch
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
              <button
                type="button"
                onClick={() => openEnquiry('video_call', 'Virtual Showroom Video Call Booking')}
                className="btn btn-primary"
              >
                <Video size={17} />
                Book A Video Call
              </button>
              <a href={whatsappVideoLink} target="_blank" rel="noreferrer" className="btn btn-outline">
                Instant WhatsApp Video
              </a>
            </div>
          </div>

          <div style={{ textAlign: 'center' }}>
            <img
              src="/images/brand/video-sec.webp"
              alt="Ajmera Fashion Virtual Showroom Video Call Experience"
              style={{
                width: '100%',
                borderRadius: '16px',
                boxShadow: 'var(--shadow-md)',
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export function RangeShowcaseSection({ palmeraEdit = [], sareeRange = [], suitRange = [], kurtiRange = [] }) {
  const [activeTab, setActiveTab] = useState('palmera');

  const blocks = [
    { key: 'palmera', title: 'Palmera Designer & Export Sarees', href: '/category/saree', items: palmeraEdit },
    { key: 'saree', title: 'Range of Wholesale Sarees', href: '/category/saree', items: sareeRange },
    { key: 'suit', title: 'Range of Ladies Suits', href: '/category/suit', items: suitRange },
    { key: 'kurti', title: 'Range of Kurtis', href: '/category/kurti', items: kurtiRange },
  ];

  const visibleBlocks = activeTab === 'all' ? blocks : blocks.filter((b) => b.key === activeTab);

  return (
    <section className="section section-surface">
      <div className="container">
        <div className="section-header">
          <div>
            <div className="eyebrow">Factory-Direct Catalogs</div>
            <h2 className="section-title">
              Palmera, <span>Sarees, Suits &amp; Kurtis</span>
            </h2>
          </div>

          <div className="tabs-bar" role="tablist" aria-label="Filter product ranges">
            {[
              { key: 'palmera', label: 'Palmera Edit' },
              { key: 'saree', label: 'Sarees' },
              { key: 'suit', label: 'Suits' },
              { key: 'kurti', label: 'Kurtis' },
              { key: 'all', label: 'View All (4 Rows)' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.key}
                className={`tab-pill ${activeTab === tab.key ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '48px' }}>
          {visibleBlocks.map((block) => (
            <div key={block.key}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '20px',
                }}
              >
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', color: 'var(--royal-deep)' }}>
                  {block.title}
                </h3>
                <Link href={block.href} className="btn btn-outline btn-sm">
                  Explore Category <ArrowRight size={14} />
                </Link>
              </div>
              <div className="cards-grid-5">
                {block.items.map((item) => (
                  <ProductCard key={item.id} product={item} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function VideoGallerySection() {
  const { openVideo } = useUi();

  return (
    <section className="section section-surface">
      <div className="container">
        <div className="section-header">
          <div>
            <div className="eyebrow">Inside Surat Factory</div>
            <h2 className="section-title">
              Most Popular Latest Videos from <span>Our YouTube Channel</span>
            </h2>
          </div>
          <a
            href={BRAND.socials.youtubeGallery}
            target="_blank"
            rel="noreferrer"
            className="btn btn-outline-crimson"
          >
            <Youtube size={17} />
            View More Videos
          </a>
        </div>

        <div className="cards-grid-3">
          {YOUTUBE_VIDEOS.map((vid) => (
            <div
              key={vid.id}
              className="video-card"
              onClick={() => openVideo(vid.id, vid.title)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && openVideo(vid.id, vid.title)}
            >
              <div className="video-thumb-wrap">
                <img src={vid.thumbnail} alt={vid.title} loading="lazy" />
                <div className="video-play-btn">
                  <Play size={26} fill="currentColor" />
                </div>
                <span className="video-duration">{vid.duration}</span>
              </div>
              <div className="video-card-body">
                <h4>{vid.title}</h4>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ReviewsSection({ testimonials }) {
  const [page, setPage] = useState(0);
  const perPage = 3;
  const totalPages = Math.max(1, Math.ceil(testimonials.length / perPage));
  const slice = testimonials.slice(page * perPage, page * perPage + perPage);

  return (
    <section className="section section-alt">
      <div className="container">
        <div className="section-header">
          <div>
            <div className="eyebrow eyebrow-royal">100,000+ Happy Buyers</div>
            <h2 className="section-title">
              Verified <span>Clients Reviews</span>
            </h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <img
              src="/images/testimonials/google-rating.png"
              alt="Google Rating Ajmera Fashion"
              style={{ height: '48px', width: 'auto', objectFit: 'contain' }}
            />
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setPage((p) => (p - 1 + totalPages) % totalPages)}
                className="btn btn-outline btn-sm"
                aria-label="Previous reviews"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => setPage((p) => (p + 1) % totalPages)}
                className="btn btn-outline btn-sm"
                aria-label="Next reviews"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>

        <div className="reviews-track">
          {slice.map((item) => (
            <article key={item.id} className="review-card">
              <div className="review-header">
                <img src={item.photo_url} alt={item.customer_name} className="review-avatar" />
                <div>
                  <h4 style={{ fontSize: '16px', fontWeight: 700 }}>{item.customer_name}</h4>
                  <div style={{ fontSize: '12.5px', color: 'var(--ink-muted)' }}>{item.location}</div>
                  <div className="review-stars" style={{ marginTop: '4px' }}>
                    {Array.from({ length: item.rating || 5 }).map((_, i) => (
                      <Star key={i} size={14} fill="currentColor" />
                    ))}
                  </div>
                </div>
              </div>
              <p className="review-quote">&ldquo;{item.quote}&rdquo;</p>
            </article>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '24px' }}>
          {Array.from({ length: totalPages }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setPage(idx)}
              aria-label={`Review page ${idx + 1}`}
              style={{
                width: idx === page ? '28px' : '10px',
                height: '10px',
                borderRadius: '99px',
                border: 'none',
                background: idx === page ? 'var(--crimson)' : '#cbd5e1',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
