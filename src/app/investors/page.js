import Link from 'next/link';
import { FileText, ShieldCheck } from 'lucide-react';
import { safeCachedQuery } from '@/lib/db';
import { BRAND } from '@/lib/siteData';

export const dynamic = 'force-dynamic';

export default async function InvestorsPage() {
  const [docs, leadership] = await Promise.all([
    safeCachedQuery('investors:docs', 'SELECT * FROM investor_documents ORDER BY published_date DESC', [], 15000, []),
    safeCachedQuery('home:leadership', 'SELECT * FROM leadership ORDER BY display_order ASC', [], 15000, []),
  ]);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>Investor Relations &amp; Governance</span>
          </div>
          <h1>Investor Relations &amp; Corporate Governance</h1>
          <p>
            {BRAND.name} ({BRAND.cin}) — Transparent corporate disclosures, unit economics, and
            export trade compliance documentation.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <div className="eyebrow eyebrow-royal">Corporate Filings &amp; Policies</div>
              <h2 className="section-title">
                Verified <span>Investor Library</span>
              </h2>
            </div>
            <a href={`mailto:${BRAND.investorEmail}`} className="btn btn-outline btn-sm">
              <ShieldCheck size={15} />
              {BRAND.investorEmail}
            </a>
          </div>

          <div className="seo-grid" style={{ marginBottom: '56px' }}>
            {docs.map((doc) => (
              <div key={doc.id} className="seo-card" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <span className="eyebrow" style={{ marginBottom: 0 }}>{doc.doc_type}</span>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--royal)' }}>{doc.fiscal_year}</span>
                </div>
                <h3>{doc.title}</h3>
                <p style={{ flex: 1 }}>{doc.summary}</p>
                <a href={doc.file_url} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm" style={{ width: 'fit-content' }}>
                  <FileText size={14} />
                  Download Document PDF
                </a>
              </div>
            ))}
          </div>

          <h2 className="section-title" style={{ marginBottom: '24px' }}>
            Executive <span>Board &amp; Leadership</span>
          </h2>
          <div className="leadership-grid">
            {leadership.map((leader) => (
              <article key={leader.id} className="leader-card">
                <img src={leader.photo_url} alt={leader.name} />
                <div style={{ padding: '18px' }}>
                  <div style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--crimson)', textTransform: 'uppercase' }}>
                    {leader.role}
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '19px', margin: '4px 0 8px' }}>
                    {leader.name}
                  </h3>
                  <p style={{ fontSize: '13px', color: 'var(--ink-muted)' }}>{leader.bio}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
