'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  ShoppingBag,
  FileText,
  RotateCcw,
  Package,
  Video,
  LogOut,
  ExternalLink,
  KeyRound,
  Zap,
  CheckCircle2,
  Sparkles,
  Printer,
  Copy,
  Check,
  Sliders,
} from 'lucide-react';
import { formatMoney } from '@/lib/siteData';
import { useUi } from './UiContext';
import { STATUS_THEMES, downloadStatusStoryPng } from '@/lib/statusPosterCanvas';

const DEMO_BUYER_ACCOUNTS = [
  {
    name: 'Rameshwar Saree Emporium',
    badge: 'Orders + Invoices',
    owner: 'Rameshwar Agarwal',
    phone: '9825011223',
    gstin: '24AABCU9603R1ZM',
    highlight: true,
  },
  {
    name: 'Lakshmi Silks & Bridal',
    badge: 'South India B2B',
    owner: 'Meenakshi Sundaram',
    phone: '9443188990',
    gstin: '33AAACL1234F1Z5',
    highlight: false,
  },
];

export default function BuyerAccountClient({ catalogProducts = [] }) {
  const { addBundleToQuoteCart } = useUi();
  const [identifier, setIdentifier] = useState('9825011223');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [account, setAccount] = useState(null);
  const [loggedOutNotice, setLoggedOutNotice] = useState(false);

  // White-Label Reseller Lookbook Studio State
  const [dashTab, setDashTab] = useState('ledger'); // 'ledger' | 'lookbook'
  const [shopName, setShopName] = useState('');
  const [shopPhone, setShopPhone] = useState('');
  const [markupPct, setMarkupPct] = useState(40);
  const [posterTheme, setPosterTheme] = useState('Wedding Couture');
  const [selectedIds, setSelectedIds] = useState(() => catalogProducts.slice(0, 6).map((p) => p.id));
  const [copiedWa, setCopiedWa] = useState(false);

  const activeShopName = shopName.trim() || account?.buyer?.business_name || account?.orders?.[0]?.business_name || 'Your Boutique Collection';
  const activeShopPhone = shopPhone.trim() || account?.buyer?.phone || identifier;

  const lookbookItems = useMemo(() => {
    const picked = catalogProducts.filter((p) => selectedIds.includes(p.id));
    return (picked.length > 0 ? picked : catalogProducts.slice(0, 6)).map((p) => {
      const cost = Number(p.unit_price_inr) || 395;
      const clientPrice = Math.round(cost * (1 + Number(markupPct || 0) / 100));
      return { ...p, clientPrice };
    });
  }, [catalogProducts, selectedIds, markupPct]);

  const toggleCatalogItem = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const copyWhiteLabelWhatsapp = async () => {
    const lines = lookbookItems.map(
      (p, i) => `${i + 1}. *${p.title}* (${p.fabric || 'Designer'})\n   Special Rate: *₹${p.clientPrice} / Pc* | Shade: ${p.color_name || 'Assorted'}`
    );
    const msg = `✨ *${activeShopName} — New Festive Lookbook* ✨\n\n${lines.join('\n\n')}\n\n📲 Order or Book on WhatsApp: ${activeShopPhone}`;
    try {
      await navigator.clipboard.writeText(msg);
      setCopiedWa(true);
      setTimeout(() => setCopiedWa(false), 2000);
    } catch {
      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`, '_blank');
    }
  };

  const handleBuyerLogout = () => {
    setAccount(null);
    setIdentifier('9825011223');
    setError('');
    setLoggedOutNotice(true);
  };

  const submitLookup = async (valueToLookup) => {
    setError('');
    setLoggedOutNotice(false);
    setLoading(true);
    try {
      const res = await fetch('/api/buyer-portal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: valueToLookup }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not locate trade account.');
        return;
      }
      setAccount(data);
    } catch {
      setError('Network error accessing buyer dashboard.');
    } finally {
      setLoading(false);
    }
  };

  const handleLookup = async (e) => {
    e.preventDefault();
    await submitLookup(identifier);
  };

  const handleReorder = (ord) => {
    const itemsToAdd = (ord.items || []).map((item) => ({
      product: {
        id: item.product_id || item.id,
        sku: item.sku,
        title: item.title,
        slug: item.sku.toLowerCase(),
        unit_price_inr: item.unit_price_inr,
        moq_pieces: Math.max(1, Math.round(item.pieces_qty / Math.max(1, item.sets_qty))),
        moq: `1 Set`,
        image_url: '/images/products/palmera-adhira-276.png',
      },
      sets: item.sets_qty || 1,
    }));
    if (itemsToAdd.length > 0) {
      addBundleToQuoteCart(itemsToAdd);
    }
  };

  if (!account) {
    return (
      <div className="seo-card" style={{ maxWidth: '620px', marginInline: 'auto' }}>
        <div className="eyebrow" style={{ marginBottom: '8px' }}>
          <ShieldCheck size={13} /> B2B Partner Account Access
        </div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '25px', color: 'var(--royal-deep)', marginBottom: '8px' }}>
          Sign In with Registered Phone or GSTIN
        </h2>
        <p style={{ fontSize: '14px', color: 'var(--ink-muted)', marginBottom: '18px' }}>
          Access past Proforma Quotes, download GST invoices, inspect LR dispatch numbers, check
          your ₹999 Sample Kit credit, or reorder in 1 click.
        </p>

        <form onSubmit={handleLookup} className="form-grid">
          {loggedOutNotice && (
            <div className="form-field-full alert-success" style={{ padding: '10px 12px', borderRadius: '10px', fontSize: '13px', fontWeight: 600 }}>
              You have successfully logged out of your B2B Buyer Account.
            </div>
          )}
          {error && <div className="form-field-full" style={{ color: '#b91c24', fontWeight: 600 }}>{error}</div>}
          <div className="form-field form-field-full">
            <label>Registered Mobile Phone OR 15-Digit GSTIN *</label>
            <input
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="e.g. 9825011223 or 24AABCU9603R1ZM"
            />
          </div>
          <div className="form-field-full" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Loading Ledger...' : 'Open Buyer Dashboard'}
            </button>
            <Link href="/b2b-portal" className="btn btn-outline">
              New Buyer Registration
            </Link>
          </div>
        </form>

        {/* Quick Demo Trade Accounts for Instant Demo */}
        <div className="adm-creds-box">
          <div className="adm-creds-head">
            <span><KeyRound size={13} /> Registered Trade Accounts (Pre-Filled / 1-Click Login)</span>
            <small>Phone or GSTIN</small>
          </div>

          <div className="adm-creds-list">
            {DEMO_BUYER_ACCOUNTS.map((b) => (
              <div key={b.phone} className={`adm-cred-row ${b.highlight ? 'primary' : ''}`}>
                <div className="adm-cred-info">
                  <div className="adm-cred-title">
                    <strong>{b.name}</strong>
                    <span className="adm-cred-badge">{b.badge}</span>
                  </div>
                  <div className="adm-cred-desc">Partner: {b.owner}</div>
                  <div className="adm-cred-pair">
                    <span>Phone: <code>{b.phone}</code></span>
                    <span>GSTIN: <code>{b.gstin}</code></span>
                  </div>
                </div>

                <div className="adm-cred-actions" style={{ flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-outline btn-xs"
                    disabled={loading}
                    onClick={() => setIdentifier(b.gstin)}
                  >
                    <CheckCircle2 size={12} /> Fill GSTIN
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-xs"
                    disabled={loading}
                    onClick={() => {
                      setIdentifier(b.phone);
                      submitLookup(b.phone);
                    }}
                  >
                    <Zap size={12} /> Login
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const totalSpent = (account.orders || []).reduce((s, o) => s + Number(o.total_inr || 0), 0);
  const activeCredit = (account.samples || []).filter((s) => s.payment_status === 'paid_credit_active').length * 999;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div className="adm-panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <span className="adm-pill adm-pill-green">Verified Trade Partner</span>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', marginTop: '6px' }}>
            {account.buyer?.business_name || account.orders?.[0]?.business_name || 'Ajmera Trade Partner'}
          </h2>
          <div style={{ fontSize: '13.5px', color: '#475569' }}>
            {account.buyer?.owner_name || account.orders?.[0]?.buyer_name} • Phone: {account.buyer?.phone || identifier} • GSTIN: {account.buyer?.gstin || 'N/A'}
          </div>
        </div>
        <button
          type="button"
          className="btn btn-sm"
          style={{ background: '#ffe4e6', color: '#9f1239', fontWeight: 700, border: '1px solid #fecdd3' }}
          onClick={handleBuyerLogout}
        >
          <LogOut size={14} /> Logout
        </button>
      </div>

      {/* Dashboard Mode Switcher */}
      <div className="tabs-bar no-print" style={{ marginBottom: '-6px' }}>
        <button
          type="button"
          className={`tab-pill ${dashTab === 'ledger' ? 'active' : ''}`}
          onClick={() => setDashTab('ledger')}
        >
          <ShoppingBag size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Order Ledger &amp; Invoices ({(account.orders || []).length})
        </button>
        <button
          type="button"
          className={`tab-pill ${dashTab === 'lookbook' ? 'active' : ''}`}
          onClick={() => setDashTab('lookbook')}
        >
          <Sparkles size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> White-Label Reseller Lookbook Studio
        </button>
      </div>

      {dashTab === 'lookbook' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="adm-panel no-print" style={{ background: 'linear-gradient(135deg, #0b162c, #1e293b)', color: '#fff', border: 'none' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
              <div>
                <div className="hero-kicker" style={{ background: 'rgba(255,255,255,0.14)', color: '#fde68a' }}>
                  <Sliders size={13} /> Zero Ajmera Branding • Your Boutique Rate List PDF
                </div>
                <h3 style={{ color: '#fff', fontSize: '20px', marginTop: '6px' }}>
                  White-Label Reseller Catalog &amp; Margin Builder
                </h3>
                <p style={{ color: '#cbd5e1', fontSize: '13px', margin: '4px 0 0' }}>
                  Apne shop ka naam aur retail profit margin set karein — factory cost chhupakar customer-ready PDF ya WhatsApp catalog turant banayein.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-gold btn-sm" onClick={copyWhiteLabelWhatsapp}>
                  {copiedWa ? <Check size={14} /> : <Copy size={14} />} {copiedWa ? 'Copied Customer Msg!' : 'Copy WhatsApp Catalog'}
                </button>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => window.print()}>
                  <Printer size={14} /> Print / Save Branded PDF
                </button>
              </div>
            </div>

            <div className="form-grid">
              <div className="form-field">
                <label style={{ color: '#e2e8f0' }}>Your Shop / Boutique Name *</label>
                <input
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  placeholder={account.buyer?.business_name || 'Your Brand Name'}
                  style={{ background: '#0f172a', color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }}
                />
              </div>
              <div className="form-field">
                <label style={{ color: '#e2e8f0' }}>Customer Order WhatsApp #</label>
                <input
                  value={shopPhone}
                  onChange={(e) => setShopPhone(e.target.value)}
                  placeholder={account.buyer?.phone || '9825011223'}
                  style={{ background: '#0f172a', color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }}
                />
              </div>
              <div className="form-field">
                <label style={{ color: '#e2e8f0' }}>9:16 Status Poster Theme</label>
                <select
                  value={posterTheme}
                  onChange={(e) => setPosterTheme(e.target.value)}
                  style={{ background: '#0f172a', color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }}
                >
                  {Object.keys(STATUS_THEMES).map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-field form-field-full">
                <label style={{ color: '#fde68a' }}>Your Retail Markup Margin: +{markupPct}%</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                  <input
                    type="range"
                    min="10"
                    max="150"
                    value={markupPct}
                    onChange={(e) => setMarkupPct(Number(e.target.value))}
                    style={{ flex: 1, minWidth: '180px' }}
                  />
                  {[25, 40, 60, 80].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      className={`btn btn-xs ${markupPct === pct ? 'btn-gold' : 'btn-outline'}`}
                      style={markupPct === pct ? undefined : { color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}
                      onClick={() => setMarkupPct(pct)}
                    >
                      +{pct}%
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ marginTop: '14px' }}>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#cbd5e1', marginBottom: '8px' }}>
                Select Designs to Include ({selectedIds.length} selected):
              </div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', maxHeight: '110px', overflowY: 'auto' }}>
                {catalogProducts.map((p) => {
                  const picked = selectedIds.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => toggleCatalogItem(p.id)}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '999px',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        border: picked ? '1px solid #fde68a' : '1px solid rgba(255,255,255,0.2)',
                        background: picked ? '#fde68a' : 'rgba(255,255,255,0.06)',
                        color: picked ? '#0f172a' : '#e2e8f0',
                      }}
                    >
                      {picked ? '✓ ' : '+ '}{p.title.slice(0, 26)} (Cost ₹{p.unit_price_inr})
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Branded Customer Lookbook Sheet (Printable PDF View) */}
          <div className="adm-panel lookbook-print-sheet">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', paddingBottom: '14px', borderBottom: '2px solid #0f172a', marginBottom: '18px' }}>
              <div>
                <div style={{ fontSize: '11px', fontWeight: 800, color: '#b91c24', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  Exclusive Designer Collection
                </div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '26px', color: '#0f172a', margin: '2px 0' }}>
                  {activeShopName}
                </h2>
                <div style={{ fontSize: '12.5px', color: '#475569' }}>
                  Order &amp; Enquiries WhatsApp: <strong>{activeShopPhone}</strong>
                </div>
              </div>
              <span className="adm-pill adm-pill-green no-print">
                White-Label Active • Factory Rates Hidden
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '16px' }}>
              {lookbookItems.map((item) => (
                <div key={item.id} style={{ border: '1px solid #e2e8f0', borderRadius: '14px', overflow: 'hidden', background: '#fff' }}>
                  <img
                    src={item.image_url}
                    alt={item.title}
                    style={{ width: '100%', aspectRatio: '3 / 4', objectFit: 'cover', objectPosition: 'top' }}
                  />
                  <div style={{ padding: '12px' }}>
                    <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#b91c24', textTransform: 'uppercase' }}>
                      {item.fabric || 'Designer Wear'}
                    </div>
                    <div style={{ fontWeight: 800, fontSize: '14px', color: '#0f172a', marginTop: '2px' }}>
                      {item.title}
                    </div>
                    <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '3px' }}>
                      Shade: {item.color_name || 'Assorted'}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #f1f5f9' }}>
                      <strong style={{ fontSize: '17px', color: '#059669' }}>₹{item.clientPrice} / Pc</strong>
                      <span className="no-print" style={{ fontSize: '10.5px', color: '#64748b' }}>
                        Cost ₹{item.unit_price_inr}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline btn-xs no-print"
                      style={{ marginTop: '8px', width: '100%' }}
                      onClick={() =>
                        downloadStatusStoryPng({
                          product: item,
                          brandName: activeShopName,
                          whatsappPhone: activeShopPhone,
                          displayPriceInr: item.clientPrice,
                          themeKey: posterTheme,
                        })
                      }
                    >
                      Download 9:16 Status PNG ({posterTheme})
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {dashTab === 'ledger' && (
        <>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
        <div className="stat-card" style={{ padding: '18px' }}>
          <div className="stat-number" style={{ fontSize: '24px' }}>{formatMoney(totalSpent, 'INR')}</div>
          <div className="stat-unit" style={{ marginBottom: 0 }}>Total Billed Volume</div>
        </div>
        <div className="stat-card" style={{ padding: '18px' }}>
          <div className="stat-number" style={{ fontSize: '24px' }}>{(account.orders || []).length}</div>
          <div className="stat-unit" style={{ marginBottom: 0 }}>Orders &amp; Proformas</div>
        </div>
        <div className="stat-card" style={{ padding: '18px' }}>
          <div className="stat-number" style={{ fontSize: '24px' }}>₹{activeCredit}</div>
          <div className="stat-unit" style={{ marginBottom: 0 }}>Refundable Sample Credit</div>
        </div>
        <div className="stat-card" style={{ padding: '18px' }}>
          <div className="stat-number" style={{ fontSize: '24px' }}>{(account.slots || []).length}</div>
          <div className="stat-unit" style={{ marginBottom: 0 }}>Video Call Bookings</div>
        </div>
      </div>

      <div className="adm-panel">
        <div className="adm-panel-head">
          <h3><ShoppingBag size={18} style={{ verticalAlign: 'middle', marginRight: '8px' }} /> Order History &amp; 1-Click Reorder</h3>
        </div>
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Quote #</th>
                <th>Total &amp; Pcs</th>
                <th>Status &amp; LR #</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {(account.orders || []).map((o) => (
                <tr key={o.id}>
                  <td><strong>{o.quote_number}</strong></td>
                  <td><strong>{formatMoney(o.total_inr, 'INR')}</strong> ({o.total_pieces} pcs)</td>
                  <td>
                    <span className="adm-pill adm-pill-blue">{o.status}</span>
                    {o.lr_number && <div style={{ fontSize: '11.5px', color: '#047857', marginTop: '3px' }}>LR: {o.lr_number} ({o.transport_partner})</div>}
                  </td>
                  <td style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <Link href={`/proforma/${o.quote_number}`} target="_blank" className="adm-btn-icon">
                      <FileText size={13} /> Invoice <ExternalLink size={11} />
                    </Link>
                    {(o.items || []).length > 0 && (
                      <button type="button" className="btn btn-gold btn-sm" onClick={() => handleReorder(o)}>
                        <RotateCcw size={13} /> 1-Click Reorder
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {(account.samples || []).length > 0 && (
        <div className="adm-panel">
          <div className="adm-panel-head">
            <h3><Package size={18} style={{ verticalAlign: 'middle', marginRight: '8px' }} /> Fabric Sample Kits &amp; Video Calls</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {account.samples.map((s) => (
              <div key={s.id} style={{ padding: '10px 14px', borderRadius: '10px', background: '#f8fafc', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                <div><strong>{s.request_code}</strong> — {s.kit_type}</div>
                <span className="adm-pill adm-pill-green">{s.status} • Code SAMPLE999</span>
              </div>
            ))}
            {(account.slots || []).map((v) => (
              <div key={v.id} style={{ padding: '10px 14px', borderRadius: '10px', background: '#f8fafc', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                <div><Video size={14} style={{ verticalAlign: 'middle' }} /> <strong>{v.booking_code}</strong> — {String(v.preferred_date).slice(0, 10)} ({v.time_slot})</div>
                <span className="adm-pill adm-pill-blue">{v.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
}
