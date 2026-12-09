import Link from 'next/link';
import { Award, ArrowRight, Instagram, Linkedin, Facebook, Twitter, Phone, Mail, ArrowUpRight } from 'lucide-react';
import { getSiteSettingsMap } from '@/lib/siteSettings';
import { FOUNDER_PROFILE, FOUNDER_VALUES, GROUP_BRANDS } from '@/lib/founderData';
import FounderPortfolioClient from '@/components/FounderPortfolioClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Ajay Ajmera — The Textile Man of India | Executive Founder Portfolio',
  description:
    'Official standalone executive portfolio of Mr. Ajay Ajmera, Founder & CEO of Ajmera Fashion Limited, Ajmera Trends & Little Wings.',
};

export default async function FounderPortfolioPage() {
  const settings = await getSiteSettingsMap();
  const founderRole = settings.founder_role || FOUNDER_PROFILE.role;
  const founderQuote = settings.founder_quote || FOUNDER_PROFILE.leaderQuote;
  const founderPhone = settings.founder_phone || FOUNDER_PROFILE.phone;
  const founderEmail = settings.founder_email || FOUNDER_PROFILE.email;
  return (
    <div className="fp-shell">
      {/* Standalone Bespoke Portfolio Header (No Wholesale Navbar) */}
      <header className="fp-topbar">
        <div className="container fp-topbar-inner">
          <div className="fp-brand">
            <div className="fp-monogram">AA</div>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '17px', lineHeight: 1.1 }}>
                Ajay Ajmera
              </div>
              <div style={{ fontSize: '11px', color: '#f6e7c8', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                {FOUNDER_PROFILE.moniker}
              </div>
            </div>
          </div>

          <nav className="fp-nav" aria-label="Founder portfolio navigation">
            <a href="#story">Story</a>
            <a href="#journey">Timeline</a>
            <a href="#awards">Awards</a>
            <a href="#book">Book</a>
            <a href="#media">Media</a>
            <a href="#connect">Connect</a>
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <a href="#connect" className="btn btn-gold btn-sm">
              Invite / Connect
            </a>
          </div>
        </div>
      </header>

      {/* Cinematic Obsidian & Gold Executive Hero */}
      <section className="fp-hero">
        <div className="container">
          <div className="fp-hero-grid">
            <div>
              <div className="hero-kicker">
                <Award size={14} /> Executive Founder Portfolio • Surat, India
              </div>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.3rem, 4.2vw, 3.6rem)', lineHeight: 1.08, fontWeight: 800, marginBottom: '12px' }}>
                Mr. Ajay <span style={{ color: '#f6e7c8' }}>Ajmera</span>
              </h1>
              <p style={{ color: '#f6e7c8', fontWeight: 700, fontSize: '15.5px', marginBottom: '14px' }}>
                {founderRole}
              </p>
              <p style={{ fontSize: '16px', color: 'rgba(255,255,255,0.85)', maxWidth: '580px', lineHeight: 1.7, marginBottom: '22px' }}>
                Revolutionizing Surat’s textile industry since 1992 — eliminating middlemen, empowering
                over 100,000+ retailers and 17,000+ women entrepreneurs, and building 250+ Ajmera
                Trends outlets across India and 30+ export nations.
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '26px' }}>
                <a href="#journey" className="btn btn-gold">
                  Explore 1973–2026 Journey
                  <ArrowRight size={16} />
                </a>
                <a href="#awards" className="btn btn-primary">
                  24+ Awards &amp; Honors
                </a>
                <a href="#media" className="btn btn-outline" style={{ background: 'rgba(255,255,255,0.08)', color: '#fff', borderColor: 'rgba(255,255,255,0.28)' }}>
                  Podcasts &amp; Josh Talks
                </a>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '16px', paddingTop: '18px', borderTop: '1px solid rgba(255,255,255,0.16)' }}>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <a href={FOUNDER_PROFILE.socials.instagram} target="_blank" rel="noreferrer" className="social-btn" aria-label="Instagram">
                    <Instagram size={16} />
                  </a>
                  <a href={FOUNDER_PROFILE.socials.linkedin} target="_blank" rel="noreferrer" className="social-btn" aria-label="LinkedIn">
                    <Linkedin size={16} />
                  </a>
                  <a href={FOUNDER_PROFILE.socials.facebook} target="_blank" rel="noreferrer" className="social-btn" aria-label="Facebook">
                    <Facebook size={16} />
                  </a>
                  <a href={FOUNDER_PROFILE.socials.twitter} target="_blank" rel="noreferrer" className="social-btn" aria-label="Twitter">
                    <Twitter size={16} />
                  </a>
                </div>
                <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.85)', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                  <a href={`tel:${founderPhone}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                    <Phone size={13} color="#f6e7c8" /> {founderPhone}
                  </a>
                  <a href={`mailto:${founderEmail}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                    <Mail size={13} color="#f6e7c8" /> {founderEmail}
                  </a>
                </div>
              </div>
            </div>

            <div className="fp-portrait-frame">
              <img
                src="/images/founder/portrait-hero.jpg"
                alt="Mr. Ajay Ajmera — The Textile Man of India"
                className="fp-portrait-img"
              />
              <div className="fp-portrait-tag">
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#f6e7c8', lineHeight: 1.4 }}>
                  &ldquo;{founderQuote}&rdquo;
                </div>
                <div style={{ fontSize: '11.5px', color: 'rgba(255,255,255,0.75)', marginTop: '4px' }}>
                  {FOUNDER_PROFILE.born} • {FOUNDER_PROFILE.hq}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Overlapping Architectural Impact Bar */}
      <div className="fp-float-metrics">
        <div className="container">
          <div className="fp-metrics-card">
            {FOUNDER_PROFILE.stats.map((st) => (
              <div key={st.label} className="fp-metric-cell">
                <div className="fp-metric-num">{st.value}</div>
                <div className="fp-metric-lbl">{st.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Biography, Vision & Ventures */}
      <section id="story" className="section">
        <div className="container">
          <div className="founder-grid">
            <div className="founder-photo-wrap">
              <img src="/images/founder/portrait-about.jpg" alt="Ajay Ajmera Story" />
              <div className="founder-float-badge">
                <div>
                  <strong>From Sikar to Global Textile Icon</strong>
                  <span>Featured in Forbes India • Josh Talks • Champions of Change</span>
                </div>
              </div>
            </div>

            <div>
              <div className="eyebrow eyebrow-royal">Biography &amp; Leadership Ethos</div>
              <h2 className="section-title">
                The Man Who Revolutionized <span>Textile Entrepreneurship</span>
              </h2>
              <p style={{ marginTop: '14px', color: 'var(--ink-muted)' }}>
                Born in Sikar, Rajasthan on 9 August 1973, Ajay Ajmera left formal schooling after Class 11
                and moved to Surat at 19. Starting as a textile broker in 1992, he mastered every stage of
                cloth trade before founding Ajmera Fashion in 2011—becoming Surat’s first major
                manufacturer to sell directly to small retailers and women entrepreneurs at mill rates.
              </p>

              <div className="pillars-grid">
                {FOUNDER_VALUES.map((val) => (
                  <div key={val.title} className="pillar-item">
                    <h4>{val.title}</h4>
                    <p>{val.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={{ marginTop: '56px' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', color: 'var(--royal-deep)', marginBottom: '18px' }}>
              Ventures Built Under Ajay Ajmera’s Leadership
            </h3>
            <div className="cards-grid-3">
              {GROUP_BRANDS.map((b) => (
                <div key={b.name} className="seo-card">
                  <div style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--crimson)', textTransform: 'uppercase' }}>
                    Ajmera Group Venture
                  </div>
                  <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '19px', margin: '4px 0' }}>{b.name}</h4>
                  <p>{b.role}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <FounderPortfolioClient />

      {/* Dedicated Minimal Executive Portfolio Footer (No Wholesale Clutter) */}
      <footer className="fp-footer">
        <div className="container" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '18px' }}>
          <div>
            <strong style={{ fontFamily: 'var(--font-display)', fontSize: '19px', color: '#fff' }}>
              Mr. Ajay Ajmera — {FOUNDER_PROFILE.moniker}
            </strong>
            <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.68)', marginTop: '4px' }}>
              Surana 101, Sahara Darwaja, Ring Road, Surat, Gujarat • {founderEmail} • {founderPhone}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <Link href="/" className="btn btn-outline btn-sm" style={{ background: 'transparent', color: '#f6e7c8', borderColor: 'rgba(246,231,200,0.4)' }}>
              Ajmera Fashion B2B Hub <ArrowUpRight size={14} />
            </Link>
            <Link href="/franchise" className="btn btn-gold btn-sm">
              Franchise Opportunity <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
