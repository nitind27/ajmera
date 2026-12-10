import Link from 'next/link';
import { Sparkles, ArrowRight, Phone, Mail, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { safeCachedQuery } from '@/lib/db';
import { getSiteSettingsMap } from '@/lib/siteSettings';
import { LITTLE_WINGS_BRAND, KIDS_TURNKEY_PILLARS } from '@/lib/littleWingsData';
import LittleWingsClient from '@/components/LittleWingsClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Little Wings | India’s Profitable Kidswear Franchise & Wholesale (0–15 Years)',
  description:
    'Launch a Little Wings exclusive kidswear showroom (0–15 years) backed by Ajmera Fashion Limited. ₹20L–₹30L investment, 35%–42% margin & 12–24 month payback.',
};

const PILLAR_THEMES = [
  { bg: '#ecfdf5', fg: '#0f766e', border: '#a7f3d0' },
  { bg: '#fef3c7', fg: '#92400e', border: '#fde68a' },
];

export default async function KidsFranchisePage() {
  const [kidsProducts, settings] = await Promise.all([
    safeCachedQuery('kids:products', "SELECT * FROM products WHERE section_group = 'kids_collection' ORDER BY id ASC", [], 15000, []),
    getSiteSettingsMap(),
  ]);
  const lwPhone = settings.lw_phone || LITTLE_WINGS_BRAND.phone;
  const lwPhoneHref = `tel:${lwPhone.replace(/[^+\d]/g, '')}`;
  const lwEmail = settings.lw_email || LITTLE_WINGS_BRAND.email;

  return (
    <div className="lw-page">
      {/* Crisp Frosted Header */}
      <header className="lw-nav">
        <div className="container lw-nav-inner">
          <div className="fp-brand">
            <img
              src={LITTLE_WINGS_BRAND.logo}
              alt="Little Wings Logo"
              style={{ height: '46px', width: '46px', borderRadius: '10px', objectFit: 'cover', border: '1px solid #e7dfd3' }}
            />
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '18px', lineHeight: 1.1, color: '#0b162c' }}>
                Little Wings
              </div>
              <div style={{ fontSize: '10.5px', color: '#0f766e', fontWeight: 800, letterSpacing: '0.08em' }}>
                0–15 YEARS KIDSWEAR FRANCHISE
              </div>
            </div>
          </div>

          <nav className="lw-nav-links" aria-label="Little Wings navigation">
            <a href="#pillars">Store Advantages</a>
            <a href="#collections">Age Collections</a>
            <a href="#roi">Profit Simulator</a>
            <a href="#apply">Apply Now</a>
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <a href={lwPhoneHref} className="btn btn-outline btn-sm" style={{ borderColor: '#d6ccb9', color: '#0b162c', background: '#fff' }}>
              <Phone size={14} /> {lwPhone}
            </a>
            <a href="#apply" className="btn btn-primary btn-sm">
              Apply for Franchise
            </a>
          </div>
        </div>
      </header>

      {/* Cohesive Ivory + Navy + Teal Boutique Hero */}
      <section className="lw-hero-v2">
        <div className="container">
          <div className="lw-hero-v2-grid">
            <div>
              <div className="lw-badge-v2">
                <Sparkles size={13} /> High-Repeat Kidswear Retail • Backed by Ajmera Fashion
              </div>
              <h1 className="lw-h1">
                {settings.lw_headline}
              </h1>
              <p style={{ fontSize: '15.5px', color: '#475569', lineHeight: 1.7, maxWidth: '550px' }}>
                {settings.lw_subheadline}
              </p>

              <div className="lw-hero-card-grid">
                <div className="lw-mini-stat">
                  <span>Turnkey Investment</span>
                  <strong>{settings.lw_investment_label}</strong>
                </div>
                <div className="lw-mini-stat">
                  <span>Retail Gross Margin</span>
                  <strong>{settings.lw_margin_label}</strong>
                </div>
                <div className="lw-mini-stat">
                  <span>Showroom Footprint</span>
                  <strong>{settings.lw_area_label}</strong>
                </div>
                <div className="lw-mini-stat">
                  <span>Target Break-Even</span>
                  <strong>{settings.lw_payback_label}</strong>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                <a href="#roi" className="btn btn-primary">
                  Calculate Store Profit <ArrowRight size={16} />
                </a>
                <a href="#collections" className="btn btn-royal">
                  Explore 0–15 Yrs Catalog
                </a>
                <a href="#apply" className="btn btn-gold">
                  Reserve Your City
                </a>
              </div>
            </div>

            {/* High-Res Wide Hero Banner + Razor-Sharp Uncropped Kids Lookbook Grid */}
            <div className="lw-visual-stage">
              <div className="lw-hero-banner-wrap">
                <img
                  src="/images/hero/slide-6-kids-wear.jpg"
                  alt="Little Wings Exclusive Kidswear Franchise Showcase"
                  className="lw-hero-banner-img"
                />
                <span className="lw-stage-chip">
                  <ShieldCheck size={13} /> Surat Direct • 0% Royalty
                </span>
              </div>

              <div className="lw-visual-strip">
                {[
                  { src: '/images/kids/kids-lehenga-choli.jpg', label: 'Festive Ethnic' },
                  { src: '/images/kids/kids-kurta-sets.jpg', label: 'Boys Kurta' },
                  { src: '/images/kids/kids-dress.jpg', label: 'Party Frocks' },
                  { src: '/images/kids/kids-tops.jpg', label: 'Casual Tops' },
                ].map((tile) => (
                  <div key={tile.src} className="lw-strip-tile">
                    <div className="lw-strip-thumb">
                      <img src={tile.src} alt={tile.label} />
                    </div>
                    <span>{tile.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Coordinated 6 Store Advantage Pillars */}
      <section id="pillars" className="section">
        <div className="container">
          <div className="section-header-center">
            <div className="eyebrow" style={{ background: '#ecfdf5', color: '#0f766e' }}>
              Turnkey Store Support
            </div>
            <h2 className="section-title" style={{ color: '#0b162c' }}>
              6 Reasons <span>Little Wings</span> Outperforms Adult Retail
            </h2>
          </div>

          <div className="lw-pastel-grid">
            {KIDS_TURNKEY_PILLARS.map((p, idx) => {
              const theme = PILLAR_THEMES[idx % PILLAR_THEMES.length];
              return (
                <div key={p.title} className="lw-pastel-card">
                  <div
                    className="lw-step-num"
                    style={{ background: theme.bg, color: theme.fg, border: `1px solid ${theme.border}` }}
                  >
                    0{idx + 1}
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '19px', color: '#0b162c', marginBottom: '6px' }}>
                    {p.title}
                  </h3>
                  <p style={{ fontSize: '13.5px', color: '#475569' }}>{p.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <LittleWingsClient kidsProducts={kidsProducts} />

      {/* Harmonized Navy & Gold Little Wings Footer */}
      <footer className="fp-footer" style={{ background: '#0b162c', borderTop: '3px solid #c8943c' }}>
        <div className="container" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '18px' }}>
          <div>
            <strong style={{ fontFamily: 'var(--font-display)', fontSize: '19px', color: '#fff' }}>
              Little Wings — Exclusive Kidswear Franchise (0–15 Years)
            </strong>
            <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.78)', marginTop: '4px', display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
              <span>{LITTLE_WINGS_BRAND.address}</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <Mail size={13} /> {lwEmail}
              </span>
              <span>{lwPhone}</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <Link href="/" className="btn btn-outline btn-sm" style={{ background: 'transparent', color: '#fde68a', borderColor: 'rgba(253,230,138,0.4)' }}>
              Ajmera Fashion B2B Hub <ArrowUpRight size={14} />
            </Link>
            <Link href="/founder" target="_blank" rel="noopener noreferrer" className="btn btn-gold btn-sm">
              Founder Portfolio <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
