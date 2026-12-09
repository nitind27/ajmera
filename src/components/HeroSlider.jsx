'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, ArrowRight, Video, Sparkles, ShoppingBag } from 'lucide-react';
import { useUi } from './UiContext';

const BANNER_SLIDES = [
  {
    id: 1,
    tag: 'Wedding Collection',
    image: '/images/hero/slide-1-wedding-saree.png',
    title: 'Wedding Season Has Begun — Direct Surat Factory Sarees',
    href: '/category/saree',
  },
  {
    id: 2,
    tag: 'B2B Platform',
    image: '/images/hero/slide-2-b2b-platform.png',
    title: 'Ajmera Fashion Unified B2B Wholesale Platform',
    href: '/products',
  },
  {
    id: 3,
    tag: 'Bridal Lehengas',
    image: '/images/hero/slide-4-lehenga.jpg',
    title: 'Bridal, Zardozi & Festive Designer Lehengas',
    href: '/category/lehenga',
  },
  {
    id: 4,
    tag: 'Mens Wear',
    image: '/images/hero/slide-5-mens-wear.jpg',
    title: 'Worldwide Menswear & Ethnic Supplier',
    href: '/category/mens-wear',
  },
  {
    id: 5,
    tag: 'Little Wings Kids',
    image: '/images/hero/slide-6-kids-wear.jpg',
    title: "India's Biggest Kids Wear Wholesaler (0–15 Years)",
    href: '/kids-franchise',
    newTab: true,
  },
  {
    id: 6,
    tag: 'Digital Sourcing',
    image: '/images/hero/slide-7-b2b-online.jpeg',
    title: 'Shop Wholesale Online — Live Video Call & GST Proforma',
    href: '/b2b-portal',
  },
  {
    id: 7,
    tag: 'Founder Legacy',
    image: '/images/hero/slide-3-textile-man.jpg',
    title: 'Ajay Ajmera — The Textile Man of India (32+ Years)',
    href: '/founder',
    newTab: true,
  },
];

export default function HeroSlider() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const { openEnquiry, t } = useUi();

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % BANNER_SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [paused]);

  const prevSlide = () => setActive((prev) => (prev - 1 + BANNER_SLIDES.length) % BANNER_SLIDES.length);
  const nextSlide = () => setActive((prev) => (prev + 1) % BANNER_SLIDES.length);
  const current = BANNER_SLIDES[active];

  return (
    <section
      className="hb-section"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label="Ajmera Fashion Featured Banners"
    >
      {/* 100% Uncropped, Full-Width Panoramic Banner Stage (3.2:1 exact ratio) */}
      <div className="hb-stage">
        {BANNER_SLIDES.map((slide, idx) => (
          <Link
            key={slide.id}
            href={slide.href}
            target={slide.newTab ? '_blank' : undefined}
            rel={slide.newTab ? 'noopener noreferrer' : undefined}
            className={`hb-slide ${idx === active ? 'active' : ''}`}
            aria-label={slide.title}
          >
            <img src={slide.image} alt={slide.title} />
          </Link>
        ))}

        <button type="button" className="hb-arrow prev" onClick={prevSlide} aria-label="Previous banner">
          <ChevronLeft size={20} />
        </button>
        <button type="button" className="hb-arrow next" onClick={nextSlide} aria-label="Next banner">
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Balanced Single-Row Architectural Action & Slide Strip */}
      <div className="hb-dock">
        <div className="container hb-dock-grid">
          <div className="hb-dock-info">
            <div className="hb-dock-top">
              <span className="hb-count-badge">
                0{active + 1} / 0{BANNER_SLIDES.length}
              </span>
              <span className="hb-tag-pill">{current.tag}</span>
              <strong className="hb-dock-title">{current.title}</strong>
            </div>

            <div className="hb-bars" role="tablist" aria-label="Select banner">
              {BANNER_SLIDES.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === active}
                  aria-label={slide.title}
                  title={slide.tag}
                  className={`hb-bar-seg ${idx === active ? 'active' : ''}`}
                  onClick={() => setActive(idx)}
                />
              ))}
            </div>
          </div>

          <div className="hb-dock-actions">
            <Link href="/shop" className="btn btn-gold btn-sm">
              <ShoppingBag size={14} /> Shop Online
            </Link>
            <Link
              href={current.href}
              target={current.newTab ? '_blank' : undefined}
              rel={current.newTab ? 'noopener noreferrer' : undefined}
              className="btn btn-outline btn-sm"
              style={{ background: 'rgba(255,255,255,0.08)', color: '#fff', borderColor: 'rgba(255,255,255,0.28)' }}
            >
              {t.ctaCatalog} <ArrowRight size={14} />
            </Link>
            <a
              href="#smart-recommender"
              className="btn btn-outline btn-sm"
              style={{ background: 'rgba(255,255,255,0.08)', color: '#fff', borderColor: 'rgba(255,255,255,0.28)' }}
            >
              <Sparkles size={14} /> {t.ctaRecommender}
            </a>
            <button
              type="button"
              onClick={() => openEnquiry('video_call', current.title)}
              className="btn btn-primary btn-sm"
            >
              <Video size={14} /> {t.ctaVideo}
            </button>
          </div>
        </div>
      </div>

      {/* Royal Gold & Navy Authority Trust Ribbon */}
      <div className="hb-trust-ribbon">
        <div className="container hb-trust-inner">
          <span><strong>32+ Yrs</strong> Surat Factory Direct</span>
          <span><strong>250+</strong> Ajmera Trends Stores (0% Royalty)</span>
          <span><strong>30+</strong> Export Countries • IEC &amp; AEO-T1</span>
          <span><strong>24-Hr</strong> Dispatch &amp; GST Invoicing</span>
        </div>
      </div>
    </section>
  );
}
