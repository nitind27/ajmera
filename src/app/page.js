import Link from 'next/link';
import { ArrowRight, Sparkles, Building2, Globe, ShieldCheck, ShoppingBag } from 'lucide-react';
import HeroSlider from '@/components/HeroSlider';
import ProductCard from '@/components/ProductCard';
import SmartRecommender from '@/components/SmartRecommender';
import ProfitSimulator from '@/components/ProfitSimulator';
import {
  VirtualShowroomSection,
  RangeShowcaseSection,
  VideoGallerySection,
  ReviewsSection,
} from '@/components/HomeClientSections';
import InstagramReelsSection from '@/components/InstagramReelsSection';
import { getHomepageData } from '@/lib/catalogQueries';
import {
  WHY_CHOOSE_STATS,
  FOUNDER_PILLARS,
  SIGNATURE_COLLECTIONS,
  QUALITY_TESTS,
  PRODUCTION_STAGES,
  FRANCHISE_MODELS,
  EXPORT_COUNTRIES,
  SEO_SECTIONS,
} from '@/lib/siteData';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const data = await getHomepageData();

  return (
    <>
      {/* 1. Asymmetric Editorial B2B Hero */}
      <HeroSlider />

      {/* 1B. Live Surat Dispatch Pulse Ribbon (Powered by MySQL wholesale_orders & exp_shipments) */}
      {(data.dispatchCities || []).length > 0 && (
        <div style={{ background: '#0b162c', borderBottom: '1px solid rgba(200, 148, 60, 0.25)', padding: '8px 0', color: '#e2e8f0', fontSize: '12px' }}>
          <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }} />
              <strong style={{ color: '#fde68a' }}>LIVE SURAT DISPATCH CORRIDORS:</strong>
              <span>{data.dispatchCities.join('  •  ')}</span>
            </div>
            <Link href="/track-order" style={{ color: '#6ee7b7', fontWeight: 700, whiteSpace: 'nowrap' }}>
              Track LR / Shipment →
            </Link>
          </div>
        </div>
      )}

      {/* 2. Why Choose Us Reconciled Metrics */}
      <section className="section section-surface">
        <div className="container">
          <div className="section-header-center">
            <div className="eyebrow">Unified Textile Powerhouse</div>
            <h1 className="section-title">
              Why 100,000+ Businesses Trust <span>Ajmera Fashion Limited</span>
            </h1>
            <p className="section-subtitle" style={{ marginInline: 'auto' }}>
              Factory-direct manufacturing, transparent per-piece &amp; set MOQ pricing, 250+ FOFO
              franchise outlets, and worldwide export compliance.
            </p>
          </div>

          <div className="stats-grid">
            {WHY_CHOOSE_STATS.map((stat) => (
              <div key={stat.unit} className="stat-card">
                <div className="stat-icon-ring">
                  <img src={stat.icon} alt={stat.unit} />
                </div>
                <div className="stat-number">{stat.number}</div>
                <div className="stat-unit">{stat.unit}</div>
                <p className="stat-text">{stat.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Visual Shop-by-Category Grid (Inspired by ajmerafashion.com) */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <div className="eyebrow eyebrow-royal">Factory-Direct Manufacturing</div>
              <h2 className="section-title">
                Shop by <span>Wholesale Category</span>
              </h2>
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <Link href="/shop" className="btn btn-gold btn-sm">
                <ShoppingBag size={14} /> Single-Piece Online Shop
              </Link>
              <Link href="/products" className="btn btn-outline btn-sm">
                All 38+ Catalogs <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          <div className="home-cat-grid home-cat-bento">
            {data.categories.slice(0, 9).map((cat, idx) => (
              <Link
                key={cat.id}
                href={`/category/${cat.slug}`}
                className={`home-cat-card ${idx === 0 ? 'home-cat-featured' : ''}`}
              >
                <img src={cat.image_url} alt={cat.name} loading="lazy" />
                <div className="home-cat-overlay">
                  {idx === 0 && (
                    <span className="home-cat-featured-tag">Flagship Factory Collection</span>
                  )}
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#fde68a', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                    {cat.subcategory_count}+ Styles
                  </div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: idx === 0 ? '24px' : '17px', fontWeight: 700, lineHeight: 1.2 }}>
                    {cat.name}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. D2C Single-Piece Online Shopping Spotlight (ajmerafashion.in Hub) */}
      <section className="section-sm section-surface">
        <div className="container">
          <div className="d2c-promo-band">
            <div>
              <div className="hero-kicker" style={{ background: 'rgba(255,255,255,0.12)', color: '#fde68a' }}>
                <ShoppingBag size={13} /> Online Shopping Store • Single-Piece &amp; Bulk
              </div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.7rem, 3vw, 2.4rem)', lineHeight: 1.15, marginBottom: '12px' }}>
                Want Sample Pieces or Boutique Online Shopping?
              </h2>
              <p style={{ fontSize: '15px', color: 'rgba(255,255,255,0.86)', lineHeight: 1.65, maxWidth: '540px', marginBottom: '20px' }}>
                Shop single pieces or ready wholesale sets online — featuring <strong>Palmera Couture
                &amp; Apricot Linen Sarees</strong>, festive Kurtis, Little Wings Kids Wear &amp;
                cotton bedsheets with live Bag Checkout and GST Billing.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                <Link href="/shop" className="btn btn-gold">
                  <ShoppingBag size={16} /> Shop Online Now (/shop)
                  <ArrowRight size={15} />
                </Link>
                <Link href="/b2b-portal" className="btn btn-outline" style={{ background: 'rgba(255,255,255,0.08)', color: '#fff', borderColor: 'rgba(255,255,255,0.28)' }}>
                  <ShieldCheck size={15} /> Register GST Account
                </Link>
              </div>
            </div>

            <div className="shop-hero-showcase">
              <Link href="/shop" className="shop-hero-card">
                <img src="/images/products/palmera-adhira-276.png" alt="Palmera Adhira" />
                <span>Palmera Sarees</span>
              </Link>
              <Link href="/shop" className="shop-hero-card">
                <img src="/images/products/af-kurti-1.jpg" alt="Ethnic Kurtis" />
                <span>Festive Kurtis</span>
              </Link>
              <Link href="/shop" className="shop-hero-card">
                <img src="/images/products/af-lehenga-1.jpg" alt="Bridal Lehengas" />
                <span>Bridal Lehengas</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Signature Collections Bento */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header-center">
            <div className="eyebrow">Signature Wholesale Edits</div>
            <h2 className="section-title">
              Curated <span>Collections</span>
            </h2>
          </div>

          <div className="collections-grid">
            {SIGNATURE_COLLECTIONS.map((col) => (
              <Link key={col.title} href={col.href} className="collection-card">
                <img src={col.image} alt={col.title} />
                <div className="collection-overlay">
                  <div className="collection-sub">{col.subtitle}</div>
                  <h3 className="collection-title">{col.title}</h3>
                  <p className="collection-desc">{col.description}</p>
                  <span className="collection-link">
                    Explore Collection <ArrowRight size={15} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Palmera, Sarees, Suits & Kurtis Live Quote Catalog */}
      <RangeShowcaseSection
        palmeraEdit={data.palmeraEdit}
        sareeRange={data.sareeRange}
        suitRange={data.suitRange}
        kurtiRange={data.kurtiRange}
      />

      {/* 7. Smart Stock Assortment Recommender (B2B Growth Feature) */}
      <SmartRecommender products={data.allProducts} />

      {/* 6. Founder & Executive Leadership Team (merged from afsurat.com + ajmerafashion.com) */}
      <section className="section">
        <div className="container">
          <div className="founder-grid" style={{ marginBottom: '48px' }}>
            <div className="founder-photo-wrap">
              <img
                src="/images/brand/awards_06.jpg"
                alt="Ajay Ajmera — Founder & CEO of Ajmera Fashion Limited"
              />
              <div className="founder-float-badge">
                <div>
                  <strong>Ajay Ajmera</strong>
                  <span>Founder &amp; CEO • &ldquo;The Textile Man of India&rdquo;</span>
                </div>
                <span
                  style={{
                    background: 'var(--crimson)',
                    color: '#fff',
                    padding: '6px 12px',
                    borderRadius: '999px',
                    fontSize: '12px',
                    fontWeight: 700,
                  }}
                >
                  Since 1992
                </span>
              </div>
            </div>

            <div>
              <div className="eyebrow eyebrow-royal">Corporate Governance &amp; Craft</div>
              <h2 className="section-title">
                From Surat’s Looms to <span>Global Retail Leadership</span>
              </h2>
              <p style={{ marginTop: '14px', color: 'var(--ink-muted)' }}>
                Ajmera Fashion Limited bridges traditional Indian textile craftsmanship with modern
                enterprise supply-chain transparency — offering GST-ready wholesale invoicing, live
                video-call inspections, and zero-royalty retail franchises.
              </p>

              <div className="pillars-grid">
                {FOUNDER_PILLARS.map((pillar) => (
                  <div key={pillar.title} className="pillar-item">
                    <h4>{pillar.title}</h4>
                    <p>{pillar.desc}</p>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                <Link href="/founder" target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                  Open Ajay Ajmera Portfolio
                  <ArrowRight size={16} />
                </Link>
                <Link href="/about-us" className="btn btn-outline">
                  Company &amp; Leadership
                </Link>
                <Link href="/investors" className="btn btn-outline">
                  Investor Relations
                </Link>
              </div>
            </div>
          </div>

          <div className="leadership-grid">
            {data.leadership.map((leader) => {
              const isAjay = leader.name.toLowerCase().includes('ajay');
              return (
                <article key={leader.id} className="leader-card">
                  <Link
                    href={isAjay ? '/founder' : '/about-us'}
                    target={isAjay ? '_blank' : undefined}
                    rel={isAjay ? 'noopener noreferrer' : undefined}
                    style={{ display: 'block' }}
                  >
                    <img src={leader.photo_url} alt={leader.name} />
                  </Link>
                  <div style={{ padding: '18px' }}>
                    <div style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--crimson)', textTransform: 'uppercase' }}>
                      {leader.role}
                    </div>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '19px', margin: '4px 0 8px' }}>
                      {leader.name}
                    </h3>
                    <p style={{ fontSize: '13px', color: 'var(--ink-muted)' }}>{leader.bio}</p>
                    {isAjay && (
                      <Link
                        href="/founder"
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          marginTop: '10px',
                          fontSize: '12.5px',
                          fontWeight: 700,
                          color: 'var(--royal)',
                        }}
                      >
                        Open Executive Portfolio <ArrowRight size={13} />
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Virtual Showroom / Video Call Experience */}
      <VirtualShowroomSection />

      {/* 8. Quality Control Section */}
      <section className="section process-band" style={{ backgroundImage: "url('/images/bg/qty-bg.jpg')" }}>
        <div className="container process-inner">
          <div className="section-header-center">
            <div className="eyebrow" style={{ background: 'rgba(255,255,255,0.14)', color: '#f6ead3' }}>
              5-Stage Lab Verification
            </div>
            <h2 className="section-title" style={{ color: '#fff' }}>
              Strict <span style={{ color: '#f6ead3' }}>Quality Control</span> Standards
            </h2>
          </div>

          <div className="qc-grid">
            {QUALITY_TESTS.map((test) => (
              <div key={test.name} className="qc-card">
                <div className="qc-icon-box">
                  <img src={test.icon} alt={test.name} />
                </div>
                <h4>{test.name}</h4>
                <p>{test.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Latest Arrivals */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <div className="eyebrow">Direct Factory Lots</div>
              <h2 className="section-title">
                Explore Our <span>Latest Wholesale Lots</span>
              </h2>
            </div>
            <Link href="/products" className="btn btn-outline">
              Open Full Catalog <ArrowRight size={15} />
            </Link>
          </div>

          <div className="cards-grid-4">
            {data.latestArrivals.map((item) => (
              <ProductCard key={item.id} product={item} showCatalog />
            ))}
          </div>
        </div>
      </section>

      {/* 10. Ajmera Trends FOFO Franchise Preview */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <div>
              <div className="eyebrow">250+ Stores • 0% Royalty</div>
              <h2 className="section-title">
                Ajmera Trends <span>FOFO Franchise Models</span>
              </h2>
              <p className="section-subtitle">
                Start your own ethnic fashion showroom with brand-assisted interiors, 5-year agreement,
                and ~14–18 month payback potential.
              </p>
            </div>
            <Link href="/franchise" className="btn btn-primary">
              <Building2 size={16} />
              Launch Interactive ROI Calculator
            </Link>
          </div>

          <div className="models-grid">
            {FRANCHISE_MODELS.map((m) => (
              <Link key={m.id} href={`/franchise?model=${m.id}`} className="model-card model-card-luxury">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--crimson)' }}>{m.royalty}</div>
                  <span className="model-royalty-chip">0% Royalty</span>
                </div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '19px', color: 'var(--royal-deep)' }}>
                  {m.name}
                </h3>
                <div style={{ fontSize: '26px', fontWeight: 800, color: 'var(--ink)' }}>{m.investmentLabel}</div>
                <div style={{ fontSize: '13px', color: 'var(--ink-muted)' }}>
                  Area: <strong>{m.area}</strong> • Zone: <strong>{m.exclusivity}</strong>
                </div>
                <div className="model-payback-bar">
                  <span style={{ width: `${Math.min(92, m.grossMarginPct * 2)}%` }} />
                </div>
                <div style={{ fontSize: '13px', color: '#166534', fontWeight: 700 }}>
                  Est. Margin: {m.grossMarginPct}% • Payback ~{m.paybackMonths} Mos
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 10B. Retailer Profit & 90-Day Turnover Simulator */}
      <section className="section">
        <div className="container">
          <ProfitSimulator />
        </div>
      </section>

      {/* 11. Kids Collection Limited Edition */}
      <section className="section section-surface">
        <div className="container">
          <div className="kids-showcase">
            <div className="kids-promo-panel">
              <div>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    background: 'rgba(255,255,255,0.16)',
                    padding: '6px 12px',
                    borderRadius: '999px',
                  }}
                >
                  <Sparkles size={13} /> Little Wings Kids
                </div>
                <h3>KIDS WEAR TREND COLLECTION</h3>
                <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.86)' }}>
                  40+ Boys &amp; Girls wholesale subcategories covering Festive Lehengas, Kurta Sets, Party
                  Dresses, Tops &amp; Everyday Wear.
                </p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '24px' }}>
                <Link href="/category/kids-wear" className="btn btn-gold btn-sm">
                  Explore Kids Catalog <ArrowRight size={15} />
                </Link>
                <Link
                  href="/kids-franchise"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-sm"
                  style={{ background: 'rgba(255,255,255,0.16)', color: '#fff' }}
                >
                  Little Wings Franchise
                </Link>
              </div>
            </div>

            <div className="cards-grid-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))' }}>
              {data.kidsCollection.map((item) => (
                <ProductCard key={item.id} product={item} square />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 12. Global Export Countries Band */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <div className="eyebrow eyebrow-royal">Global Shipping • IEC &amp; Multi-Currency</div>
              <h2 className="section-title">
                Exporting Across <span>30+ Countries</span> Worldwide
              </h2>
            </div>
            <Link href="/exports" className="btn btn-royal btn-sm">
              <Globe size={15} />
              Open Export Desk &amp; Calculator
            </Link>
          </div>

          <div className="export-flags-grid">
            {EXPORT_COUNTRIES.map((country) => (
              <div key={country.code} className="export-country-card">
                <img src={`https://flagcdn.com/w160/${country.code}.png`} alt={country.name} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '14px' }}>{country.name}</div>
                  <div style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>{country.transitDays}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 12.5 Shoppable Instagram Reels & Lookbook Shorts */}
      <InstagramReelsSection reels={data.reels} products={data.allProducts} />

      {/* 13. YouTube Video Gallery */}
      <VideoGallerySection />

      {/* 14. Production Strength (7 Stages) */}
      <section className="section process-band process-band-crimson" style={{ backgroundImage: "url('/images/bg/strength-bg.jpg')" }}>
        <div className="container process-inner">
          <div className="section-header-center">
            <div className="eyebrow" style={{ background: 'rgba(255,255,255,0.14)', color: '#f6ead3' }}>
              10 Lacs Pieces / Month Capacity
            </div>
            <h2 className="section-title" style={{ color: '#fff' }}>
              End-to-End <span style={{ color: '#f6ead3' }}>Production Strength</span>
            </h2>
          </div>

          <div className="prod-grid">
            {PRODUCTION_STAGES.map((stage) => (
              <div key={stage.step} className="prod-step">
                <div className="prod-step-num">STAGE {stage.step}</div>
                <div className="prod-circle">
                  <img src={stage.icon} alt={stage.name} />
                </div>
                <h4>{stage.name}</h4>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 16. Verified Reviews & Blogs & Authority Overview */}
      <ReviewsSection testimonials={data.testimonials} />

      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <div className="eyebrow">Textile Insights &amp; Market Guides</div>
              <h2 className="section-title">
                Latest <span>Blogs</span>
              </h2>
            </div>
            <Link href="/blogs" className="btn btn-outline btn-sm">
              All Articles <ArrowRight size={14} />
            </Link>
          </div>

          <div className="cards-grid-4">
            {data.blogs.map((blog) => (
              <article key={blog.id} className="blog-card">
                <Link href={`/blogs/${blog.slug}`} className="blog-thumb">
                  <img src={blog.image_url} alt={blog.title} loading="lazy" />
                </Link>
                <div className="blog-body">
                  <span style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--crimson)', textTransform: 'uppercase', marginBottom: '6px' }}>
                    {blog.category_label}
                  </span>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '17px', lineHeight: 1.35, marginBottom: '8px' }}>
                    {blog.title}
                  </h3>
                  <p style={{ fontSize: '13px', color: 'var(--ink-muted)', marginBottom: '14px', flex: 1 }}>
                    {blog.excerpt}
                  </p>
                  <Link href={`/blogs/${blog.slug}`} className="btn btn-outline btn-sm">
                    Read Article <ArrowRight size={14} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-sm section-surface" style={{ borderTop: '1px solid var(--border)' }}>
        <div className="container">
          <div className="seo-grid">
            {SEO_SECTIONS.map((sec) => (
              <div key={sec.heading} className="seo-card">
                <h3>{sec.heading}</h3>
                <p>{sec.body}</p>
                {sec.bullets && (
                  <ul className="seo-bullets">
                    {sec.bullets.map((b) => (
                      <li key={b.label}>
                        <strong>{b.label}:</strong> {b.detail}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
