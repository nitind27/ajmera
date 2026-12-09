'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { X, ShoppingBag, MessageCircle, ExternalLink, TrendingUp, Plus, Minus, Sparkles, CheckCircle2 } from 'lucide-react';
import { useUi } from './UiContext';
import { BRAND, formatMoney } from '@/lib/siteData';

export default function ProductQuickViewModal() {
  const { quickViewProduct, closeQuickView, addToQuoteCart, openEnquiry, currency, applyResellerMarkup } = useUi();
  const [sets, setSets] = useState(1);

  useEffect(() => {
    setSets(1);
  }, [quickViewProduct?.id]);

  useEffect(() => {
    if (!quickViewProduct) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => e.key === 'Escape' && closeQuickView();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [quickViewProduct, closeQuickView]);

  if (!quickViewProduct || typeof document === 'undefined') return null;

  const p = quickViewProduct;
  const rawUnit = Number(p.unit_price_inr) || 395;
  const discountPct = sets >= 20 ? 12 : sets >= 5 ? 6 : 0;
  const effectiveUnit = applyResellerMarkup(Math.round(rawUnit * (1 - discountPct / 100)));
  const mrp = Number(p.suggested_mrp_inr) || Math.round(rawUnit * 1.75);
  const moqPcs = Number(p.moq_pieces) || 4;
  const totalPcs = sets * moqPcs;
  const setTotal = totalPcs * effectiveUnit;
  const marginPct = Math.max(25, Math.round(((mrp - effectiveUnit) / mrp) * 100));
  const estProfit = Math.max(0, totalPcs * mrp - setTotal);

  const waHref = `https://api.whatsapp.com/send?phone=${BRAND.whatsappNumber}&text=${encodeURIComponent(
    `Hello Ajmera Fashion, Quick-View enquiry for SKU ${p.sku} (${p.title}) — ${sets} Set(s) (${totalPcs} Pcs) at ${formatMoney(effectiveUnit, currency)}/pc.`
  )}`;

  return createPortal(
    <div className="modal-backdrop" onClick={closeQuickView}>
      <div
        className="qv-modal-card"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={`Quick view ${p.title}`}
      >
        <button type="button" className="qv-close-btn" onClick={closeQuickView} aria-label="Close quick view">
          <X size={18} />
        </button>

        <div className="qv-media-pane">
          <img src={p.image_url} alt={p.title} />
          {p.badge && <span className="qv-badge">{p.badge}</span>}
          <span className="qv-sku-chip">SKU: {p.sku}</span>
        </div>

        <div className="qv-info-pane">
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '8px' }}>
            <span className="eyebrow" style={{ marginBottom: 0 }}>{p.fabric || 'Wholesale Textile'}</span>
            <span className="margin-pill"><TrendingUp size={12} /> ~{marginPct}% Margin</span>
          </div>

          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '22px', lineHeight: 1.25, color: 'var(--royal-deep)', marginBottom: '8px' }}>
            {p.title}
          </h2>
          <p style={{ fontSize: '13.5px', color: 'var(--ink-muted)', marginBottom: '14px' }}>
            {p.short_description || `Direct Surat factory catalog — ${p.color_name || 'Assorted shades'}, ${p.occasion || 'Festive & Wholesale'}.`}
          </p>

          {/* Retail Profit Meter Bar */}
          <div className="qv-margin-box">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>
              <span>Factory: <strong>{formatMoney(effectiveUnit, currency)}</strong>/pc</span>
              <span style={{ color: '#059669' }}>Est. Profit: +{formatMoney(estProfit, currency)} (MRP {formatMoney(mrp, currency)})</span>
            </div>
            <div className="profit-meter-track">
              <div className="profit-meter-cost" style={{ width: `${Math.max(25, 100 - marginPct)}%` }} />
              <div className="profit-meter-gain" style={{ width: `${marginPct}%` }} />
            </div>
          </div>

          {/* Bulk Slab Pills */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '8px', marginBottom: '14px' }}>
            {[
              { label: '1 Set Trial', count: 1, tag: 'Factory Rate' },
              { label: '5 Sets Pack', count: 5, tag: '6% Off' },
              { label: '20 Sets Bulk', count: 20, tag: '12% Off' },
            ].map((tier) => (
              <button
                key={tier.count}
                type="button"
                className={`qv-tier-btn ${sets >= tier.count && (tier.count === 20 || (tier.count === 5 && sets < 20) || (tier.count === 1 && sets < 5)) ? 'active' : ''}`}
                onClick={() => setSets(tier.count)}
              >
                <strong>{tier.label}</strong>
                <span>{tier.tag}</span>
              </button>
            ))}
          </div>

          {/* Quantity & Live Total */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '16px', padding: '10px 12px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
              <button type="button" className="qv-qty-btn" onClick={() => setSets((s) => Math.max(1, s - 1))} aria-label="Decrease sets">
                <Minus size={14} />
              </button>
              <strong style={{ fontSize: '14px' }}>{sets} Set ({totalPcs} Pcs)</strong>
              <button type="button" className="qv-qty-btn" onClick={() => setSets((s) => s + 1)} aria-label="Increase sets">
                <Plus size={14} />
              </button>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '11px', color: '#64748b' }}>Wholesale Total (Excl. GST)</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 800, color: '#0f172a' }}>
                {formatMoney(setTotal, currency)}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
            <button
              type="button"
              className="btn btn-primary"
              style={{ flex: 1 }}
              onClick={() => {
                addToQuoteCart(p, sets, true);
                closeQuickView();
              }}
            >
              <ShoppingBag size={16} /> Add {sets} Set(s) to Quote
            </button>
            <a href={waHref} target="_blank" rel="noreferrer" className="btn btn-royal">
              <MessageCircle size={16} /> WhatsApp
            </a>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', paddingTop: '10px', borderTop: '1px solid #e2e8f0', fontSize: '12.5px' }}>
            <button
              type="button"
              style={{ border: 'none', background: 'transparent', color: '#b91c24', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '5px', padding: 0 }}
              onClick={() => {
                closeQuickView();
                openEnquiry('video_call', `Live Inspection: ${p.sku} - ${p.title}`);
              }}
            >
              <Sparkles size={13} /> Inspect Live on Video Call
            </button>
            <Link
              href={`/products/${p.slug}`}
              onClick={closeQuickView}
              style={{ fontWeight: 700, color: '#13294b', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
            >
              Full Product Specs <ExternalLink size={12} />
            </Link>
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <CheckCircle2 size={13} color="#059669" /> Direct Surat Factory • 24-Hr Dispatch • Pan-India &amp; Export GST Billing
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
