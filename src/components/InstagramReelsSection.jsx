'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import {
  Instagram,
  Play,
  X,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  ExternalLink,
  Eye,
  ArrowRight,
  MessageCircle,
  LayoutGrid,
  Columns,
  Search,
  Sparkles,
} from 'lucide-react';
import { BRAND, formatMoney } from '@/lib/siteData';
import { useUi } from './UiContext';

export default function InstagramReelsSection({ reels = [], products = [], isFullPage = false }) {
  const { addToQuoteCart, currency } = useUi();
  const [catFilter, setCatFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState(isFullPage ? 'grid' : 'carousel');
  const [renderLimit, setRenderLimit] = useState(isFullPage ? 24 : 18);
  const [activeIndex, setActiveIndex] = useState(null);
  const railRef = useRef(null);

  const categoryCounts = useMemo(() => {
    const counts = new Map();
    for (const r of reels || []) {
      if (r.category_tag) counts.set(r.category_tag, (counts.get(r.category_tag) || 0) + 1);
    }
    return [
      { name: 'All', count: reels.length },
      ...Array.from(counts.entries()).map(([name, count]) => ({ name, count })),
    ];
  }, [reels]);

  const filteredReels = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return (reels || []).filter((r) => {
      if (catFilter !== 'All' && r.category_tag !== catFilter) return false;
      if (
        q &&
        !String(r.title || '').toLowerCase().includes(q) &&
        !String(r.category_tag || '').toLowerCase().includes(q) &&
        !String(r.product_title || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [reels, catFilter, searchTerm]);

  const visibleReels = useMemo(
    () => filteredReels.slice(0, renderLimit),
    [filteredReels, renderLimit]
  );
  const remainingCount = Math.max(0, filteredReels.length - visibleReels.length);

  // Reset batch window smoothly when changing category or search filter
  useEffect(() => {
    setRenderLimit(isFullPage || viewMode === 'grid' ? 24 : 18);
    if (railRef.current) railRef.current.scrollTo({ left: 0, behavior: 'smooth' });
  }, [catFilter, searchTerm, viewMode, isFullPage]);

  const activeReel = activeIndex !== null ? filteredReels[activeIndex] || null : null;

  const matchedProduct = useMemo(() => {
    if (!activeReel) return null;
    return (
      products.find((p) => p.slug === activeReel.product_slug) || {
        id: 1,
        sku: 'AJM-276',
        title: activeReel.product_title || 'Ajmera Wholesale Collection',
        slug: activeReel.product_slug || 'adhira-276-viscose-saree',
        unit_price_inr: 395,
        moq_pieces: 4,
        moq: '1 Set (4 Pcs)',
        image_url: activeReel.poster_image || '/images/products/af-saree-1.jpg',
      }
    );
  }, [activeReel, products]);

  useEffect(() => {
    if (!activeReel) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') setActiveIndex((i) => (i !== null ? (i + 1) % filteredReels.length : null));
      if (e.key === 'ArrowLeft') setActiveIndex((i) => (i !== null ? (i - 1 + filteredReels.length) % filteredReels.length : null));
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [activeReel, filteredReels.length]);

  const scrollRail = (dir) => {
    const el = railRef.current;
    if (!el) return;
    if (dir > 0 && remainingCount > 0 && el.scrollLeft + el.clientWidth >= el.scrollWidth - 420) {
      setRenderLimit((prev) => prev + 18);
    }
    el.scrollBy({ left: dir * Math.max(440, el.clientWidth * 0.78), behavior: 'smooth' });
  };

  const handleRailScroll = () => {
    const el = railRef.current;
    if (!el || remainingCount === 0) return;
    if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 360) {
      setRenderLimit((prev) => prev + 18);
    }
  };

  const storyRings = useMemo(() => {
    const out = [{ name: 'All', thumb: reels[0]?.poster_image || '/images/products/af-saree-1.jpg', count: reels.length }];
    const seen = new Set(['All']);
    for (const r of reels || []) {
      if (r.category_tag && !seen.has(r.category_tag)) {
        seen.add(r.category_tag);
        out.push({
          name: r.category_tag,
          thumb: r.poster_image || '/images/products/af-saree-1.jpg',
          count: (reels || []).filter((x) => x.category_tag === r.category_tag).length,
        });
      }
    }
    return out;
  }, [reels]);

  const openStory = (catName) => {
    setCatFilter(catName);
    setActiveIndex(0);
  };

  if (!reels || reels.length === 0) return null;

  return (
    <section className={isFullPage ? 'section' : 'section section-surface'}>
      <div className="container">
        <div className="section-header" style={{ marginBottom: '18px' }}>
          <div>
            <div className="eyebrow" style={{ background: 'linear-gradient(135deg, #fdf2f8, #fce7f3)', color: '#be185d' }}>
              <Instagram size={13} /> @ajmerafashion • {reels.length} Live Shoppable Reels
            </div>
            <h2 className="section-title">
              Shop Our Latest <span>Instagram Reels &amp; Shorts</span>
            </h2>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            {!isFullPage && (
              <>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setViewMode((m) => (m === 'carousel' ? 'grid' : 'carousel'))}
                >
                  {viewMode === 'carousel' ? <><LayoutGrid size={14} /> Expand All ({filteredReels.length})</> : <><Columns size={14} /> Compact Carousel</>}
                </button>
                <Link href="/reels" className="btn btn-primary btn-sm">
                  Full Lookbook ({reels.length}) <ArrowRight size={14} />
                </Link>
              </>
            )}
            <a
              href={BRAND.socials.instagram}
              target="_blank"
              rel="noreferrer"
              className="btn btn-outline btn-sm"
            >
              <Instagram size={15} /> Follow @ajmerafashion ↗
            </a>
          </div>
        </div>

        {/* Instagram-Style Gradient Story Circles */}
        <div className="ig-story-strip" role="navigation" aria-label="Reel story highlights">
          {storyRings.map((st) => (
            <button
              key={st.name}
              type="button"
              className={`ig-story-item ${catFilter === st.name ? 'active' : ''}`}
              onClick={() => openStory(st.name)}
            >
              <span className="ig-story-ring">
                <img src={st.thumb} alt={st.name} loading="lazy" />
                <span className="ig-story-count">{st.count}</span>
              </span>
              <span className="ig-story-label">{st.name === 'All' ? 'All Stories' : st.name}</span>
            </button>
          ))}
        </div>

        {/* Fast Filter Bar + Live Count */}
        <div className="reels-filter-bar">
          <div className="reels-filter-pills">
            {categoryCounts.map((c) => (
              <button
                key={c.name}
                type="button"
                className={`reels-filter-pill ${catFilter === c.name ? 'active' : ''}`}
                onClick={() => setCatFilter(c.name)}
              >
                <span>{c.name}</span>
                <strong>{c.count}</strong>
              </button>
            ))}
          </div>

          <div className="reels-filter-right">
            {(isFullPage || viewMode === 'grid') && (
              <label className="reels-search-box">
                <Search size={14} />
                <input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search saree, suit, factory..."
                />
              </label>
            )}
            <span className="reels-count-badge">
              <Sparkles size={12} /> Showing {visibleReels.length} of {filteredReels.length} Reels
            </span>
          </div>
        </div>

        {/* Fast Carousel Track OR Responsive Full Grid */}
        {viewMode === 'carousel' && !isFullPage ? (
          <div className="reels-carousel-shell">
            <button
              type="button"
              className="reels-rail-nav prev"
              onClick={() => scrollRail(-1)}
              aria-label="Scroll reels left"
            >
              <ChevronLeft size={20} />
            </button>

            <div
              ref={railRef}
              className="reels-carousel-track"
              onScroll={handleRailScroll}
            >
              {visibleReels.map((reel, idx) => (
                <article
                  key={reel.id}
                  className="reel-card-916"
                  onClick={() => setActiveIndex(idx)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setActiveIndex(idx)}
                >
                  <img
                    src={reel.poster_image || '/images/products/af-saree-1.jpg'}
                    alt={reel.title}
                    loading="lazy"
                    decoding="async"
                    className="reel-poster-img"
                  />
                  <div className="reel-top-bar">
                    <span className="reel-ig-chip">
                      <Instagram size={11} /> {reel.platform === 'instagram' ? 'IG Reel' : 'Reel'}
                    </span>
                    <span className="reel-views-chip">
                      <Eye size={11} /> {reel.views_label || 'Live'}
                    </span>
                  </div>

                  <div className="reel-play-center">
                    <Play size={22} fill="currentColor" />
                  </div>

                  <div className="reel-bottom-overlay">
                    <span className="reel-cat-tag">{reel.category_tag}</span>
                    <h3 className="reel-title-clamp">{reel.title}</h3>
                    <div className="reel-shop-bar">
                      <span>{reel.price_label || 'Factory Price'}</span>
                      <strong>Watch &amp; Shop →</strong>
                    </div>
                  </div>
                </article>
              ))}

              {remainingCount > 0 && (
                <button
                  type="button"
                  className="reel-loadmore-tile"
                  onClick={() => setRenderLimit((prev) => prev + 18)}
                >
                  <Play size={22} />
                  <strong>+{remainingCount} More Reels</strong>
                  <span>Tap to load next batch</span>
                </button>
              )}
            </div>

            <button
              type="button"
              className="reels-rail-nav next"
              onClick={() => scrollRail(1)}
              aria-label="Scroll reels right"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        ) : (
          <>
            <div className="reels-grid-full">
              {visibleReels.map((reel, idx) => (
                <article
                  key={reel.id}
                  className="reel-card-916"
                  onClick={() => setActiveIndex(idx)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setActiveIndex(idx)}
                >
                  <img
                    src={reel.poster_image || '/images/products/af-saree-1.jpg'}
                    alt={reel.title}
                    loading="lazy"
                    decoding="async"
                    className="reel-poster-img"
                  />
                  <div className="reel-top-bar">
                    <span className="reel-ig-chip">
                      <Instagram size={11} /> {reel.platform === 'instagram' ? 'IG Reel' : 'Reel'}
                    </span>
                    <span className="reel-views-chip">
                      <Eye size={11} /> {reel.views_label || 'Live'}
                    </span>
                  </div>

                  <div className="reel-play-center">
                    <Play size={22} fill="currentColor" />
                  </div>

                  <div className="reel-bottom-overlay">
                    <span className="reel-cat-tag">{reel.category_tag}</span>
                    <h3 className="reel-title-clamp">{reel.title}</h3>
                    <div className="reel-shop-bar">
                      <span>{reel.price_label || 'Factory Price'}</span>
                      <strong>Watch &amp; Shop →</strong>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {remainingCount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginTop: '24px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setRenderLimit((prev) => prev + 24)}
                >
                  Load More Reels (+{Math.min(24, remainingCount)})
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setRenderLimit(filteredReels.length)}
                >
                  Show All {filteredReels.length} At Once
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Zero-Lag On-Demand 9:16 Reels Theater Modal (Always Viewport Centered via Portal) */}
      {activeReel &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="modal-backdrop" onClick={() => setActiveIndex(null)}>
            <div
              className="reel-theater-card"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
            >
              <button
                type="button"
                className="reel-theater-close"
                onClick={() => setActiveIndex(null)}
                aria-label="Close reel viewer"
              >
                <X size={18} />
              </button>

              <div className="reel-theater-player">
                <button
                  type="button"
                  className="reel-nav-arrow left"
                  onClick={() => setActiveIndex((activeIndex - 1 + filteredReels.length) % filteredReels.length)}
                  aria-label="Previous reel"
                >
                  <ChevronLeft size={20} />
                </button>

                {activeReel.platform === 'instagram' ? (
                  <iframe
                    src={`https://www.instagram.com/reel/${activeReel.embed_code}/embed/captioned/`}
                    title={activeReel.title}
                    allow="autoplay; clipboard-write; encrypted-media; picture-in-picture"
                    allowFullScreen
                    className="reel-iframe-916"
                  />
                ) : (
                  <iframe
                    src={`https://www.youtube.com/embed/${activeReel.embed_code}?autoplay=1&rel=0&modestbranding=1`}
                    title={activeReel.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="reel-iframe-916"
                  />
                )}

                <button
                  type="button"
                  className="reel-nav-arrow right"
                  onClick={() => setActiveIndex((activeIndex + 1) % filteredReels.length)}
                  aria-label="Next reel"
                >
                  <ChevronRight size={20} />
                </button>
              </div>

              <div className="reel-theater-side">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                  <span className="adm-pill adm-pill-purple">{activeReel.category_tag}</span>
                  <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>
                    {activeIndex + 1} / {filteredReels.length}
                  </span>
                </div>

                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '19px', lineHeight: 1.35, color: '#0f172a', marginBottom: '12px' }}>
                  {activeReel.title}
                </h3>

                {matchedProduct && (
                  <div style={{ border: '1px solid #e2e8f0', borderRadius: '14px', padding: '12px', background: '#f8fafc', marginBottom: '14px' }}>
                    <div style={{ fontSize: '11px', fontWeight: 800, color: '#b91c24', textTransform: 'uppercase', marginBottom: '8px' }}>
                      Featured in This Reel
                    </div>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                      <img
                        src={matchedProduct.image_url || activeReel.poster_image}
                        alt={matchedProduct.title}
                        style={{ width: '64px', height: '78px', objectFit: 'cover', borderRadius: '8px' }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 800, fontSize: '14px', color: '#0f172a' }}>{matchedProduct.title}</div>
                        <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                          SKU: {matchedProduct.sku} • {matchedProduct.moq || `MOQ ${matchedProduct.moq_pieces} pcs`}
                        </div>
                        <div style={{ fontSize: '15px', fontWeight: 800, color: '#059669', marginTop: '4px' }}>
                          {formatMoney(matchedProduct.unit_price_inr || 395, currency)} / Pc
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '12px' }}>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        style={{ flex: 1 }}
                        onClick={() => addToQuoteCart(matchedProduct, 1)}
                      >
                        <ShoppingBag size={14} /> Add Set to Quote
                      </button>
                      <Link
                        href={`/products/${matchedProduct.slug}`}
                        className="btn btn-outline btn-sm"
                        onClick={() => setActiveIndex(null)}
                      >
                        View Catalog
                      </Link>
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: 'auto' }}>
                  <a
                    href={`https://api.whatsapp.com/send?phone=${BRAND.whatsappNumber}&text=${encodeURIComponent(
                      `Hello Ajmera Team, I just watched reel "${activeReel.title}" and want factory wholesale pricing for ${matchedProduct?.title || 'this collection'}.`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-sm"
                    style={{ background: '#16a34a', color: '#fff', fontWeight: 700 }}
                  >
                    <MessageCircle size={14} /> Get Price &amp; Video on WhatsApp
                  </a>
                  <a
                    href={activeReel.reel_url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-outline btn-sm"
                  >
                    <ExternalLink size={14} /> Open Original {activeReel.platform === 'instagram' ? 'Instagram Reel' : 'Video'}
                  </a>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
