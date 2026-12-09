'use client';

import { useMemo, useState } from 'react';
import {
  Printer,
  MessageCircle,
  CheckSquare,
  Square,
  Sparkles,
  ShoppingBag,
  ClipboardPaste,
  Download,
  Sliders,
} from 'lucide-react';
import { formatMoney } from '@/lib/siteData';
import { useUi } from './UiContext';
import { STATUS_THEMES, downloadStatusStoryPng } from '@/lib/statusPosterCanvas';

const REGION_MIXES = {
  up_bihar: {
    label: 'UP, Bihar & Jharkhand (Wedding & Daily Wear)',
    weights: { saree: 0.45, kurti: 0.2, suit: 0.15, lehenga: 0.1, 'kids-wear': 0.1 },
  },
  gujarat_raj: {
    label: 'Gujarat & Rajasthan (Festive Bandhani & Kurtis)',
    weights: { saree: 0.35, kurti: 0.25, lehenga: 0.2, suit: 0.1, 'kids-wear': 0.1 },
  },
  maha_mp: {
    label: 'Maharashtra & MP (Paithani Silk & Casual Suits)',
    weights: { saree: 0.45, suit: 0.25, kurti: 0.15, 'kids-wear': 0.15 },
  },
  south: {
    label: 'South India (Pure Zari Silk & Ethnic Boutiques)',
    weights: { saree: 0.55, lehenga: 0.2, kurti: 0.15, 'kids-wear': 0.1 },
  },
  export: {
    label: 'International Boutiques (NRIs, UK/UAE/USA)',
    weights: { saree: 0.4, lehenga: 0.3, kurti: 0.15, suit: 0.15 },
  },
};

const BUDGET_PRESETS = [
  { label: '₹25,000 Trial Pack', value: 25000 },
  { label: '₹50,000 Festive Starter', value: 50000 },
  { label: '₹1,00,000 Showroom Lot', value: 100000 },
  { label: '₹2,50,000 Super-Stockist', value: 250000 },
];

export function parseWhatsappOrderLines(rawText, products) {
  const lines = String(rawText || '')
    .split(/[\n,;]+/)
    .map((l) => l.trim())
    .filter(Boolean);
  const matched = [];
  for (const line of lines) {
    const qtyMatch = line.match(/(\d+)\s*(?:set|sets|pc|pcs|x)?\b/i);
    const sets = Math.max(1, Math.min(50, qtyMatch ? Number(qtyMatch[1]) : 1));
    const cleanQuery = line
      .replace(/(\d+)\s*(?:set|sets|pc|pcs|x)?/gi, ' ')
      .replace(/[-:]/g, ' ')
      .trim()
      .toLowerCase();
    if (!cleanQuery) continue;
    const words = cleanQuery.split(/\s+/).filter((w) => w.length >= 2);
    let best = null;
    let bestScore = 0;
    for (const p of products) {
      const hay = `${p.sku} ${p.title} ${p.category_slug} ${p.fabric}`.toLowerCase();
      let score = 0;
      if (hay.includes(cleanQuery)) score += 10;
      for (const w of words) {
        if (hay.includes(w)) score += 3;
      }
      if (score > bestScore) {
        bestScore = score;
        best = p;
      }
    }
    if (best && bestScore >= 3) {
      const existing = matched.find((m) => m.product.id === best.id);
      if (existing) existing.sets += sets;
      else matched.push({ product: best, sets, raw: line });
    }
  }
  return matched;
}

export default function CatalogBuilderClient({ products = [] }) {
  const { addBundleToQuoteCart, setCartOpen } = useUi();
  const [activeTab, setActiveTab] = useState('starter'); // 'starter' | 'paste' | 'lookbook'

  // State + Budget Combo State
  const [budgetInr, setBudgetInr] = useState(50000);
  const [regionKey, setRegionKey] = useState('up_bihar');

  // Paste Order Importer State
  const [pasteInput, setPasteInput] = useState('Adhira 276 - 3 sets\nKurti - 2 sets\nBridal Lehenga - 2 sets');

  // White-Label Lookbook & 9:16 Status Maker State
  const [selectedIds, setSelectedIds] = useState(() => products.slice(0, 6).map((p) => p.id));
  const [shopBrand, setShopBrand] = useState('Ajmera Fashion Authorized Lookbook');
  const [shopPhone, setShopPhone] = useState('+91-98250-11223');
  const [markupPct, setMarkupPct] = useState(25);
  const [hideSku, setHideSku] = useState(false);
  const [posterTheme, setPosterTheme] = useState('Wedding Couture');

  const starterCombo = useMemo(() => {
    const mix = REGION_MIXES[regionKey] || REGION_MIXES.up_bihar;
    const picked = [];
    for (const [catSlug, weight] of Object.entries(mix.weights)) {
      const catBudget = budgetInr * weight;
      const pool = products.filter((p) => String(p.category_slug || '').toLowerCase().includes(catSlug));
      const candidates = pool.length > 0 ? pool : products;
      let spent = 0;
      for (const p of candidates.slice(0, 4)) {
        const setCost = (Number(p.unit_price_inr) || 395) * (Number(p.moq_pieces) || 4);
        if (spent + setCost <= catBudget * 1.15 || picked.length === 0) {
          const sets = Math.max(1, Math.min(8, Math.round(catBudget / candidates.slice(0, 3).length / setCost) || 1));
          picked.push({ product: p, sets, setCost });
          spent += sets * setCost;
        }
        if (spent >= catBudget) break;
      }
    }
    const totalCost = picked.reduce((s, x) => s + x.sets * x.setCost, 0);
    const totalSets = picked.reduce((s, x) => s + x.sets, 0);
    const estRetail = picked.reduce(
      (s, x) => s + x.sets * (Number(x.product.moq_pieces) || 4) * (Number(x.product.suggested_mrp_inr) || Math.round((Number(x.product.unit_price_inr) || 395) * 1.75)),
      0
    );
    return { picked, totalCost, totalSets, estRetail };
  }, [budgetInr, regionKey, products]);

  const parsedPasteItems = useMemo(() => parseWhatsappOrderLines(pasteInput, products), [pasteInput, products]);

  const toggleId = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id].slice(0, 16)
    );
  };

  const chosen = useMemo(() => products.filter((p) => selectedIds.includes(p.id)), [products, selectedIds]);

  const calcSellingPrice = (base) => Math.round((Number(base) || 395) * (1 + Number(markupPct) / 100));

  const whatsappText = useMemo(() => {
    const lines = chosen.map(
      (p, idx) =>
        `${idx + 1}. *${p.title}* (${p.fabric || 'Silk Blend'})\n   Price: *₹${calcSellingPrice(
          p.unit_price_inr
        ).toLocaleString('en-IN')} / Pc*`
    );
    return `✨ *${shopBrand}* — Curated Collection (${chosen.length} Designs)\n\n${lines.join(
      '\n\n'
    )}\n\nReply with Item # to confirm order!`;
  }, [chosen, shopBrand, markupPct]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '26px' }}>
      {/* Interactive Mode Switcher */}
      <div className="tabs-bar no-print">
        <button
          type="button"
          className={`tab-pill ${activeTab === 'starter' ? 'active' : ''}`}
          onClick={() => setActiveTab('starter')}
        >
          <Sparkles size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> State + Budget Shop Starter Builder
        </button>
        <button
          type="button"
          className={`tab-pill ${activeTab === 'paste' ? 'active' : ''}`}
          onClick={() => setActiveTab('paste')}
        >
          <ClipboardPaste size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Paste WhatsApp Order → Auto Cart
        </button>
        <button
          type="button"
          className={`tab-pill ${activeTab === 'lookbook' ? 'active' : ''}`}
          onClick={() => setActiveTab('lookbook')}
        >
          <Sliders size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> White-Label PDF &amp; 9:16 Status Poster Studio
        </button>
      </div>

      {/* ===================== 1. STATE + BUDGET SHOP STARTER COMBO BUILDER ===================== */}
      {activeTab === 'starter' && (
        <div className="adm-panel">
          <div className="adm-panel-head">
            <div>
              <h3>State-Wise &amp; Fixed-Budget Shop Starter Architect</h3>
              <p style={{ fontSize: '13px', color: '#64748b', marginTop: '3px' }}>
                Apna budget aur state market choose karein — wahan ke sabse fast-selling saree, suit, kurti &amp; kids sets auto-pack hokar Quote Cart me ready milenge.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                addBundleToQuoteCart(starterCombo.picked.map((x) => ({ ...x.product, sets: x.sets })));
                setCartOpen(true);
              }}
            >
              <ShoppingBag size={15} /> Load All {starterCombo.totalSets} Sets into Quote Cart
            </button>
          </div>

          <div className="form-grid" style={{ marginBottom: '18px' }}>
            <div className="form-field">
              <label>Target Market / State Demand Ratio</label>
              <select value={regionKey} onChange={(e) => setRegionKey(e.target.value)}>
                {Object.entries(REGION_MIXES).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label>Opening Stock Budget</label>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {BUDGET_PRESETS.map((b) => (
                  <button
                    key={b.value}
                    type="button"
                    className={`btn btn-sm ${budgetInr === b.value ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => setBudgetInr(b.value)}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="adm-kpi-grid" style={{ marginBottom: '18px' }}>
            <div className="adm-kpi-card"><div className="adm-kpi-top"><span>Curated Designs</span></div><div className="adm-kpi-val">{starterCombo.picked.length} Catalogs</div><div className="adm-kpi-sub">{starterCombo.totalSets} Total Sets</div></div>
            <div className="adm-kpi-card"><div className="adm-kpi-top"><span>Est. Factory Total</span></div><div className="adm-kpi-val">{formatMoney(starterCombo.totalCost, 'INR')}</div><div className="adm-kpi-sub">Eligible for Bulk Slabs</div></div>
            <div className="adm-kpi-card"><div className="adm-kpi-top"><span>Est. Retail Resale Value</span></div><div className="adm-kpi-val" style={{ color: '#059669' }}>{formatMoney(starterCombo.estRetail, 'INR')}</div><div className="adm-kpi-sub">Projected +40–55% Gross Profit</div></div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(235px, 1fr))', gap: '14px' }}>
            {starterCombo.picked.map(({ product: p, sets, setCost }) => (
              <div key={p.id} style={{ border: '1px solid #e2e8f0', borderRadius: '14px', padding: '12px', display: 'flex', gap: '10px', alignItems: 'center', background: '#fff' }}>
                <img src={p.image_url} alt={p.title} style={{ width: '56px', height: '72px', objectFit: 'cover', borderRadius: '8px' }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#b91c24', textTransform: 'uppercase' }}>{p.category_slug}</div>
                  <div style={{ fontWeight: 700, fontSize: '13px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.title}</div>
                  <div style={{ fontSize: '11.5px', color: '#475569' }}>{sets} Set(s) • ₹{setCost.toLocaleString('en-IN')}/set</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===================== 2. PASTE WHATSAPP ORDER LIST -> AUTO CART ===================== */}
      {activeTab === 'paste' && (
        <div className="adm-panel">
          <div className="adm-panel-head">
            <div>
              <h3>Smart Paste WhatsApp List → Instant Quote Cart</h3>
              <p style={{ fontSize: '13px', color: '#64748b', marginTop: '3px' }}>
                Seedha dealer ka WhatsApp message paste karein (jaise &ldquo;Adhira 5 set, Kurti 4 set, Lehenga 2 set&rdquo;) — system SKU match karke Quote Cart bhar dega.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={parsedPasteItems.length === 0}
              onClick={() => {
                addBundleToQuoteCart(parsedPasteItems.map((m) => ({ ...m.product, sets: m.sets })));
                setCartOpen(true);
              }}
            >
              <ShoppingBag size={14} /> Import {parsedPasteItems.length} Matched SKUs to Cart
            </button>
          </div>

          <div className="founder-grid" style={{ alignItems: 'start' }}>
            <div className="form-field">
              <label>Paste Plain-Text Order List (1 Item Per Line or Comma)</label>
              <textarea
                rows={7}
                value={pasteInput}
                onChange={(e) => setPasteInput(e.target.value)}
                placeholder="Example:&#10;Adhira 276 - 5 sets&#10;Womaniya 2502 - 3 sets&#10;Kids Kurta - 4 sets"
                style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1.5px solid #cbd5e1', fontFamily: 'inherit', fontSize: '14px' }}
              />
            </div>

            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '14px' }}>
              <div style={{ fontSize: '12px', fontWeight: 800, color: '#0f172a', marginBottom: '10px', textTransform: 'uppercase' }}>
                Live Parsed Matches ({parsedPasteItems.length})
              </div>
              {parsedPasteItems.length === 0 ? (
                <div style={{ fontSize: '13px', color: '#64748b' }}>Type product name or SKU code on left to preview auto-matched items.</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {parsedPasteItems.map(({ product: p, sets }) => (
                    <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', padding: '8px 10px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                      <div>
                        <strong style={{ fontSize: '13px' }}>{p.title}</strong>
                        <div style={{ fontSize: '11px', color: '#64748b' }}>SKU: {p.sku} • ₹{p.unit_price_inr}/Pc ({p.moq_pieces} pcs/set)</div>
                      </div>
                      <span className="adm-pill adm-pill-green">{sets} Set(s)</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================== 3. WHITE-LABEL PDF & 9:16 STATUS POSTER STUDIO ===================== */}
      {activeTab === 'lookbook' && (
        <>
          <div className="adm-panel no-print">
            <div className="adm-panel-head">
              <div>
                <h3>Customize White-Label Lookbook PDF &amp; 9:16 Status Posters</h3>
                <p style={{ fontSize: '13px', color: '#64748b', marginTop: '3px' }}>
                  Apna brand naam aur margin set karein — customer PDF print karein ya kisi bhi card par 9:16 WhatsApp Status HD PNG download karein!
                </p>
              </div>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-royal btn-sm" onClick={() => window.print()}>
                  <Printer size={15} /> Print / Save Branded PDF
                </button>
                <a
                  href={`https://api.whatsapp.com/send?text=${encodeURIComponent(whatsappText)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary btn-sm"
                >
                  <MessageCircle size={15} /> Share Lookbook on WhatsApp
                </a>
              </div>
            </div>

            <div className="form-grid" style={{ marginBottom: '18px' }}>
              <div className="form-field">
                <label>Lookbook Header / Your Boutique Name</label>
                <input value={shopBrand} onChange={(e) => setShopBrand(e.target.value)} />
              </div>
              <div className="form-field">
                <label>Customer Order WhatsApp # (For 9:16 Posters)</label>
                <input value={shopPhone} onChange={(e) => setShopPhone(e.target.value)} />
              </div>
              <div className="form-field">
                <label>Margin Markup (%)</label>
                <select value={markupPct} onChange={(e) => setMarkupPct(Number(e.target.value))}>
                  <option value={0}>0% (Direct Factory Rates)</option>
                  <option value={15}>+15% Wholesale Margin</option>
                  <option value={25}>+25% Boutique Retail</option>
                  <option value={40}>+40% Festive Markup</option>
                  <option value={60}>+60% Premium Showroom</option>
                </select>
              </div>
              <div className="form-field">
                <label>9:16 Status Poster Theme</label>
                <select value={posterTheme} onChange={(e) => setPosterTheme(e.target.value)}>
                  {Object.keys(STATUS_THEMES).map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-field form-field-full">
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                  <input type="checkbox" checked={hideSku} onChange={(e) => setHideSku(e.target.checked)} />
                  Hide Factory SKU Codes in Client Printout
                </label>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(195px, 1fr))', gap: '10px', maxHeight: '260px', overflowY: 'auto', padding: '4px' }}>
              {products.map((p) => {
                const active = selectedIds.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => toggleId(p.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '8px',
                      borderRadius: '10px',
                      border: `1.5px solid ${active ? '#b91c24' : '#e2e8f0'}`,
                      background: active ? '#fff1f2' : '#fff',
                      textAlign: 'left',
                      cursor: 'pointer',
                    }}
                  >
                    <img src={p.image_url} alt={p.title} style={{ width: '40px', height: '48px', objectFit: 'cover', borderRadius: '6px' }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '12px', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {p.title}
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>Factory ₹{p.unit_price_inr}</div>
                    </div>
                    {active ? <CheckSquare size={16} color="#b91c24" /> : <Square size={16} color="#94a3b8" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="adm-panel lookbook-print-sheet">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #0f172a', paddingBottom: '12px', marginBottom: '20px' }}>
              <div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '26px', color: '#0f172a' }}>{shopBrand}</h2>
                <div style={{ fontSize: '12.5px', color: '#64748b' }}>
                  {chosen.length} Curated Designs • Instant Order on WhatsApp: {shopPhone}
                </div>
              </div>
              <div style={{ textAlign: 'right', fontSize: '12px', color: '#64748b' }}>
                <div>Generated via B2B Hub</div>
                <div>Rates shown per piece (Excl. GST)</div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '18px' }}>
              {chosen.map((p) => {
                const selling = calcSellingPrice(p.unit_price_inr);
                return (
                  <div key={p.id} style={{ border: '1px solid #e2e8f0', borderRadius: '14px', overflow: 'hidden', breakInside: 'avoid' }}>
                    <img src={p.image_url} alt={p.title} style={{ width: '100%', aspectRatio: '3 / 4', objectFit: 'cover', objectPosition: 'top' }} />
                    <div style={{ padding: '12px' }}>
                      {!hideSku && <div style={{ fontSize: '11px', fontWeight: 700, color: '#b91c24' }}>{p.sku}</div>}
                      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '15px', marginBottom: '4px' }}>{p.title}</div>
                      <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px' }}>
                        {p.fabric} • {p.color_name}
                      </div>
                      <div style={{ fontSize: '17px', fontWeight: 800, color: '#0f172a' }}>
                        {formatMoney(selling, 'INR')} <span style={{ fontSize: '11.5px', fontWeight: 500 }}>/ Pc</span>
                      </div>
                      <button
                        type="button"
                        className="btn btn-outline btn-xs no-print"
                        style={{ marginTop: '8px', width: '100%' }}
                        onClick={() =>
                          downloadStatusStoryPng({
                            product: p,
                            brandName: shopBrand,
                            whatsappPhone: shopPhone,
                            displayPriceInr: selling,
                            themeKey: posterTheme,
                          })
                        }
                      >
                        <Download size={12} /> 9:16 Status PNG
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
