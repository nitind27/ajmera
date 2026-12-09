import Link from 'next/link';
import { CheckCircle2, ShieldCheck, ArrowRight } from 'lucide-react';
import ProfitSimulator from '@/components/ProfitSimulator';

export default function ProposalPage() {
  const comparisons = [
    {
      area: 'Architecture & Speed',
      oldSites: 'Fragmented across 3 disconnected domains (ajmerafashion.com Bootstrap/jQuery, afsurat.com corporate brochure, ajmerafashion.in Shopify)',
      newSite: 'Single unified Next.js 15 App Router + MySQL platform loading locally in sub-second with zero 502 external failures.',
    },
    {
      area: 'Catalog Completeness',
      oldSites: 'afsurat.com had 14/20 empty categories & 7/12 blank product thumbnails; ajmerafashion.in only stocked 2 collections (Sarees & Bedsheets).',
      newSite: 'All 12 apparel & textile categories populated (38 SKUs) with clean photography, accurate colorways, and multi-filter discovery.',
    },
    {
      area: 'B2B Pricing, MOQ & Slabs',
      oldSites: 'afsurat.com hid all prices behind enquiry forms; ajmerafashion.com had no cart or set-wise MOQ rules.',
      newSite: 'Live per-piece + full-set pricing, automatic 6% (5–19 sets) & 12% (20+ sets) bulk slabs, retail margin badges & multi-currency (INR/USD/AED/GBP).',
    },
    {
      area: 'Proforma RFQ & GST Billing',
      oldSites: 'Manual phone/WhatsApp follow-ups without instant GST proforma quotes or unified order tracking.',
      newSite: 'Slide-over Quote Cart generating instant MySQL-backed Proforma Invoices (/proforma/RFQ-...) with 5% GST, GSTIN & Print-to-PDF.',
    },
    {
      area: 'Franchise & Investor Credibility',
      oldSites: 'Empty Investor library ("No documents found"), empty partner reviews on afsurat.com, generic @gmail.com email, QA tag G-QA7ATEST2 in production.',
      newSite: 'Interactive 4-model FOFO ROI Estimator, populated Investor Governance Library, 10 verified reviews, official trade@afsurat.com identity & hardened headers.',
    },
  ];

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>Executive Upgrade Proposal</span>
          </div>
          <h1>Ajmera Fashion Digital Transformation Blueprint</h1>
          <p>
            How unifying Ajmera Fashion’s corporate trust, FOFO franchise engine, and live B2B
            wholesale commerce into one high-conversion platform drives higher order values and
            global buyer confidence.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="seo-card" style={{ overflowX: 'auto', marginBottom: '44px' }}>
            <h2 className="section-title" style={{ fontSize: '26px', marginBottom: '18px' }}>
              Before vs. After: <span>Why This Platform Wins</span>
            </h2>
            <table className="slab-table">
              <thead>
                <tr>
                  <th>Business Capability</th>
                  <th>Existing Websites (ajmerafashion.com / afsurat.com / .in)</th>
                  <th>New Unified Next.js + MySQL Platform</th>
                </tr>
              </thead>
              <tbody>
                {comparisons.map((row) => (
                  <tr key={row.area}>
                    <td style={{ fontWeight: 700, color: 'var(--royal-deep)' }}>{row.area}</td>
                    <td style={{ color: 'var(--ink-muted)' }}>{row.oldSites}</td>
                    <td style={{ color: '#14532d', fontWeight: 600 }}>
                      <CheckCircle2 size={14} style={{ display: 'inline', marginRight: '6px', verticalAlign: 'middle' }} />
                      {row.newSite}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ProfitSimulator />

          <div style={{ marginTop: '40px', display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center' }}>
            <Link href="/products" className="btn btn-primary">
              Test Live B2B Catalog &amp; Quote Cart <ArrowRight size={16} />
            </Link>
            <Link href="/franchise" className="btn btn-royal">
              Test FOFO Franchise ROI Calculator
            </Link>
            <Link href="/admin" className="btn btn-gold">
              <ShieldCheck size={16} />
              View Live MySQL / phpMyAdmin Data
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
