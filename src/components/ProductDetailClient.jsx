'use client';

import { useState } from 'react';
import { ShoppingBag, MessageCircle, FileText, Plus, Minus, TrendingUp, CheckCircle2 } from 'lucide-react';
import { useUi } from './UiContext';
import { BRAND, formatMoney } from '@/lib/siteData';
import PincodeChecker from './PincodeChecker';

export default function ProductDetailClient({ product }) {
  const { addToQuoteCart, openEnquiry, currency } = useUi();
  const [sets, setSets] = useState(1);

  const baseUnit = Number(product.unit_price_inr) || 395;
  const mrp = Number(product.suggested_mrp_inr) || Math.round(baseUnit * 1.75);
  const moqPcs = Number(product.moq_pieces) || 4;

  const discountPct = sets >= 20 ? 12 : sets >= 5 ? 6 : 0;
  const effectiveUnit = Math.round(baseUnit * (1 - discountPct / 100));
  const totalPcs = sets * moqPcs;
  const setTotal = totalPcs * effectiveUnit;
  const estRetailRevenue = totalPcs * mrp;
  const estProfit = estRetailRevenue - setTotal;
  const marginPct = Math.round(((mrp - effectiveUnit) / mrp) * 100);

  const waHref = `https://api.whatsapp.com/send?phone=${BRAND.whatsappNumber}&text=${encodeURIComponent(
    `Hello Ajmera Fashion, I am interested in SKU ${product.sku} (${product.title}) — ${sets} Set(s) / ${totalPcs} Pcs at ${formatMoney(
      effectiveUnit,
      currency
    )}/pc.`
  )}`;

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
        <span className="eyebrow" style={{ marginBottom: 0 }}>SKU: {product.sku}</span>
        <span className="eyebrow eyebrow-royal" style={{ marginBottom: 0 }}>{product.stock_status}</span>
        <span className="margin-pill">
          <TrendingUp size={13} /> ~{marginPct}% Retail Margin
        </span>
      </div>

      <h1 className="section-title" style={{ marginBottom: '10px' }}>{product.title}</h1>
      <p style={{ color: 'var(--ink-muted)', marginBottom: '18px' }}>{product.short_description}</p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '10px', marginBottom: '20px' }}>
        <div className="pillar-item" style={{ padding: '12px' }}>
          <div style={{ fontSize: '11px', color: 'var(--ink-muted)' }}>Fabric</div>
          <strong>{product.fabric}</strong>
        </div>
        <div className="pillar-item" style={{ padding: '12px' }}>
          <div style={{ fontSize: '11px', color: 'var(--ink-muted)' }}>Colorway</div>
          <strong>{product.color_name}</strong>
        </div>
        <div className="pillar-item" style={{ padding: '12px' }}>
          <div style={{ fontSize: '11px', color: 'var(--ink-muted)' }}>Occasion</div>
          <strong>{product.occasion}</strong>
        </div>
      </div>

      <div className="seo-card" style={{ background: 'var(--surface)', marginBottom: '20px' }}>
        <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--crimson)', marginBottom: '4px' }}>
          ASSORTMENT &amp; SET BREAKDOWN
        </div>
        <div style={{ fontSize: '14px', fontWeight: 600 }}>{product.assortment_note}</div>

        <table className="slab-table">
          <thead>
            <tr>
              <th>Order Tier</th>
              <th>Discount</th>
              <th>Rate / Piece</th>
              <th>Set Cost ({moqPcs} Pcs)</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ background: sets < 5 ? 'rgba(200,148,60,0.12)' : 'transparent' }}>
              <td>1 – 4 Sets</td>
              <td>Base Factory Rate</td>
              <td><strong>{formatMoney(baseUnit, currency)}</strong></td>
              <td>{formatMoney(baseUnit * moqPcs, currency)}</td>
            </tr>
            <tr style={{ background: sets >= 5 && sets < 20 ? 'rgba(200,148,60,0.12)' : 'transparent' }}>
              <td>5 – 19 Sets</td>
              <td><strong style={{ color: '#166534' }}>6% Bulk Off</strong></td>
              <td><strong>{formatMoney(Math.round(baseUnit * 0.94), currency)}</strong></td>
              <td>{formatMoney(Math.round(baseUnit * 0.94) * moqPcs, currency)}</td>
            </tr>
            <tr style={{ background: sets >= 20 ? 'rgba(200,148,60,0.12)' : 'transparent' }}>
              <td>20+ Sets</td>
              <td><strong style={{ color: '#166534' }}>12% Super-Stockist</strong></td>
              <td><strong>{formatMoney(Math.round(baseUnit * 0.88), currency)}</strong></td>
              <td>{formatMoney(Math.round(baseUnit * 0.88) * moqPcs, currency)}</td>
            </tr>
          </tbody>
        </table>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginTop: '14px' }}>
          <div>
            <div style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>Select Set Quantity (1 Set = {moqPcs} Pcs)</div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '12px', background: '#fff', border: '1.5px solid var(--border)', borderRadius: '999px', padding: '6px 14px', marginTop: '6px' }}>
              <button
                type="button"
                onClick={() => setSets((s) => Math.max(1, s - 1))}
                style={{ border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex' }}
                aria-label="Decrease sets"
              >
                <Minus size={16} />
              </button>
              <strong style={{ fontSize: '15px' }}>{sets} Set(s) ({totalPcs} Pcs)</strong>
              <button
                type="button"
                onClick={() => setSets((s) => s + 1)}
                style={{ border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex' }}
                aria-label="Increase sets"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>Wholesale Total (Excl. 5% GST)</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '26px', fontWeight: 800, color: 'var(--royal-deep)' }}>
              {formatMoney(setTotal, currency)}
            </div>
            <div style={{ fontSize: '12.5px', color: '#166534', fontWeight: 700 }}>
              Est. Retail Profit: +{formatMoney(estProfit, currency)} (MRP {formatMoney(mrp, currency)}/pc)
            </div>
          </div>
        </div>

        {/* Visual Retail Margin Meter */}
        <div className="qv-margin-box" style={{ marginTop: '14px', marginBottom: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>
            <span>Factory Cost ({100 - marginPct}%): <strong>{formatMoney(setTotal, currency)}</strong></span>
            <span style={{ color: '#059669' }}>Your Retail Margin (~{marginPct}%): +{formatMoney(estProfit, currency)}</span>
          </div>
          <div className="profit-meter-track">
            <div className="profit-meter-cost" style={{ width: `${Math.max(25, 100 - marginPct)}%` }} />
            <div className="profit-meter-gain" style={{ width: `${marginPct}%` }} />
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '18px' }}>
        <button
          type="button"
          onClick={() => addToQuoteCart(product, sets, true)}
          className="btn btn-primary"
        >
          <ShoppingBag size={17} />
          Add {sets} Set(s) to Quote Cart
        </button>
        <a href={waHref} target="_blank" rel="noreferrer" className="btn btn-royal">
          <MessageCircle size={17} />
          Share SKU on WhatsApp
        </a>
        <a href={product.catalog_pdf || BRAND.brochurePdf} target="_blank" rel="noreferrer" className="btn btn-outline">
          <FileText size={16} />
          Catalog PDF
        </a>
        <button
          type="button"
          onClick={() => openEnquiry('video_call', `Live Inspection: ${product.sku} - ${product.title}`)}
          className="btn btn-gold"
        >
          Inspect Live on Video Call
        </button>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', fontSize: '13px', color: 'var(--ink-muted)' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
          <CheckCircle2 size={15} color="#166534" /> 5-Stage Lab Tested
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
          <CheckCircle2 size={15} color="#166534" /> GST Invoice Provided
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
          <CheckCircle2 size={15} color="#166534" /> 24-Hr Surat Dispatch
        </span>
      </div>

      <PincodeChecker />
    </div>
  );
}
