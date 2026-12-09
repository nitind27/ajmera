import Link from 'next/link';
import { BRAND } from '@/lib/siteData';

export default function PoliciesPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>Trade Policies &amp; Compliance</span>
          </div>
          <h1>Trade Terms, Privacy &amp; Exchange Policy</h1>
          <p>{BRAND.name} ({BRAND.cin}) — Transparent B2B wholesale, GST invoicing, and dispatch policies.</p>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="seo-card">
            <h3>1. B2B Wholesale &amp; MOQ Terms</h3>
            <p>
              All orders are processed strictly in set-wise wholesale lots as specified on each product page
              (typically 4, 6, 8, or 10 pieces per catalog set). Volume slab discounts (6% on 5–19 sets and
              12% on 20+ sets) apply automatically before 5% textile GST.
            </p>
          </div>
          <div className="seo-card">
            <h3>2. Transit Insurance, Refund &amp; Exchange Policy</h3>
            <p>
              Every bundle undergoes 5-stage QC before dispatch. In the rare case of manufacturing damage
              or wrong lot delivery, buyers can report the issue within 7 days of parcel receipt along
              with an unboxing video for 100% replacement or credit note adjustment.
            </p>
          </div>
          <div className="seo-card">
            <h3>3. Data Privacy &amp; GSTIN Security</h3>
            <p>
              Buyer GSTIN numbers, phone numbers, and Proforma RFQ records are stored securely inside
              Ajmera Fashion’s database solely for tax invoicing, transport tracking, and trade support.
              We never sell or share buyer data with third-party brokers.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
