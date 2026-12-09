'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  X,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  FileSpreadsheet,
  MessageCircle,
  Tag,
  Truck,
  ClipboardPaste,
} from 'lucide-react';
import { useUi } from './UiContext';
import { BRAND, formatMoney } from '@/lib/siteData';
import { parseWhatsappOrderLines } from './CatalogBuilderClient';

export default function QuoteCartDrawer() {
  const {
    cartOpen,
    setCartOpen,
    cartItems,
    updateSets,
    removeFromCart,
    clearCart,
    cartSummary,
    currency,
    appliedPromo,
    setAppliedPromo,
    shortlist,
    addToQuoteCart,
    addBundleToQuoteCart,
  } = useUi();

  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [pasteStatus, setPasteStatus] = useState('');

  const [checkoutMode, setCheckoutMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [quoteSuccess, setQuoteSuccess] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [promoFeedback, setPromoFeedback] = useState(null);
  const [buyer, setBuyer] = useState({
    buyer_name: '',
    business_name: '',
    phone: '',
    email: '',
    gstin: '',
    city: '',
    country: 'India',
    payment_mode: 'NEFT / RTGS',
    notes: '',
  });

  if (!cartOpen) return null;

  const { totalSets, totalPieces, subtotalInr, tier, discountInr, promoDiscountInr, gstInr, totalInr } = cartSummary;
  const setsForNextTier = totalSets < 5 ? 5 - totalSets : totalSets < 20 ? 20 - totalSets : 0;
  const movThreshold = 25000;
  const movProgress = Math.min(100, Math.round((subtotalInr / movThreshold) * 100));
  const movRemaining = Math.max(0, movThreshold - subtotalInr);

  const handleApplyPromo = async (e) => {
    e.preventDefault();
    setPromoFeedback(null);
    try {
      const res = await fetch('/api/promo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: promoInput, subtotal_inr: subtotalInr }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Invalid promo code');
      setAppliedPromo(data.promo);
      setPromoFeedback({ ok: true, text: `${data.promo.code} applied! (${data.promo.description})` });
    } catch (err) {
      setPromoFeedback({ ok: false, text: err.message });
    }
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...buyer,
          currency,
          promo_code: appliedPromo?.code || '',
          items: cartItems,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save Proforma Quote');
      setQuoteSuccess(data);
      clearCart();
      setCheckoutMode(false);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappSummaryHref = `https://api.whatsapp.com/send?phone=${BRAND.whatsappNumber}&text=${encodeURIComponent(
    `Hello Ajmera Fashion, I want to confirm my Wholesale Quote Cart (${totalSets} sets / ${totalPieces} pcs, Total ${formatMoney(
      totalInr,
      currency
    )}): ` + cartItems.map((i) => `${i.sku} x${i.sets} sets`).join(', ')
  )}`;

  const handleQuickPasteImport = async (e) => {
    e.preventDefault();
    setPasteStatus('Matching SKUs...');
    try {
      const r = await fetch('/api/products?limit=40');
      const d = await r.json();
      const matched = parseWhatsappOrderLines(pasteText, d.products || []);
      if (matched.length === 0) {
        setPasteStatus('No matching SKUs found. Try "Adhira 2 set, Kurti 3 set".');
        return;
      }
      addBundleToQuoteCart(matched.map((m) => ({ ...m.product, sets: m.sets })));
      setPasteStatus(`Added ${matched.length} catalog item(s) cleanly!`);
      setPasteText('');
    } catch {
      setPasteStatus('Could not load catalog list.');
    }
  };

  return (
    <>
      <div className="mobile-drawer-backdrop" onClick={() => setCartOpen(false)} />
      <aside className="cart-drawer" aria-label="B2B Quote Cart">
        <div className="cart-drawer-head">
          <div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '20px' }}>
              B2B Quote &amp; Proforma Cart
            </h3>
            <span style={{ fontSize: '12px', color: 'var(--gold-light)' }}>
              {totalSets} Sets • {totalPieces} Pcs • {tier.label}
            </span>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={() => setCartOpen(false)}
            aria-label="Close Quote Cart"
          >
            <X size={18} />
          </button>
        </div>

        <div className="cart-drawer-body">
          {/* Quick Paste WhatsApp Order Importer */}
          <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px 12px', marginBottom: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setPasteOpen((v) => !v)}
                style={{ border: 'none', background: 'transparent', padding: 0, cursor: 'pointer', fontSize: '12px', fontWeight: 800, color: '#13294b', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
              >
                <ClipboardPaste size={13} /> {pasteOpen ? 'Hide' : 'Paste WhatsApp Order List'}
              </button>
              <Link href="/catalog-builder" onClick={() => setCartOpen(false)} style={{ fontSize: '11.5px', fontWeight: 700, color: '#b91c24' }}>
                Shop Starter Builder →
              </Link>
            </div>
            {pasteOpen && (
              <form onSubmit={handleQuickPasteImport} style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <textarea
                  rows={2}
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  placeholder="Paste: Adhira 276 - 4 sets, Kurti 2 sets"
                  style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12.5px' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '11px', color: '#059669', fontWeight: 600 }}>{pasteStatus}</span>
                  <button type="submit" className="btn btn-primary btn-xs">Add Matched SKUs</button>
                </div>
              </form>
            )}
          </div>
          {quoteSuccess && (
            <div className="alert-success">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <CheckCircle2 size={18} />
                <strong>Proforma RFQ {quoteSuccess.quote_number} Saved!</strong>
              </div>
              <p style={{ fontSize: '13px', fontWeight: 500, marginBottom: '10px' }}>
                Order #{quoteSuccess.order_id} has been recorded in MySQL (ajmera_fashion_db.wholesale_orders).
              </p>
              <Link
                href={`/proforma/${quoteSuccess.quote_number}`}
                onClick={() => setCartOpen(false)}
                className="btn btn-royal btn-sm"
              >
                Open Printable GST Proforma PDF
              </Link>
            </div>
          )}

          {cartItems.length === 0 && !quoteSuccess ? (
            <div style={{ textAlign: 'center', padding: '32px 16px', color: 'var(--ink-muted)' }}>
              <FileSpreadsheet size={42} color="var(--royal)" style={{ margin: '0 auto 12px' }} />
              <h4 style={{ color: 'var(--ink)', marginBottom: '6px' }}>Your B2B Quote Cart is Empty</h4>
              <p style={{ fontSize: '13.5px', marginBottom: '16px' }}>
                Add set-wise catalogs to unlock 6%–12% bulk slab discounts + promo codes (`FESTIVE5`, `SURAT1000`).
              </p>
              {shortlist.length > 0 && (
                <div style={{ textAlign: 'left', borderTop: '1px solid var(--border)', paddingTop: '14px' }}>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--crimson)', marginBottom: '8px' }}>
                    SAVED IN YOUR SHORTLIST ({shortlist.length})
                  </div>
                  {shortlist.slice(0, 3).map((s) => (
                    <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', fontSize: '13px' }}>
                      <span>{s.title}</span>
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => addToQuoteCart(s, 1, true)}>
                        Add Set
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : null}

          {cartItems.length > 0 && (
            <>
              {/* Priority Transport & Free Insurance Milestone Bar */}
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '10px', padding: '10px 12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 700, color: movRemaining === 0 ? '#166534' : 'var(--royal-deep)', marginBottom: '6px' }}>
                  <Truck size={14} />
                  {movRemaining === 0
                    ? 'Priority 24-Hr Dispatch & Free Transit Insurance Unlocked!'
                    : `Add ${formatMoney(movRemaining, currency)} more to unlock Priority Dispatch & Free Insurance`}
                </div>
                <div style={{ height: '6px', background: '#e2e8f0', borderRadius: '999px', overflow: 'hidden' }}>
                  <div style={{ width: `${movProgress}%`, height: '100%', background: movRemaining === 0 ? '#16a34a' : 'var(--gold)', transition: 'width 0.3s ease' }} />
                </div>
              </div>

              <div
                style={{
                  background: 'var(--surface-alt)',
                  border: '1px solid var(--border)',
                  borderRadius: '10px',
                  padding: '9px 12px',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  color: 'var(--royal-deep)',
                }}
              >
                {setsForNextTier > 0
                  ? `Add ${setsForNextTier} more set(s) to unlock ${totalSets < 5 ? '6% Wholesale Bulk' : '12% Super-Stockist'} discount!`
                  : 'Maximum 12% Super-Stockist Volume Discount Applied!'}
              </div>
            </>
          )}

          {!checkoutMode &&
            cartItems.map((item) => {
              const linePieces = item.sets * item.moq_pieces;
              const lineTotal = linePieces * item.unit_price_inr;
              return (
                <div key={item.id} className="cart-item-row">
                  <img src={item.image_url} alt={item.title} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--crimson)' }}>
                      SKU: {item.sku} • {item.moq_pieces} Pcs / Set
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '14px', lineHeight: 1.3, margin: '2px 0 6px' }}>
                      {item.title}
                    </div>
                    <div style={{ fontSize: '12.5px', color: 'var(--ink-muted)', marginBottom: '8px' }}>
                      {formatMoney(item.unit_price_inr, currency)} / Pc × {linePieces} Pcs ={' '}
                      <strong style={{ color: 'var(--royal-deep)' }}>{formatMoney(lineTotal, currency)}</strong>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: '#fff', border: '1px solid var(--border)', borderRadius: '999px', padding: '3px 8px' }}>
                        <button
                          type="button"
                          onClick={() => updateSets(item.id, item.sets - 1)}
                          disabled={item.sets <= 1}
                          style={{ border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex' }}
                          aria-label="Decrease sets"
                        >
                          <Minus size={14} />
                        </button>
                        <span style={{ fontSize: '12.5px', fontWeight: 700 }}>{item.sets} Set(s)</span>
                        <button
                          type="button"
                          onClick={() => updateSets(item.id, item.sets + 1)}
                          style={{ border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex' }}
                          aria-label="Increase sets"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        style={{ border: 'none', background: 'transparent', color: 'var(--crimson)', cursor: 'pointer' }}
                        aria-label="Remove item"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

          {/* Promo Code Input */}
          {!checkoutMode && cartItems.length > 0 && (
            <div style={{ border: '1px dashed var(--border)', borderRadius: '10px', padding: '10px 12px', background: '#fff' }}>
              <form onSubmit={handleApplyPromo} style={{ display: 'flex', gap: '6px' }}>
                <input
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                  placeholder="Promo: FESTIVE5 / SURAT1000"
                  style={{ flex: 1, border: '1px solid var(--border)', borderRadius: '8px', padding: '7px 10px', fontSize: '12.5px' }}
                />
                <button type="submit" className="btn btn-royal btn-sm" style={{ padding: '7px 12px', fontSize: '12px' }}>
                  <Tag size={13} /> Apply
                </button>
              </form>
              {promoFeedback && (
                <div style={{ fontSize: '11.5px', marginTop: '6px', color: promoFeedback.ok ? '#166534' : 'var(--crimson)', fontWeight: 600 }}>
                  {promoFeedback.text}
                </div>
              )}
            </div>
          )}

          {checkoutMode && cartItems.length > 0 && (
            <form id="rfq-checkout-form" onSubmit={handleSubmitOrder} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {errorMsg && <div className="alert-error">{errorMsg}</div>}
              <div className="form-field">
                <label>Buyer Full Name *</label>
                <input
                  required
                  value={buyer.buyer_name}
                  onChange={(e) => setBuyer({ ...buyer, buyer_name: e.target.value })}
                  placeholder="Your name"
                />
              </div>
              <div className="form-field">
                <label>Business / Showroom Name *</label>
                <input
                  required
                  value={buyer.business_name}
                  onChange={(e) => setBuyer({ ...buyer, business_name: e.target.value })}
                  placeholder="Shop or Company name"
                />
              </div>
              <div className="form-grid">
                <div className="form-field">
                  <label>Phone / WhatsApp *</label>
                  <input
                    required
                    value={buyer.phone}
                    onChange={(e) => setBuyer({ ...buyer, phone: e.target.value })}
                    placeholder="+91 98XXXXXXXX"
                  />
                </div>
                <div className="form-field">
                  <label>GSTIN / Tax ID</label>
                  <input
                    value={buyer.gstin}
                    onChange={(e) => setBuyer({ ...buyer, gstin: e.target.value.toUpperCase() })}
                    placeholder="24AABCU9603R1ZM"
                  />
                </div>
              </div>
              <div className="form-grid">
                <div className="form-field">
                  <label>City</label>
                  <input
                    value={buyer.city}
                    onChange={(e) => setBuyer({ ...buyer, city: e.target.value })}
                    placeholder="City"
                  />
                </div>
                <div className="form-field">
                  <label>Payment Terms</label>
                  <select
                    value={buyer.payment_mode}
                    onChange={(e) => setBuyer({ ...buyer, payment_mode: e.target.value })}
                  >
                    <option value="NEFT / RTGS">NEFT / RTGS Bank Transfer</option>
                    <option value="UPI / Advance">UPI / Partial Advance</option>
                    <option value="Export Wire (TT)">Export Wire Transfer (TT)</option>
                    <option value="B2B Credit Terms">B2B Credit Terms (Verified)</option>
                  </select>
                </div>
              </div>
              <div className="form-field">
                <label>Dispatch / Transport Notes</label>
                <textarea
                  rows={2}
                  value={buyer.notes}
                  onChange={(e) => setBuyer({ ...buyer, notes: e.target.value })}
                  placeholder="Preferred transport (VRL, TCI, Air Cargo)..."
                />
              </div>
            </form>
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="cart-drawer-foot">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '13px', marginBottom: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Subtotal ({totalPieces} Pcs)</span>
                <strong>{formatMoney(subtotalInr, currency)}</strong>
              </div>
              {discountInr > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#15803d', fontWeight: 700 }}>
                  <span>Volume Discount ({tier.discountPct}%)</span>
                  <span>-{formatMoney(discountInr, currency)}</span>
                </div>
              )}
              {promoDiscountInr > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#15803d', fontWeight: 700 }}>
                  <span>Promo ({appliedPromo?.code})</span>
                  <span>-{formatMoney(promoDiscountInr, currency)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--ink-muted)' }}>
                <span>Textile GST (5%)</span>
                <span>{formatMoney(gstInr, currency)}</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '16px',
                  fontWeight: 800,
                  color: 'var(--royal-deep)',
                  paddingTop: '6px',
                  borderTop: '1px solid var(--border)',
                }}
              >
                <span>Estimated Total</span>
                <span>{formatMoney(totalInr, currency)}</span>
              </div>
            </div>

            {!checkoutMode ? (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <a href={whatsappSummaryHref} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">
                  <MessageCircle size={15} />
                  WhatsApp Quote
                </a>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => setCheckoutMode(true)}>
                  Generate Proforma RFQ
                </button>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: '0.8fr 1.2fr', gap: '8px' }}>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setCheckoutMode(false)}>
                  Back to Items
                </button>
                <button type="submit" form="rfq-checkout-form" className="btn btn-primary btn-sm" disabled={submitting}>
                  {submitting ? 'Saving RFQ...' : 'Submit Proforma Order'}
                </button>
              </div>
            )}
          </div>
        )}
      </aside>
    </>
  );
}
