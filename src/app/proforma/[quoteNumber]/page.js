import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { query } from '@/lib/db';
import { BRAND, formatMoney } from '@/lib/siteData';
import PrintButton from '@/components/PrintButton';

export const dynamic = 'force-dynamic';

export default async function ProformaInvoicePage({ params }) {
  const { quoteNumber } = await params;
  const orders = await query('SELECT * FROM wholesale_orders WHERE quote_number = ? LIMIT 1', [quoteNumber]);
  const order = orders[0];
  if (!order) notFound();

  const items = await query('SELECT * FROM wholesale_order_items WHERE order_id = ? ORDER BY id ASC', [order.id]);

  return (
    <section className="section section-surface">
      <div className="container" style={{ maxWidth: '920px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '10px' }}>
          <Link href="/admin" className="btn btn-outline btn-sm">
            <ArrowLeft size={15} /> Back to Orders Panel
          </Link>
          <PrintButton />
        </div>

        <div className="seo-card" style={{ padding: '36px', background: '#fff', boxShadow: 'var(--shadow-md)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px', borderBottom: '2px solid var(--royal-deep)', paddingBottom: '20px', marginBottom: '22px' }}>
            <div>
              <img src={BRAND.logo} alt={BRAND.name} style={{ height: '48px', width: 'auto', marginBottom: '8px' }} />
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', color: 'var(--royal-deep)' }}>
                {BRAND.name}
              </h1>
              <div style={{ fontSize: '12.5px', color: 'var(--ink-muted)' }}>{BRAND.cin}</div>
              <div style={{ fontSize: '12.5px', color: 'var(--ink-muted)', maxWidth: '380px' }}>{BRAND.address}</div>
              <div style={{ fontSize: '12.5px', fontWeight: 600, marginTop: '4px' }}>
                {BRAND.phoneDisplay} • {BRAND.email}
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <span className="eyebrow" style={{ marginBottom: '8px' }}>PROFORMA GST QUOTE</span>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: 800, color: 'var(--crimson)' }}>
                {order.quote_number}
              </div>
              <div style={{ fontSize: '13px', color: 'var(--ink-muted)' }}>
                Status: <strong style={{ textTransform: 'uppercase' }}>{order.status}</strong>
              </div>
              <div style={{ fontSize: '13px', color: 'var(--ink-muted)' }}>
                Payment Terms: <strong>{order.payment_mode}</strong>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '18px', marginBottom: '24px', background: 'var(--surface)', padding: '16px', borderRadius: '12px' }}>
            <div>
              <div style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--crimson)', textTransform: 'uppercase' }}>
                Bill To / Buyer Details
              </div>
              <div style={{ fontWeight: 700, fontSize: '16px', marginTop: '4px' }}>
                {order.business_name || order.buyer_name}
              </div>
              <div style={{ fontSize: '13.5px' }}>Attn: {order.buyer_name}</div>
              <div style={{ fontSize: '13.5px', color: 'var(--ink-muted)' }}>
                {order.city ? `${order.city}, ` : ''}{order.country}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--royal)', textTransform: 'uppercase' }}>
                Tax &amp; Contact Verification
              </div>
              <div style={{ fontSize: '13.5px', marginTop: '4px' }}>
                <strong>GSTIN:</strong> {order.gstin || 'Unregistered / Export Buyer'}
              </div>
              <div style={{ fontSize: '13.5px' }}>
                <strong>Phone:</strong> {order.phone}
              </div>
              <div style={{ fontSize: '13.5px' }}>
                <strong>Total Volume:</strong> {order.total_pieces} Pieces
              </div>
            </div>
          </div>

          <table className="slab-table" style={{ marginBottom: '24px' }}>
            <thead>
              <tr>
                <th>#</th>
                <th>SKU &amp; HSN</th>
                <th>Catalog Description</th>
                <th>Sets</th>
                <th>Total Pcs</th>
                <th>Rate / Pc</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => (
                <tr key={item.id}>
                  <td>{idx + 1}</td>
                  <td>
                    <strong>{item.sku}</strong>
                    <div style={{ fontSize: '11px', color: 'var(--ink-muted)' }}>HSN: 5407</div>
                  </td>
                  <td>{item.title}</td>
                  <td>{item.sets_qty}</td>
                  <td>{item.pieces_qty} Pcs</td>
                  <td>{formatMoney(item.unit_price_inr, 'INR')}</td>
                  <td><strong>{formatMoney(item.line_total_inr, 'INR')}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px', alignItems: 'flex-end' }}>
            <div style={{ fontSize: '12.5px', color: 'var(--ink-muted)', maxWidth: '420px' }}>
              <strong>Dispatch &amp; Trade Terms:</strong>
              <p style={{ marginTop: '4px' }}>
                Goods dispatched within 24 hours of settlement confirmation from Ring Road, Surat.
                All pieces pass 5-stage QC (Color Bleeding, Fusing, Shrinkage, Finishing &amp; Dispatch).
              </p>
              {order.notes && <p style={{ marginTop: '6px' }}><strong>Buyer Note:</strong> {order.notes}</p>}
            </div>

            <div style={{ minWidth: '280px', background: 'var(--surface)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px', marginBottom: '6px' }}>
                <span>Subtotal</span>
                <strong>{formatMoney(order.subtotal_inr, 'INR')}</strong>
              </div>
              {order.discount_inr > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px', color: '#166534', marginBottom: '6px' }}>
                  <span>Bulk Tier Discount</span>
                  <strong>-{formatMoney(order.discount_inr, 'INR')}</strong>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px', marginBottom: '8px' }}>
                <span>Textile GST (5%)</span>
                <strong>{formatMoney(order.gst_inr, 'INR')}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: 800, color: 'var(--royal-deep)', paddingTop: '8px', borderTop: '1.5px solid var(--border)' }}>
                <span>Grand Total</span>
                <span>{formatMoney(order.total_inr, 'INR')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
