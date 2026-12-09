import Link from 'next/link';
import { CheckCircle2, Phone } from 'lucide-react';
import FranchiseForm from '@/components/FranchiseForm';
import FranchiseRoiCalculator from '@/components/FranchiseRoiCalculator';
import { BRAND } from '@/lib/siteData';

export default function FranchisePage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>Ajmera Trends FOFO Franchise</span>
          </div>
          <h1>Ajmera Fashion Limited — Retail Franchise &amp; ROI Hub</h1>
          <p>
            Join 250+ Ajmera Trends outlets nationwide with 4 turnkey FOFO models (₹12.5 Lakhs to
            ₹1.12 Crore), zero franchise royalty, brand-assisted interiors, and ~15-month payback.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <FranchiseRoiCalculator />

          <div className="founder-grid" style={{ alignItems: 'start' }}>
            <div>
              <img
                src="/images/brand/franchise-store.jpg"
                alt="Ajmera Trends Franchise Storefront"
                style={{ borderRadius: '18px', marginBottom: '24px', boxShadow: 'var(--shadow-md)' }}
              />
              <h2 className="section-title" style={{ fontSize: '28px', marginBottom: '14px' }}>
                Why Partner with <span>Ajmera Trends?</span>
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '22px' }}>
                {[
                  'Zero Royalty Model — Keep 100% of your retail store profit',
                  'Territory Exclusivity from 2 km radius up to 15 km city protection',
                  'Brand-assisted store interiors, merchandising & staff training',
                  'Direct Surat manufacturer pricing with 38% to 43% gross margin',
                  '5-year renewable agreement with fast seasonal stock replenishment',
                ].map((point) => (
                  <div key={point} className="showroom-feat">
                    <CheckCircle2 size={18} />
                    <span>{point}</span>
                  </div>
                ))}
              </div>
              <a href={`tel:${BRAND.franchisePhone}`} className="btn btn-royal btn-sm">
                <Phone size={15} />
                Franchise Desk: {BRAND.franchisePhone}
              </a>
            </div>

            <FranchiseForm defaultModel="model_b_26l" />
          </div>
        </div>
      </section>
    </>
  );
}
