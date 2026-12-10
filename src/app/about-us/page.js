import Link from 'next/link';
import { safeCachedQuery } from '@/lib/db';
import { WHY_CHOOSE_STATS, FOUNDER_PILLARS, QUALITY_TESTS, PRODUCTION_STAGES, BRAND } from '@/lib/siteData';

export const dynamic = 'force-dynamic';

export default async function AboutPage() {
  const leadership = await safeCachedQuery('home:leadership', 'SELECT * FROM leadership ORDER BY display_order ASC', [], 15000, []);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>About &amp; Leadership</span>
          </div>
          <h1>About Ajmera Fashion Limited</h1>
          <p>
            {BRAND.cin} — Celebrating 32+ years of textile craftsmanship in Surat, empowering over
            100,000+ retailers, 250+ franchise stores, and global importers across 30+ countries.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="founder-grid">
            <div className="founder-photo-wrap">
              <img src="/images/brand/company-story.webp" alt="Ajmera Fashion Limited Manufacturing" />
              <div className="founder-float-badge">
                <div>
                  <strong>Ajay Ajmera</strong>
                  <span>Founder &amp; CEO • &ldquo;The Textile Man of India&rdquo;</span>
                </div>
                <span style={{ fontWeight: 700 }}>Since 1992</span>
              </div>
            </div>

            <div>
              <div className="eyebrow">Our Legacy &amp; Vision</div>
              <h2 className="section-title">
                Building India’s Most Trusted <span>Wholesale Textile Ecosystem</span>
              </h2>
              <p style={{ marginTop: '14px', color: 'var(--ink-muted)' }}>
                Founded by Ajay Ajmera, Ajmera Fashion Limited unites traditional Indian weaving heritage
                with modern B2B supply-chain transparency — enabling boutiques, showrooms, and retail
                franchises to source directly at Surat factory prices.
              </p>

              <div className="pillars-grid">
                {FOUNDER_PILLARS.map((p) => (
                  <div key={p.title} className="pillar-item">
                    <h4>{p.title}</h4>
                    <p>{p.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={{ marginTop: '56px' }}>
            <h2 className="section-title" style={{ marginBottom: '24px' }}>
              Executive <span>Leadership Team</span>
            </h2>
            <div className="leadership-grid">
              {leadership.map((leader) => {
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
                          style={{ display: 'inline-block', marginTop: '10px', fontSize: '12.5px', fontWeight: 700, color: 'var(--royal)' }}
                        >
                          View Ajay Ajmera Portfolio →
                        </Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="section section-surface">
        <div className="container">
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

      <section className="section">
        <div className="container">
          <div className="seo-grid">
            <div className="seo-card">
              <h3>5-Stage Quality Control Lab</h3>
              <ul className="seo-bullets">
                {QUALITY_TESTS.map((t) => (
                  <li key={t.name}>
                    <strong>{t.name}:</strong> {t.desc}
                  </li>
                ))}
              </ul>
            </div>
            <div className="seo-card">
              <h3>Production Workflow (10 Lacs Pcs/Month)</h3>
              <ul className="seo-bullets">
                {PRODUCTION_STAGES.map((s) => (
                  <li key={s.step}>
                    <strong>Stage {s.step}:</strong> {s.name}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
