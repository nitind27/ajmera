'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Download,
  Sparkles,
  Image as ImageIcon,
  QrCode,
  CheckCircle2,
  ClipboardCheck,
  Printer,
  Bot,
  AlertTriangle,
  Scissors,
  Boxes,
  ArrowRight,
  MessageCircle,
  Copy,
  Smartphone,
  ShieldCheck,
  Headphones,
} from 'lucide-react';
import { formatMoney } from '@/lib/siteData';

const LOOKBOOK_THEMES = {
  'Festive Gold': { bg: '#13294b', accent: '#d4a24c', text: '#ffffff', tag: 'FESTIVE BESTSELLER' },
  'Bridal Crimson': { bg: '#6e0d15', accent: '#fde68a', text: '#ffffff', tag: 'BRIDAL COUTURE' },
  'Boutique Pastel': { bg: '#fff5f5', accent: '#be123c', text: '#1e1b4b', tag: 'BOUTIQUE NEW ARRIVAL' },
};

/* ---------- 1. DIGITAL DESIGN STUDIO (JPEG GENERATOR + AI LOOKBOOK + 2-MIN STORE) ---------- */
export function ErpDesignStudioTab({ inventory = [], activeBranch, notify }) {
  const [selectedTheme, setSelectedTheme] = useState('Festive Gold');
  const [filterCat, setFilterCat] = useState('All');
  const [aiCaption, setAiCaption] = useState('');
  const [copiedUrl, setCopiedUrl] = useState(false);

  const cats = useMemo(
    () => ['All', ...Array.from(new Set(inventory.map((i) => i.category_name).filter(Boolean)))],
    [inventory]
  );

  const items = useMemo(
    () => (filterCat === 'All' ? inventory : inventory.filter((i) => i.category_name === filterCat)),
    [inventory, filterCat]
  );

  const storeUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/shop?store=${activeBranch?.branch_code || 'SURAT-HQ'}`
      : `/shop?store=${activeBranch?.branch_code || 'SURAT-HQ'}`;

  const downloadDesignJpeg = (item) => {
    const theme = LOOKBOOK_THEMES[selectedTheme];
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 1020;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, 800, 1020);

    ctx.fillStyle = theme.accent;
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(`${activeBranch?.branch_name || 'AJMERA FASHION'} • ${theme.tag}`, 48, 56);

    ctx.fillStyle = theme.text;
    ctx.font = 'bold 34px serif';
    ctx.fillText(item.title.slice(0, 34), 48, 104);

    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      ctx.drawImage(img, 48, 130, 704, 680);
      ctx.fillStyle = 'rgba(0,0,0,0.68)';
      ctx.fillRect(48, 830, 704, 145);

      ctx.fillStyle = '#fde68a';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText(`Design SKU: ${item.sku}  |  Size: ${item.variant_size}  |  Color: ${item.color_shade}`, 74, 872);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 40px sans-serif';
      ctx.fillText(`Price: ₹${item.selling_price_inr}  (MRP ₹${item.mrp_inr || item.selling_price_inr})`, 74, 924);

      ctx.font = '18px sans-serif';
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText(`Order via WhatsApp: ${activeBranch?.phone || '+91-884-942-9440'} • Barcode: ${item.barcode}`, 74, 958);

      const link = document.createElement('a');
      link.download = `${item.sku}-${selectedTheme.replace(/\s+/g, '-')}.jpg`;
      link.href = canvas.toDataURL('image/jpeg', 0.92);
      link.click();
      notify(`Downloaded JPEG Catalog Card for ${item.sku}!`);
    };
    img.onerror = () => notify('Could not render local design image onto canvas.');
    img.src = item.image_url || '/images/products/palmera-adhira-276.png';
  };

  const generateAiLookCopy = (item) => {
    const caption = `✨ *${selectedTheme} Drop — ${item.title}* ✨\n• Design Code: ${item.sku}\n• Size/Cut: ${item.variant_size} | Shade: ${item.color_shade}\n• Special Store Price: *₹${item.selling_price_inr}* (MRP ₹${item.mrp_inr})\n\nOrder direct from *${activeBranch?.branch_name}*\nShop Online: ${storeUrl}`;
    setAiCaption(caption);
    notify(`Generated AI Marketing Lookbook Copy for ${item.sku}!`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} className="no-print">
      {/* 2-Minute Store & Branded App Card */}
      <div className="d2c-promo-band" style={{ padding: '24px' }}>
        <div>
          <div className="hero-kicker" style={{ background: 'rgba(255,255,255,0.14)', color: '#a7f3d0' }}>
            <Smartphone size={13} /> 2-Minute Online Store &amp; Branded App Link
          </div>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', marginBottom: '8px' }}>
            {activeBranch?.branch_name} — Live E-Commerce Store
          </h3>
          <p style={{ fontSize: '13.5px', color: 'rgba(255,255,255,0.85)', marginBottom: '14px' }}>
            Share your franchise showroom&apos;s personalized online catalog link on WhatsApp / Instagram. Orders sync cleanly back into our billing desk.
          </p>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
            <Link href={`/shop?store=${activeBranch?.branch_code}`} target="_blank" className="btn btn-gold btn-sm">
              Open Live Online Store <ArrowRight size={14} />
            </Link>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}
              onClick={() => {
                navigator.clipboard?.writeText(storeUrl);
                setCopiedUrl(true);
                setTimeout(() => setCopiedUrl(false), 2000);
                notify('Copied Branch Online Store link!');
              }}
            >
              <Copy size={13} /> {copiedUrl ? 'Copied Link!' : 'Copy Store URL'}
            </button>
          </div>
        </div>

        <div style={{ background: '#fff', color: '#0f172a', borderRadius: '16px', padding: '16px', textAlign: 'center', maxWidth: '240px', marginLeft: 'auto' }}>
          <QrCode size={76} color="#13294b" style={{ margin: '0 auto 6px' }} />
          <strong style={{ display: 'block', fontSize: '12.5px' }}>Scan to Shop Showroom</strong>
          <span style={{ fontSize: '11px', color: '#64748b' }}>Store Code: {activeBranch?.branch_code}</span>
        </div>
      </div>

      {/* Design Studio & AI Template Toolbar */}
      <div className="adm-panel">
        <div className="adm-panel-head">
          <div>
            <h3><ImageIcon size={18} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> Design Catalog, JPEG Card Maker &amp; AI Lookbook</h3>
            <p style={{ fontSize: '12.5px', color: '#64748b', marginTop: '2px' }}>Pick template theme, download high-res JPEG design cards for WhatsApp, or generate AI sales copy.</p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            <select value={selectedTheme} onChange={(e) => setSelectedTheme(e.target.value)} style={{ padding: '6px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontWeight: 700, fontSize: '12.5px' }}>
              {Object.keys(LOOKBOOK_THEMES).map((t) => <option key={t} value={t}>{t} Theme</option>)}
            </select>
            <select value={filterCat} onChange={(e) => setFilterCat(e.target.value)} style={{ padding: '6px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12.5px' }}>
              {cats.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <Link href="/catalog-builder" target="_blank" className="btn btn-royal btn-sm">
              <Printer size={13} /> Full Multi-Design PDF Builder
            </Link>
          </div>
        </div>

        {aiCaption && (
          <div className="alert-success" style={{ marginBottom: '16px', whiteSpace: 'pre-line', position: 'relative' }}>
            <strong>AI Lookbook Copy Ready:</strong>
            <div style={{ marginTop: '6px', fontSize: '13px' }}>{aiCaption}</div>
            <div style={{ marginTop: '8px', display: 'flex', gap: '8px' }}>
              <a href={`https://api.whatsapp.com/send?text=${encodeURIComponent(aiCaption)}`} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm">
                <MessageCircle size={13} /> Share on WhatsApp
              </a>
              <button type="button" className="adm-btn-icon" onClick={() => setAiCaption('')}>Dismiss</button>
            </div>
          </div>
        )}

        <div className="shop-grid">
          {items.map((item) => (
            <div key={item.id} className="shop-card">
              <div className="shop-card-media" style={{ aspectRatio: '4 / 4' }}>
                <img src={item.image_url} alt={item.title} />
              </div>
              <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748b' }}>{item.sku} • {item.variant_size}</div>
                <strong style={{ fontSize: '13.5px', lineHeight: 1.3 }}>{item.title}</strong>
                <div style={{ fontSize: '16px', fontWeight: 800, color: '#b91c24' }}>
                  ₹{item.selling_price_inr} <span style={{ fontSize: '11.5px', color: '#94a3b8', textDecoration: 'line-through' }}>₹{item.mrp_inr}</span>
                </div>
                <div style={{ display: 'flex', gap: '6px', marginTop: 'auto', paddingTop: '6px' }}>
                  <button type="button" className="btn btn-primary btn-sm" style={{ flex: 1, fontSize: '11.5px' }} onClick={() => downloadDesignJpeg(item)}>
                    <Download size={12} /> JPEG Card
                  </button>
                  <button type="button" className="btn btn-outline btn-sm" style={{ fontSize: '11.5px' }} onClick={() => generateAiLookCopy(item)}>
                    <Sparkles size={12} /> AI Copy
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- 2. SALES ORDERS & QR DISPATCH VERIFICATION TAB ---------- */
export function ErpSalesOrdersTab({
  salesOrders = [],
  setSalesOrders,
  inventory = [],
  activeBranch,
  onInvoiceCreated,
  notify,
}) {
  const [scanMap, setScanMap] = useState({});
  const [form, setForm] = useState({ customer_name: '', customer_phone: '', customer_state: 'Gujarat', sku: inventory[0]?.sku || '', ordered_qty: 10 });

  const createSo = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/erp/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, branch_code: activeBranch?.branch_code }),
    });
    const d = await res.json();
    if (!res.ok) return notify(d.error || 'Could not create Sales Order.');
    setSalesOrders((p) => [d.order, ...p]);
    setForm({ customer_name: '', customer_phone: '', customer_state: 'Gujarat', sku: inventory[0]?.sku || '', ordered_qty: 10 });
    notify(`Created Sales Order ${d.order.order_no}!`);
  };

  const scanVerifyPack = async (so, qty = 1) => {
    const res = await fetch('/api/erp/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'qr_scan_pack', id: so.id, scan_code: scanMap[so.id] || so.sku, qty }),
    });
    const d = await res.json();
    if (!res.ok) return notify(d.error || 'QR verification failed.');
    setSalesOrders((p) => p.map((x) => (x.id === so.id ? d.order : x)));
    notify(`Verified QR pack ${d.order.packed_qty}/${d.order.ordered_qty} for ${so.order_no}!`);
  };

  const dispatchAs = async (so, asInvoice) => {
    const res = await fetch('/api/erp/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'dispatch_challan', id: so.id, as_invoice: asInvoice }),
    });
    const d = await res.json();
    if (!res.ok) return notify(d.error || 'Dispatch failed.');
    setSalesOrders((p) => p.map((x) => (x.id === so.id ? d.order : x)));
    onInvoiceCreated(d.invoice);
    notify(`Dispatched ${so.order_no} as ${d.invoice.invoice_number}!`);
  };

  return (
    <div className="founder-grid no-print" style={{ alignItems: 'start' }}>
      <div className="adm-panel">
        <div className="adm-panel-head">
          <h3><ClipboardCheck size={18} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> Sales Orders &amp; QR Code Packing ({salesOrders.length})</h3>
        </div>
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead><tr><th>SO #</th><th>Party &amp; Item</th><th>QR Packed Qty</th><th>QR Verify Scan</th><th>Challan / Bill</th></tr></thead>
            <tbody>
              {salesOrders.map((so) => (
                <tr key={so.id}>
                  <td>
                    <strong>{so.order_no}</strong>
                    <div><span className={so.status === 'Dispatched' ? 'adm-pill adm-pill-green' : 'adm-pill adm-pill-amber'}>{so.status}</span></div>
                  </td>
                  <td>
                    <strong>{so.customer_name}</strong>
                    <div style={{ fontSize: '11px', color: '#64748b' }}>{so.sku} — {so.item_title}</div>
                  </td>
                  <td><strong>{so.packed_qty} / {so.ordered_qty}</strong> pcs</td>
                  <td>
                    {so.status !== 'Dispatched' && (
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <input
                          placeholder="Scan QR/SKU"
                          value={scanMap[so.id] ?? ''}
                          onChange={(e) => setScanMap({ ...scanMap, [so.id]: e.target.value })}
                          style={{ width: '92px', padding: '4px 6px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '11.5px' }}
                        />
                        <button type="button" className="adm-btn-icon" onClick={() => scanVerifyPack(so, 2)}>+2 QR</button>
                      </div>
                    )}
                  </td>
                  <td>
                    {so.status === 'Dispatched' ? (
                      <span className="adm-pill adm-pill-blue">{so.challan_no}</span>
                    ) : (
                      <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                        <button type="button" className="btn btn-outline btn-sm" style={{ padding: '4px 8px', fontSize: '11px' }} onClick={() => dispatchAs(so, false)}>Challan</button>
                        <button type="button" className="btn btn-primary btn-sm" style={{ padding: '4px 8px', fontSize: '11px' }} onClick={() => dispatchAs(so, true)}>GST Inv</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="adm-panel">
        <div className="adm-panel-head"><h3>+ Create Sales Order</h3></div>
        <form onSubmit={createSo} className="form-grid">
          <div className="form-field form-field-full"><label>Party / Store Name *</label><input required value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} /></div>
          <div className="form-field"><label>Phone</label><input value={form.customer_phone} onChange={(e) => setForm({ ...form, customer_phone: e.target.value })} /></div>
          <div className="form-field"><label>State</label><input value={form.customer_state} onChange={(e) => setForm({ ...form, customer_state: e.target.value })} /></div>
          <div className="form-field">
            <label>Garment SKU *</label>
            <select required value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })}>
              {inventory.map((i) => <option key={i.id} value={i.sku}>{i.sku} — {i.title}</option>)}
            </select>
          </div>
          <div className="form-field"><label>Ordered Qty *</label><input type="number" required value={form.ordered_qty} onChange={(e) => setForm({ ...form, ordered_qty: e.target.value })} /></div>
          <div className="form-field-full"><button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Create Sales Order</button></div>
        </form>
      </div>
    </div>
  );
}

/* ---------- 3. RAW MATERIALS & DIGITAL BOM KARIGAR PIPELINE TAB ---------- */
export function ErpRawAndJobworkTab({
  rawMaterials = [],
  setRawMaterials,
  jobwork = [],
  setJobwork,
  inventory = [],
  runOp,
  notify,
}) {
  const [rawForm, setRawForm] = useState({ material_code: '', name: '', unit: 'Meters', stock_qty: 500, rate_per_unit_inr: 90, supplier_name: '' });
  const [jobForm, setJobForm] = useState({
    karigar_name: '',
    karigar_phone: '',
    process_type: 'Zari Embroidery',
    sku_ref: inventory[0]?.sku || 'PAL-ADH-276',
    raw_material_code: rawMaterials[0]?.material_code || '',
    raw_qty_issued: 80,
    current_stage: 'Cutting',
    issued_pcs: 40,
    rate_per_pc: 55,
  });

  const adjustRaw = async (m, delta) => {
    const r = await fetch('/api/erp/operations', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'adjust_raw_material', id: m.id, delta }) });
    const d = await r.json();
    if (r.ok) {
      setRawMaterials((p) => p.map((x) => (x.id === m.id ? d.material : x)));
      notify(`Updated ${m.material_code} stock to ${d.material.stock_qty} ${m.unit}.`);
    }
  };

  const advanceStage = async (j) => {
    const r = await fetch('/api/erp/operations', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'advance_job_stage', id: j.id }) });
    const d = await r.json();
    if (r.ok) {
      setJobwork((p) => p.map((x) => (x.id === j.id ? d.job : x)));
      notify(`Job Slip ${j.job_slip_no} moved to stage "${d.job.current_stage}"!`);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} className="no-print">
      {/* Raw Materials Stock Table */}
      <div className="founder-grid" style={{ alignItems: 'start' }}>
        <div className="adm-panel">
          <div className="adm-panel-head"><h3><Boxes size={17} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> Raw Materials Stock (Grey Cloth, Zari &amp; Boxes)</h3></div>
          <table className="adm-table">
            <thead><tr><th>Code &amp; Material</th><th>Stock Qty</th><th>Rate</th><th>Adjust</th></tr></thead>
            <tbody>
              {rawMaterials.map((m) => (
                <tr key={m.id}>
                  <td><strong>{m.material_code}</strong><div style={{ fontSize: '11.5px', color: '#64748b' }}>{m.name}</div></td>
                  <td><span className={Number(m.stock_qty) <= Number(m.min_alert_qty) ? 'adm-pill adm-pill-red' : 'adm-pill adm-pill-green'}>{m.stock_qty} {m.unit}</span></td>
                  <td>₹{m.rate_per_unit_inr}/{m.unit}</td>
                  <td style={{ display: 'flex', gap: '4px' }}>
                    <button type="button" className="adm-btn-icon" onClick={() => adjustRaw(m, 100)}>+100</button>
                    <button type="button" className="adm-btn-icon" onClick={() => adjustRaw(m, -25)}>-25</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="adm-panel">
          <div className="adm-panel-head"><h3>+ Add Raw Material / Grey Cloth</h3></div>
          <form onSubmit={(e) => { e.preventDefault(); runOp({ action: 'create_raw_material', ...rawForm }, (d) => { setRawMaterials((p) => [d.material, ...p]); setRawForm({ material_code: '', name: '', unit: 'Meters', stock_qty: 500, rate_per_unit_inr: 90, supplier_name: '' }); notify(`Added ${d.material.material_code}!`); }); }} className="form-grid">
            <div className="form-field"><label>Material Code *</label><input required value={rawForm.material_code} onChange={(e) => setRawForm({ ...rawForm, material_code: e.target.value.toUpperCase() })} /></div>
            <div className="form-field"><label>Unit</label><select value={rawForm.unit} onChange={(e) => setRawForm({ ...rawForm, unit: e.target.value })}><option value="Meters">Meters</option><option value="Kg">Kg</option><option value="Cones">Cones</option><option value="Pieces">Pieces</option><option value="Boxes">Boxes</option></select></div>
            <div className="form-field form-field-full"><label>Material Name *</label><input required value={rawForm.name} onChange={(e) => setRawForm({ ...rawForm, name: e.target.value })} /></div>
            <div className="form-field"><label>Opening Qty</label><input type="number" value={rawForm.stock_qty} onChange={(e) => setRawForm({ ...rawForm, stock_qty: e.target.value })} /></div>
            <div className="form-field"><label>Cost ₹ / Unit</label><input type="number" value={rawForm.rate_per_unit_inr} onChange={(e) => setRawForm({ ...rawForm, rate_per_unit_inr: e.target.value })} /></div>
            <div className="form-field-full"><button type="submit" className="btn btn-royal btn-sm" style={{ width: '100%' }}>Save Raw Material</button></div>
          </form>
        </div>
      </div>

      {/* Digital Jobwork Slips + BoM Issuance */}
      <div className="founder-grid" style={{ alignItems: 'start' }}>
        <div className="adm-panel">
          <div className="adm-panel-head"><h3><Scissors size={17} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> Digital Karigar Slips &amp; Stage Pipeline ({jobwork.length})</h3></div>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead><tr><th>Slip #</th><th>Karigar &amp; BoM Raw</th><th>Stage Progress</th><th>Cost</th><th>Advance</th></tr></thead>
              <tbody>
                {jobwork.map((j) => (
                  <tr key={j.id}>
                    <td><strong>{j.job_slip_no}</strong><div style={{ fontSize: '11px', color: '#64748b' }}>{j.sku_ref} ({j.issued_pcs} pcs)</div></td>
                    <td><strong>{j.karigar_name}</strong><div style={{ fontSize: '11px', color: '#64748b' }}>{j.raw_material_code ? `BoM: ${j.raw_qty_issued} ${j.raw_material_code}` : j.process_type}</div></td>
                    <td><span className={j.current_stage === 'Completed' ? 'adm-pill adm-pill-green' : 'adm-pill adm-pill-purple'}>{j.current_stage || j.status}</span></td>
                    <td><strong>₹{j.total_job_cost}</strong></td>
                    <td>
                      {j.current_stage !== 'Completed' && (
                        <button type="button" className="adm-btn-icon" onClick={() => advanceStage(j)}>Next Stage →</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="adm-panel">
          <div className="adm-panel-head"><h3>+ Issue BoM Jobwork Slip (Auto-Deducts Raw Stock)</h3></div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runOp({ action: 'create_jobwork', ...jobForm }, (d) => {
                setJobwork((p) => [d.job, ...p]);
                if (jobForm.raw_material_code && Number(jobForm.raw_qty_issued) > 0) {
                  setRawMaterials((p) =>
                    p.map((m) =>
                      m.material_code === jobForm.raw_material_code
                        ? { ...m, stock_qty: Math.max(0, Number(m.stock_qty) - Number(jobForm.raw_qty_issued)) }
                        : m
                    )
                  );
                }
                notify(`Issued BoM Job Slip ${d.job.job_slip_no}!`);
              });
            }}
            className="form-grid"
          >
            <div className="form-field"><label>Karigar Name *</label><input required value={jobForm.karigar_name} onChange={(e) => setJobForm({ ...jobForm, karigar_name: e.target.value })} /></div>
            <div className="form-field"><label>Target Finished SKU *</label><input required value={jobForm.sku_ref} onChange={(e) => setJobForm({ ...jobForm, sku_ref: e.target.value.toUpperCase() })} /></div>
            <div className="form-field">
              <label>Issue Raw Material (BoM)</label>
              <select value={jobForm.raw_material_code} onChange={(e) => setJobForm({ ...jobForm, raw_material_code: e.target.value })}>
                <option value="">-- No Raw Material --</option>
                {rawMaterials.map((m) => <option key={m.id} value={m.material_code}>{m.material_code} ({m.stock_qty} {m.unit})</option>)}
              </select>
            </div>
            <div className="form-field"><label>Raw Qty Issued</label><input type="number" value={jobForm.raw_qty_issued} onChange={(e) => setJobForm({ ...jobForm, raw_qty_issued: e.target.value })} /></div>
            <div className="form-field"><label>Start Stage</label><select value={jobForm.current_stage} onChange={(e) => setJobForm({ ...jobForm, current_stage: e.target.value })}><option value="Cutting">1. Cutting</option><option value="Dyeing">2. Dyeing / Print</option><option value="Embroidery">3. Zari / Embroidery</option><option value="Stitching">4. Stitching</option><option value="Finishing">5. Finishing</option></select></div>
            <div className="form-field"><label>Issued Pcs / Rate ₹</label><div style={{ display: 'flex', gap: '5px' }}><input type="number" value={jobForm.issued_pcs} onChange={(e) => setJobForm({ ...jobForm, issued_pcs: e.target.value })} style={{ width: '50%' }} /><input type="number" value={jobForm.rate_per_pc} onChange={(e) => setJobForm({ ...jobForm, rate_per_pc: e.target.value })} style={{ width: '50%' }} /></div></div>
            <div className="form-field-full"><button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Issue Digital BoM Job Slip</button></div>
          </form>
        </div>
      </div>
    </div>
  );
}

/* ---------- 4. AI ANALYTICS COPILOT, DEADSTOCK & TALLY PRIME XML ---------- */
export function ErpAiAnalyticsTab({
  kpis,
  invoices = [],
  inventory = [],
  jobwork = [],
  salesOrders = [],
  activeBranch,
  notify,
}) {
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiAnswer, setAiAnswer] = useState(
    'Ask me about Today Sales, Deadstock SKUs, Pending Karigar Jobwork, Due Payments, or Best-Selling Designs.'
  );

  const topDesigns = useMemo(() => {
    const counts = {};
    for (const inv of invoices) {
      for (const it of inv.items || []) {
        counts[it.sku] = (counts[it.sku] || 0) + Number(it.qty || 1);
      }
    }
    return [...inventory]
      .map((item) => ({ ...item, soldQty: counts[item.sku] || 0 }))
      .sort((a, b) => b.soldQty - a.soldQty)
      .slice(0, 5);
  }, [invoices, inventory]);

  const deadstock = useMemo(() => {
    const soldSkus = new Set(invoices.flatMap((i) => (i.items || []).map((x) => x.sku)));
    return inventory.filter((i) => i.stock_qty >= 25 && !soldSkus.has(i.sku)).slice(0, 6);
  }, [invoices, inventory]);

  const askAiCopilot = (qText) => {
    const q = qText.toLowerCase();
    if (q.includes('dead') || q.includes('slow')) {
      setAiAnswer(
        deadstock.length === 0
          ? 'Great news: Zero deadstock alerts detected across active SKUs!'
          : `Detected ${deadstock.length} high-stock slow items: ${deadstock.map((d) => `${d.sku} (${d.stock_qty} pcs)`).join(', ')}. Recommendation: Run a 10% Festive Combo offer in /shop.`
      );
    } else if (q.includes('karigar') || q.includes('job') || q.includes('pending')) {
      const pendingJobs = jobwork.filter((j) => j.current_stage !== 'Completed');
      const pendingOrders = salesOrders.filter((s) => s.status !== 'Dispatched');
      setAiAnswer(
        `Pending Operations: ${pendingJobs.length} Karigar job slips in progress (${pendingJobs.map((j) => `${j.job_slip_no} at ${j.current_stage}`).join(', ') || 'None'}) and ${pendingOrders.length} un-dispatched Sales Orders awaiting QR pack.`
      );
    } else if (q.includes('due') || q.includes('credit') || q.includes('udhaar')) {
      setAiAnswer(
        `Receivables Alert: Total pending party balance is ₹${kpis.totalDue.toLocaleString('en-IN')}. Open Khata & Dues to trigger 1-click WhatsApp reminders.`
      );
    } else {
      setAiAnswer(
        `${activeBranch?.branch_name}: Net Sales ₹${kpis.totalSales.toLocaleString('en-IN')}, GST Output ₹${kpis.totalTax.toLocaleString('en-IN')}, Closing Stock Value ₹${kpis.stockValue.toLocaleString('en-IN')}, Top Moving SKU: ${topDesigns[0]?.sku || 'PAL-ADH-276'}.`
      );
    }
  };

  const downloadTallyXml = () => {
    const vouchers = invoices
      .map(
        (inv) => `  <TALLYMESSAGE xmlns:UDF="TallyUDF">
    <VOUCHER VCHTYPE="${inv.doc_type === 'Credit Note' ? 'Credit Note' : 'Sales'}" ACTION="Create">
      <DATE>${String(inv.created_at || new Date().toISOString()).slice(0, 10).replace(/-/g, '')}</DATE>
      <VOUCHERNUMBER>${inv.invoice_number}</VOUCHERNUMBER>
      <PARTYLEDGERNAME>${inv.customer_name}</PARTYLEDGERNAME>
      <PARTYGSTIN>${inv.customer_gstin || ''}</PARTYGSTIN>
      <ALLLEDGERENTRIES.LIST>
        <LEDGERNAME>Sales Account GST</LEDGERNAME>
        <AMOUNT>${inv.subtotal_inr}</AMOUNT>
      </ALLLEDGERENTRIES.LIST>
      <ALLLEDGERENTRIES.LIST>
        <LEDGERNAME>${inv.is_interstate ? 'IGST Output' : 'CGST + SGST Output'}</LEDGERNAME>
        <AMOUNT>${Number(inv.cgst_inr) + Number(inv.sgst_inr) + Number(inv.igst_inr)}</AMOUNT>
      </ALLLEDGERENTRIES.LIST>
    </VOUCHER>
  </TALLYMESSAGE>`
      )
      .join('\n');

    const xml = `<ENVELOPE>\n <HEADER><TALLYREQUEST>Import Data</TALLYREQUEST></HEADER>\n <BODY><IMPORTDATA><REQUESTDESC><REPORTNAME>Vouchers</REPORTNAME></REQUESTDESC><REQUESTDATA>\n${vouchers}\n </REQUESTDATA></IMPORTDATA></BODY>\n</ENVELOPE>`;
    const blob = new Blob([xml], { type: 'application/xml;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `TallyPrime-${activeBranch?.branch_code}-Vouchers.xml`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Exported TallyPrime XML Voucher Pack!');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} className="no-print">
      {/* AI Analytics Copilot */}
      <div className="adm-panel" style={{ background: 'linear-gradient(135deg, #0b162c, #172b52)', color: '#fff' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Bot size={22} color="#fde68a" />
            <h3 style={{ color: '#fff', margin: 0 }}>Vastra AI Business Intelligence Assistant</h3>
          </div>
          <button type="button" className="btn btn-gold btn-sm" onClick={downloadTallyXml}>
            <Download size={14} /> Export TallyPrime XML Vouchers
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            askAiCopilot(aiPrompt);
          }}
          style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}
        >
          <input
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            placeholder="Ask AI: Show deadstock items, pending karigar work, or credit dues..."
            style={{ flex: 1, minWidth: '240px', padding: '10px 14px', borderRadius: '10px', border: 'none', fontSize: '13.5px' }}
          />
          <button type="submit" className="btn btn-primary btn-sm">Analyze Live Data</button>
        </form>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
          {['Deadstock Alerts', 'Pending Karigar & Orders', 'Credit Due Summary', 'Branch Sales & Stock'].map((pill) => (
            <button
              key={pill}
              type="button"
              onClick={() => {
                setAiPrompt(pill);
                askAiCopilot(pill);
              }}
              style={{ background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.2)', color: '#fde68a', padding: '5px 12px', borderRadius: '999px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
            >
              {pill}
            </button>
          ))}
        </div>

        <div style={{ background: 'rgba(255,255,255,0.08)', padding: '12px 14px', borderRadius: '10px', fontSize: '13.5px', lineHeight: 1.5 }}>
          {aiAnswer}
        </div>
      </div>

      <div className="founder-grid" style={{ alignItems: 'start' }}>
        <div className="adm-panel">
          <div className="adm-panel-head"><h3>Top Moving Designs</h3></div>
          <table className="adm-table">
            <thead><tr><th>SKU</th><th>Product</th><th>Sold Qty</th><th>In Stock</th></tr></thead>
            <tbody>
              {topDesigns.map((d) => (
                <tr key={d.id}><td><strong>{d.sku}</strong></td><td>{d.title}</td><td><span className="adm-pill adm-pill-green">{d.soldQty} pcs</span></td><td>{d.stock_qty} pcs</td></tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="adm-panel">
          <div className="adm-panel-head"><h3 style={{ color: '#9f1239' }}><AlertTriangle size={16} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> Deadstock Watchlist ({deadstock.length})</h3></div>
          <table className="adm-table">
            <thead><tr><th>SKU</th><th>Product</th><th>Stock Qty</th><th>Valuation</th></tr></thead>
            <tbody>
              {deadstock.map((d) => (
                <tr key={d.id}><td><strong>{d.sku}</strong></td><td>{d.title}</td><td><span className="adm-pill adm-pill-amber">{d.stock_qty} pcs</span></td><td>{formatMoney(d.stock_qty * d.cost_price_inr, 'INR')}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ---------- 5. STAFF ROLES & SUPPORT DESK TAB ---------- */
export function ErpStaffRolesTab({ staffRoles = [], setStaffRoles, runOp, notify }) {
  const [form, setForm] = useState({ staff_name: '', role_title: 'Cashier / POS', phone: '' });

  const toggleStaff = async (st) => {
    const r = await fetch('/api/erp/operations', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'toggle_staff', id: st.id, is_active: st.is_active ? 0 : 1 }) });
    const d = await r.json();
    if (r.ok) {
      setStaffRoles((p) => p.map((x) => (x.id === st.id ? d.staff : x)));
      notify(`${st.staff_name} ${d.staff.is_active ? 'Enabled' : 'Disabled'}.`);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} className="no-print">
      <div className="founder-grid" style={{ alignItems: 'start' }}>
        <div className="adm-panel">
          <div className="adm-panel-head"><h3><ShieldCheck size={17} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> Multi-User Staff Permissions ({staffRoles.length})</h3></div>
          <table className="adm-table">
            <thead><tr><th>Staff Name</th><th>Role</th><th>Allowed Permissions</th><th>Status</th></tr></thead>
            <tbody>
              {staffRoles.map((st) => (
                <tr key={st.id}>
                  <td><strong>{st.staff_name}</strong><div style={{ fontSize: '11px', color: '#64748b' }}>{st.phone}</div></td>
                  <td><span className="adm-pill adm-pill-purple">{st.role_title}</span></td>
                  <td style={{ fontSize: '12px' }}>{st.permissions_summary}</td>
                  <td>
                    <button type="button" className={st.is_active ? 'adm-pill adm-pill-green' : 'adm-pill adm-pill-red'} style={{ border: 'none', cursor: 'pointer' }} onClick={() => toggleStaff(st)}>
                      {st.is_active ? 'Active' : 'Paused'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="adm-panel">
          <div className="adm-panel-head"><h3>+ Assign Staff User Role</h3></div>
          <form onSubmit={(e) => { e.preventDefault(); runOp({ action: 'create_staff', ...form }, (d) => { setStaffRoles((p) => [...p, d.staff]); setForm({ staff_name: '', role_title: 'Cashier / POS', phone: '' }); notify(`Added ${d.staff.staff_name} (${d.staff.role_title})!`); }); }} className="form-grid">
            <div className="form-field form-field-full"><label>Staff Member Name *</label><input required value={form.staff_name} onChange={(e) => setForm({ ...form, staff_name: e.target.value })} /></div>
            <div className="form-field"><label>Role *</label><select value={form.role_title} onChange={(e) => setForm({ ...form, role_title: e.target.value })}><option value="Cashier / POS">Cashier / POS</option><option value="Accountant">Accountant</option><option value="Production Manager">Production Manager</option><option value="Dispatch / Godown">Dispatch / Godown</option><option value="Store Owner">Store Owner</option></select></div>
            <div className="form-field"><label>Phone</label><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div className="form-field-full"><button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Grant Role Access</button></div>
          </form>
        </div>
      </div>

      <div className="adm-panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <Headphones size={26} color="#b91c24" />
          <div>
            <strong>Ajmera ERP Training &amp; Dedicated Franchise Desk Support</strong>
            <div style={{ fontSize: '12.5px', color: '#64748b' }}>Need onboarding help for a new franchise store? Reach Surat ERP Support Desk 9:30 AM – 7:30 PM IST.</div>
          </div>
        </div>
        <a href="https://api.whatsapp.com/send?phone=918849429440&text=Hi%20Ajmera%20ERP%20Support%20Desk%2C%20need%20help%20with%20Franchise%20ERP%20billing%20setup." target="_blank" rel="noreferrer" className="btn btn-primary btn-sm">
          <MessageCircle size={14} /> WhatsApp ERP Training Desk
        </a>
      </div>
    </div>
  );
}
