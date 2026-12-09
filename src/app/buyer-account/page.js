import Link from 'next/link';
import BuyerAccountClient from '@/components/BuyerAccountClient';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Retailer & B2B Buyer Account Ledger | Ajmera Fashion',
  description:
    'Log in with your registered Phone or GSTIN to download GST invoices, track LR dispatch, claim ₹999 sample box credits, generate White-Label Reseller Lookbooks, and 1-click reorder wholesale lots.',
};

export default async function BuyerAccountPage() {
  let catalogProducts = [];
  try {
    catalogProducts = await query(
      'SELECT id, sku, title, slug, fabric, category_slug, color_name, unit_price_inr, suggested_mrp_inr, moq_pieces, image_url FROM products ORDER BY id ASC LIMIT 24'
    );
  } catch {
    catalogProducts = [];
  }

  return (
    <>
      <section className="page-hero no-print">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>Buyer Dashboard</span>
          </div>
          <h1>B2B Buyer Ledger, White-Label Studio &amp; 1-Click Reorder</h1>
          <p>
            View all past wholesale quotes, print tax invoices, generate your own branded
            White-Label Lookbook PDF with custom margins, or 1-click reorder previous lots.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <BuyerAccountClient catalogProducts={catalogProducts} />
        </div>
      </section>
    </>
  );
}
