'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FileText, ShoppingBag, MessageSquare, Heart, Share2, Check, Eye } from 'lucide-react';
import { useUi } from './UiContext';
import { BRAND, formatMoney } from '@/lib/siteData';

const SWATCH_PALETTES = [
  [
    { name: 'Royal Maroon', hex: '#881337' },
    { name: 'Emerald Green', hex: '#047857' },
    { name: 'Zari Gold', hex: '#b45309' },
    { name: 'Peacock Navy', hex: '#1e3a8a' },
  ],
  [
    { name: 'Crimson Red', hex: '#b91c24' },
    { name: 'Mustard Ochre', hex: '#ca8a04' },
    { name: 'Wine Plum', hex: '#6b21a8' },
    { name: 'Teal Silk', hex: '#0f766e' },
  ],
];

export default function ProductCard({ product, square = false, showCatalog = false }) {
  const {
    openEnquiry,
    openQuickView,
    addToQuoteCart,
    currency,
    toggleShortlist,
    isShortlisted,
    resellerMode,
    applyResellerMarkup,
  } = useUi();
  const [copied, setCopied] = useState(false);
  const [swatchIdx, setSwatchIdx] = useState(0);

  const rawUnitPrice = Number(product.unit_price_inr) || 395;
  const unitPrice = applyResellerMarkup(rawUnitPrice);
  const mrp = Number(product.suggested_mrp_inr) || Math.round(rawUnitPrice * 1.75);
  const moqPcs = Number(product.moq_pieces) || 4;
  const setPrice = unitPrice * moqPcs;
  const marginPct = Math.max(25, Math.round(((mrp - rawUnitPrice) / mrp) * 100));
  const saved = isShortlisted(product.id);
  const palette = SWATCH_PALETTES[(Number(product.id) || 0) % SWATCH_PALETTES.length];
  const activeSwatch = swatchIdx === 0 && product.color_name ? product.color_name : palette[swatchIdx].name;

  const handleResellerShare = async () => {
    const pitch = `✨ *${product.title}* (SKU: ${product.sku})\nFabric: ${product.fabric} | Color: ${activeSwatch}\nRetail Price: ₹${mrp} | Reseller Margin Ready!\nOrder via Ajmera Fashion Hub.`;
    try {
      await navigator.clipboard.writeText(pitch);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(pitch)}`, '_blank');
    }
  };

  return (
    <article className="product-card">
      <div className={`product-thumb ${square ? 'product-thumb-square' : ''}`}>
        <Link href={`/products/${product.slug}`} style={{ display: 'block', width: '100%', height: '100%' }}>
          <img src={product.image_url} alt={product.title} loading="lazy" />
          <span className="product-vignette" aria-hidden="true" />
        </Link>
        {product.badge && (
          <span
            className={`product-badge product-badge-glass ${
              product.badge === 'Factory Rate' || product.badge === 'Trending' || product.badge === 'Palmera Edit'
                ? 'product-badge-crimson'
                : ''
            }`}
          >
            {product.badge}
          </span>
        )}
        <div className="product-thumb-actions">
          <button
            type="button"
            onClick={() => toggleShortlist(product)}
            title={saved ? 'Remove from Shortlist' : 'Save to Shortlist'}
            aria-label="Toggle shortlist"
            className={`product-icon-btn ${saved ? 'is-saved' : ''}`}
          >
            <Heart size={15} fill={saved ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            onClick={handleResellerShare}
            title="Copy Reseller WhatsApp Pitch"
            aria-label="Share reseller pitch"
            className={`product-icon-btn ${copied ? 'is-copied' : ''}`}
          >
            {copied ? <Check size={15} /> : <Share2 size={15} />}
          </button>
        </div>

        <button
          type="button"
          className="product-quickview-pill"
          onClick={() => openQuickView(product)}
        >
          <Eye size={13} /> Quick View &amp; Slabs
        </button>
      </div>

      <div className="product-body">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
          <span className="product-fabric" style={{ marginBottom: 0 }}>
            {product.fabric || 'Wholesale Fabric'}
          </span>
          <span style={{ fontSize: '11px', fontWeight: 700, color: '#166534', background: '#ecfdf5', padding: '2px 7px', borderRadius: '999px' }}>
            {resellerMode ? 'Reseller Retail Price' : `~${marginPct}% Margin`}
          </span>
        </div>

        <Link href={`/products/${product.slug}`}>
          <h3 className="product-title">{product.title}</h3>
        </Link>

        {/* Interactive Assorted Shade Swatches */}
        <div className="product-swatch-row">
          <div className="product-swatch-dots">
            {palette.map((sw, idx) => (
              <button
                key={sw.name}
                type="button"
                aria-label={`Select shade ${sw.name}`}
                title={sw.name}
                className={`product-swatch-dot ${swatchIdx === idx ? 'active' : ''}`}
                style={{ backgroundColor: sw.hex }}
                onClick={() => setSwatchIdx(idx)}
              />
            ))}
          </div>
          <span className="product-swatch-label">
            SKU: <strong>{product.sku}</strong> • {activeSwatch}
          </span>
        </div>

        <div className="product-meta">
          <span className="product-price">
            {formatMoney(unitPrice, currency)} / Pc{' '}
            <span style={{ fontWeight: 500, fontSize: '11.5px', color: 'var(--ink-muted)' }}>
              ({formatMoney(setPrice, currency)} / Set)
            </span>
          </span>
          <span>MOQ: {moqPcs} Pcs Set</span>
        </div>

        <div className="product-profit-strip" title={`Est. Retail MRP ${formatMoney(mrp, currency)} per pc`}>
          <div className="product-profit-track">
            <span className="product-profit-fill" style={{ width: `${Math.min(82, marginPct + 14)}%` }} />
          </div>
          <small>MRP {formatMoney(mrp, currency)}</small>
        </div>

        <div className="product-actions">
          <button
            type="button"
            onClick={() => addToQuoteCart(product, 1, true)}
            className="btn btn-primary btn-sm"
          >
            <ShoppingBag size={13} />
            Add Set
          </button>
          {showCatalog ? (
            <a
              href={product.catalog_pdf || BRAND.brochurePdf}
              target="_blank"
              rel="noreferrer"
              className="btn btn-outline btn-sm"
            >
              <FileText size={13} />
              Catalog
            </a>
          ) : (
            <button
              type="button"
              onClick={() => openEnquiry('wholesale', `${product.title} (${product.sku})`)}
              className="btn btn-outline btn-sm"
            >
              <MessageSquare size={13} />
              Enquire
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
