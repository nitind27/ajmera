'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Globe,
  Plane,
  Calculator,
  FilePlus2,
  Ship,
  PackageCheck,
  Users,
  Landmark,
  BadgeIndianRupee,
  FileSpreadsheet,
  Printer,
  Plus,
  ExternalLink,
  Menu,
  X,
  MessageCircle,
  Pencil,
  Receipt,
  CheckCircle2,
  Eye,
  LogOut,
} from 'lucide-react';
import { formatMoney } from '@/lib/siteData';
import {
  ExportCommercialInvoicePrint,
  ExportPackingListPrint,
  ExportOriginCertificatePrint,
} from './ExportDocsPrint';
import {
  ExportCalcAndPlaybook,
  ExportPackingAndCustomsTab,
  ExportForexAndIncentivesTab,
  ExportTallyAndComplianceTab,
} from './ExportErpModules';

const SHIPMENT_STAGES = [
  'Proforma & Order',
  'Packing & QC',
  'CHA Customs & Shipping Bill',
  'LEO & In-Transit',
  'Delivered & e-BRC Closed',
];

const LEO_STATUSES = [
  'Pending Filing',
  'Examined / Query',
  'LEO Granted',
  'Loaded on Vessel/Flight',
];

export default function ExportErpClient({ initialData, currentUser }) {
  const [tab, setTab] = useState('overview');

  const handleLogout = async () => {
    await fetch('/api/admin/auth', { method: 'DELETE' });
    window.location.reload();
  };
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [loading, setLoading] = useState(false);

  const [compliance, setCompliance] = useState(initialData.compliance);
  const [fxRates, setFxRates] = useState(initialData.fxRates || []);
  const [buyers, setBuyers] = useState(initialData.buyers || []);
  const [shipments, setShipments] = useState(initialData.shipments || []);
  const [cartons, setCartons] = useState(initialData.cartons || []);
  const [remittances, setRemittances] = useState(initialData.remittances || []);
  const [incentives, setIncentives] = useState(initialData.incentives || []);
  const [tallyVouchers, setTallyVouchers] = useState(initialData.tallyVouchers || []);
  const [skus] = useState(initialData.skus || []);

  // Print & Modal state
  const [printJob, setPrintJob] = useState(null); // { docType: 'invoice' | 'packing' | 'coo', shipment, buyer }
  const [previewJob, setPreviewJob] = useState(null);
  const [editingCustoms, setEditingCustoms] = useState(null);
  const [buyerModalOpen, setBuyerModalOpen] = useState(false);
  const [buyerForm, setBuyerForm] = useState({
    id: null,
    company_name: '',
    contact_person: '',
    country: 'United States',
    city: '',
    port_of_discharge: 'USNYC (Newark / JFK Air)',
    tax_reg_no: '',
    preferred_currency: 'USD',
    preferred_incoterm: 'CIF',
    payment_terms: '50% TT Advance / 50% Against BL',
    phone_whatsapp: '',
    email: '',
  });

  // New Export Invoice Builder State
  const defaultBuyer = initialData.buyers?.[0];
  const [invBuyerId, setInvBuyerId] = useState(defaultBuyer?.id || '');
  const [invCurrency, setInvCurrency] = useState(defaultBuyer?.preferred_currency || 'USD');
  const [invIncoterm, setInvIncoterm] = useState(defaultBuyer?.preferred_incoterm || 'CIF');
  const [invMode, setInvMode] = useState('Air Cargo (DHL/FedEx)');
  const [invPortLoad, setInvPortLoad] = useState('INBOM (Mumbai Air Cargo)');
  const [invPortDisc, setInvPortDisc] = useState(defaultBuyer?.port_of_discharge || 'USNYC');
  const [invCarrier, setInvCarrier] = useState('DHL Express Worldwide');
  const [invTaxRegime, setInvTaxRegime] = useState('LUT 0% GST (Zero-Rated)');
  const [invFreightFx, setInvFreightFx] = useState(320);
  const [invInsFx, setInvInsFx] = useState(35);
  const [invNotes, setInvNotes] = useState('Silica gel moisture barrier poly sleeves + 5-ply virgin export boxes.');
  const [invLines, setInvLines] = useState([
    {
      sku: initialData.skus?.[0]?.sku || 'AJM-EXP-101',
      title: initialData.skus?.[0]?.title || 'Banarasi Wedding Silk Saree (Export Lot)',
      hsn: initialData.skus?.[0]?.hsn_code || '5407',
      fabric: 'Viscose / Zari Silk',
      qty: 80,
      rate_fx: 18.5,
      net_kg: 48,
      cartons: '1-3',
    },
  ]);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4200);
  };

  const reloadBootstrap = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/export/bootstrap');
      const d = await res.json();
      if (!res.ok) return notify(d.error || 'Refresh failed.');
      setCompliance(d.compliance);
      setFxRates(d.fxRates || []);
      setBuyers(d.buyers || []);
      setShipments(d.shipments || []);
      setCartons(d.cartons || []);
      setRemittances(d.remittances || []);
      setIncentives(d.incentives || []);
      setTallyVouchers(d.tallyVouchers || []);
    } finally {
      setLoading(false);
    }
  };

  const kpis = useMemo(() => {
    const totalExportInr = shipments.reduce((s, x) => s + Number(x.total_invoice_inr || 0), 0);
    const totalRealizedInr = remittances.reduce((s, r) => s + Number(r.realized_inr || 0), 0);
    const totalIncentivesInr = incentives.reduce((s, i) => s + Number(i.rodtep_inr || 0) + Number(i.dbk_inr || 0), 0);
    const totalFxGain = remittances.reduce((s, r) => s + Number(r.forex_gain_loss_inr || 0), 0);
    const pendingCustoms = shipments.filter((s) => s.stage !== 'Delivered & e-BRC Closed').length;
    return { totalExportInr, totalRealizedInr, totalIncentivesInr, totalFxGain, pendingCustoms };
  }, [shipments, remittances, incentives]);

  const activeFxRate = useMemo(() => {
    const row = fxRates.find((f) => f.currency_code === invCurrency);
    return Number(row?.rbi_rate || 85.4);
  }, [fxRates, invCurrency]);

  const builderTotals = useMemo(() => {
    const fobFx = invLines.reduce((s, l) => s + Number(l.qty || 0) * Number(l.rate_fx || 0), 0);
    const totalFx = fobFx + Number(invFreightFx || 0) + Number(invInsFx || 0);
    const totalInr = totalFx * activeFxRate;
    const totalPcs = invLines.reduce((s, l) => s + Number(l.qty || 0), 0);
    const netKg = invLines.reduce((s, l) => s + Number(l.net_kg || 0), 0);
    return { fobFx, totalFx, totalInr, totalPcs, netKg };
  }, [invLines, invFreightFx, invInsFx, activeFxRate]);

  const firePrintDoc = (docType, shipment) => {
    const buyer = buyers.find((b) => b.id === shipment.buyer_id);
    setPrintJob({ docType, shipment, buyer });
    setTimeout(() => window.print(), 140);
  };

  const handleSelectBuyerForInv = (idStr) => {
    const id = Number(idStr);
    setInvBuyerId(id);
    const b = buyers.find((x) => x.id === id);
    if (b) {
      setInvCurrency(b.preferred_currency || 'USD');
      setInvIncoterm(b.preferred_incoterm || 'CIF');
      setInvPortDisc(b.port_of_discharge || '');
    }
  };

  const addSkuToBuilder = (skuObj) => {
    const inr = Number(skuObj.selling_price_inr || 1100);
    const fxEst = Number(((inr * 1.28) / activeFxRate).toFixed(2));
    setInvLines((prev) => [
      ...prev,
      {
        sku: skuObj.sku,
        title: skuObj.title,
        hsn: skuObj.hsn_code || '5407',
        fabric: skuObj.category_name || 'Surat Textile',
        qty: 40,
        rate_fx: fxEst,
        net_kg: 22,
        cartons: String(prev.length + 1),
      },
    ]);
    notify(`Added ${skuObj.title} (~${invCurrency} ${fxEst}/pc) to Export Invoice!`);
  };

  const handleCreateExportShipment = async (e) => {
    e.preventDefault();
    if (!invBuyerId || invLines.length === 0) return notify('Select overseas buyer & at least 1 SKU.');
    setLoading(true);
    try {
      const res = await fetch('/api/export/shipments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          buyer_id: invBuyerId,
          currency_code: invCurrency,
          fx_rate_locked: activeFxRate,
          incoterm: invIncoterm,
          shipment_mode: invMode,
          port_of_loading: invPortLoad,
          port_of_discharge: invPortDisc,
          carrier_name: invCarrier,
          tax_regime: invTaxRegime,
          freight_fx: invFreightFx,
          insurance_fx: invInsFx,
          notes: invNotes,
          line_items: invLines,
        }),
      });
      const d = await res.json();
      if (!res.ok) return notify(d.error || 'Failed to generate export invoice.');
      await reloadBootstrap();
      setTab('shipments');
      notify(`Created Export Invoice ${d.shipment.invoice_no} + Packing List + RoDTEP + Tally Sale Voucher!`);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCustoms = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/export/shipments', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editingCustoms),
    });
    const d = await res.json();
    if (!res.ok) return notify(d.error || 'Update failed.');
    setEditingCustoms(null);
    await reloadBootstrap();
    notify(`Updated Shipping Bill / LEO & AWB for ${d.shipment.shipment_no}!`);
  };

  const handleSaveBuyer = async (e) => {
    e.preventDefault();
    const isEdit = Boolean(buyerForm.id);
    const res = await fetch('/api/export/buyers', {
      method: isEdit ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(buyerForm),
    });
    const d = await res.json();
    if (!res.ok) return notify(d.error || 'Could not save overseas buyer.');
    setBuyerModalOpen(false);
    await reloadBootstrap();
    notify(isEdit ? `Updated ${d.buyer.company_name}!` : `Onboarded Overseas Buyer ${d.buyer.company_name} (${d.buyer.country})!`);
  };

  const NAV = [
    { key: 'overview', label: 'Export Overview & Guide', icon: Globe },
    { key: 'calculator', label: 'Price Calculator & Playbook', icon: Calculator },
    { key: 'new_invoice', label: 'Create Export Invoice', icon: FilePlus2 },
    { key: 'shipments', label: 'Shipments, Docs & LEO', icon: Ship, count: shipments.length },
    { key: 'packing', label: 'Carton Packing & CBM', icon: PackageCheck, count: cartons.length },
    { key: 'buyers', label: 'Overseas Buyers Master', icon: Users, count: buyers.length },
    { key: 'forex', label: 'FEMA Forex & e-BRC', icon: Landmark, count: remittances.filter((r) => r.ebrc_status !== 'DGFT e-BRC Realized').length },
    { key: 'incentives', label: 'RoDTEP & Duty Drawback', icon: BadgeIndianRupee, count: incentives.length },
    { key: 'tally', label: 'Tally XML & IEC / LUT', icon: FileSpreadsheet, count: tallyVouchers.length },
  ];

  return (
    <div className={printJob ? 'erp-wrapper-printing' : ''}>
      {/* Dedicated Commercial A4 Export Print Engine */}
      <div className="erp-print-only">
        {printJob?.docType === 'invoice' && (
          <ExportCommercialInvoicePrint shipment={printJob.shipment} buyer={printJob.buyer} compliance={compliance} />
        )}
        {printJob?.docType === 'packing' && (
          <ExportPackingListPrint
            shipment={printJob.shipment}
            buyer={printJob.buyer}
            cartons={cartons.filter((c) => c.shipment_id === printJob.shipment.id)}
            compliance={compliance}
          />
        )}
        {printJob?.docType === 'coo' && (
          <ExportOriginCertificatePrint shipment={printJob.shipment} buyer={printJob.buyer} compliance={compliance} />
        )}
      </div>

      <div className="adm-shell">
        <aside className={`adm-sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="adm-brand">
            <div className="adm-brand-badge" style={{ background: 'linear-gradient(135deg, #0ea5e9, #0284c7)', color: '#fff' }}>
              EXP
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '15px', lineHeight: 1.15 }}>Ajmera Global Exports</div>
              <div style={{ fontSize: '11px', color: '#bae6fd', fontWeight: 600 }}>DGFT • Customs • FEMA OS</div>
            </div>
          </div>

          <div style={{ padding: '6px 10px', marginBottom: '8px', borderRadius: '10px', background: 'rgba(14,165,233,0.14)', border: '1px solid rgba(56,189,248,0.28)', fontSize: '11px', color: '#e0f2fe' }}>
            <div><strong>IEC:</strong> {compliance?.iec_code || 'AABCA9482K'}</div>
            <div><strong>LUT:</strong> {compliance?.lut_fy || '2026-27'} Zero-Rated GST</div>
          </div>

          <div className="adm-nav-list">
            {NAV.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.key}
                  type="button"
                  className={`adm-nav-item ${tab === item.key ? 'active' : ''}`}
                  onClick={() => {
                    setTab(item.key);
                    setSidebarOpen(false);
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '9px' }}>
                    <Icon size={15} />
                    {item.label}
                  </span>
                  {item.count !== undefined && <span className="adm-nav-count">{item.count}</span>}
                </button>
              );
            })}
          </div>

          <div style={{ marginTop: 'auto', borderTop: '1px solid rgba(255,255,255,0.12)', paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <Link href="/global-buyers" target="_blank" rel="noopener noreferrer" className="btn btn-sm" style={{ background: '#0ea5e9', color: '#fff', fontWeight: 800 }}>
              <Globe size={13} /> Global Lead Finder ↗
            </Link>
            <Link href="/erp-billing" target="_blank" rel="noopener noreferrer" className="btn btn-sm" style={{ background: '#059669', color: '#fff', fontWeight: 700 }}>
              <Receipt size={13} /> POS &amp; Vastra Billing ↗
            </Link>
            <Link href="/staff-erp" target="_blank" rel="noopener noreferrer" className="btn btn-sm" style={{ background: '#d97706', color: '#fff', fontWeight: 700 }}>
              Staff HR &amp; Payroll ↗
            </Link>
            <Link href="/admin" target="_blank" rel="noopener noreferrer" className="btn btn-gold btn-sm">
              Master Admin Panel <ExternalLink size={13} />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-sm"
              style={{ width: '100%', background: '#991b1b', color: '#fff', fontWeight: 800, border: '1px solid rgba(255,255,255,0.18)' }}
            >
              <LogOut size={14} /> Logout Export ERP
            </button>
          </div>
        </aside>

        <div className="adm-workspace">
          <header className="adm-topbar no-print">
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <button type="button" className="adm-mobile-toggle" onClick={() => setSidebarOpen((p) => !p)}>
                {sidebarOpen ? <X size={18} /> : <Menu size={18} />} Export Menu
              </button>
              <div>
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#0284c7', textTransform: 'uppercase' }}>
                  {compliance?.company_name || 'AJMERA FASHION LIMITED'} • AD Code: {compliance?.ad_code}
                </div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '18px' }}>
                  {NAV.find((n) => n.key === tab)?.label}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setTab('calculator')}>
                <Calculator size={14} /> Margin Calculator &amp; Guide
              </button>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setTab('new_invoice')}>
                <Plus size={14} /> New Export Invoice
              </button>
              {currentUser?.username && (
                <span className="adm-pill adm-pill-purple">
                  {currentUser.username} • {currentUser.role}
                </span>
              )}
              <button type="button" className="adm-btn-icon adm-btn-danger" onClick={handleLogout} title="Logout">
                <LogOut size={13} /> Logout
              </button>
            </div>
          </header>

          <main className="adm-main">
            {toast && <div className="adm-toast no-print">{toast}</div>}

            {/* ===================== 1. EXPORT OVERVIEW & BEGINNER GUIDED LAUNCHPAD ===================== */}
            {tab === 'overview' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }} className="no-print">
                <div className="adm-kpi-grid">
                  <div className="adm-kpi"><div className="adm-kpi-label">Total Global Exports (INR)</div><div className="adm-kpi-val" style={{ color: '#0284c7' }}>{formatMoney(kpis.totalExportInr, 'INR')}</div><div className="adm-kpi-sub">{shipments.length} Commercial Shipments</div></div>
                  <div className="adm-kpi"><div className="adm-kpi-label">Forex Realized (Bank)</div><div className="adm-kpi-val" style={{ color: '#059669' }}>{formatMoney(kpis.totalRealizedInr, 'INR')}</div><div className="adm-kpi-sub">Net FX Gain: {kpis.totalFxGain >= 0 ? '+' : ''}{formatMoney(kpis.totalFxGain, 'INR')}</div></div>
                  <div className="adm-kpi"><div className="adm-kpi-label">Govt RoDTEP + DBK Benefit</div><div className="adm-kpi-val" style={{ color: '#b45309' }}>{formatMoney(kpis.totalIncentivesInr, 'INR')}</div><div className="adm-kpi-sub">Extra Govt Incentive Profit</div></div>
                  <div className="adm-kpi"><div className="adm-kpi-label">Active Pipeline / Buyers</div><div className="adm-kpi-val">{kpis.pendingCustoms} / {buyers.length}</div><div className="adm-kpi-sub">USA, UAE, UK, Canada, Aus, SG</div></div>
                </div>

                <div className="adm-panel" style={{ background: 'linear-gradient(135deg, #091326, #13294b)', color: '#fff', border: 'none' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
                    <div>
                      <div style={{ fontSize: '11.5px', fontWeight: 800, color: '#7dd3fc', textTransform: 'uppercase' }}>
                        <Plane size={13} style={{ verticalAlign: 'middle', marginRight: '5px' }} /> Naye Exporters Ke Liye Quick Launchpad
                      </div>
                      <h3 style={{ color: '#fff', marginTop: '4px', fontSize: '18px' }}>Surat Se Videsh Bhejne Ka Har Kaam Ek Hi Jagah — Bina Kisi Confusion Ke</h3>
                      <p style={{ color: '#cbd5e1', fontSize: '12.5px', marginTop: '4px', maxWidth: '720px' }}>
                        1) <strong>Price Calculator</strong> se foreign rate ($/AED/£) nikalein → 2) <strong>Create Export Invoice</strong> me 0% GST LUT bill banayein → 3) <strong>Commercial Invoice, Packing List &amp; Origin Cert</strong> print karein → 4) <strong>Customs SB/LEO, FEMA e-BRC</strong> aur <strong>4.5% RoDTEP Bonus</strong> track karein!
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <button type="button" className="btn btn-gold btn-sm" onClick={() => setTab('calculator')}>Open Playbook &amp; Calculator</button>
                      <button type="button" className="btn btn-sm" style={{ background: '#0ea5e9', color: '#fff', fontWeight: 700 }} onClick={() => setTab('new_invoice')}>Make First Export Bill</button>
                    </div>
                  </div>
                </div>

                <div className="adm-panel">
                  <div className="adm-panel-head">
                    <h3>Recent International Shipments &amp; Live FX Desk</h3>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => setTab('shipments')}>Manage All Shipments →</button>
                  </div>
                  <div className="adm-table-wrap">
                    <table className="adm-table">
                      <thead><tr><th>Invoice / Shipment</th><th>Overseas Importer</th><th>Mode &amp; Term</th><th>Total Value</th><th>Customs / LEO</th><th>Print Docs</th></tr></thead>
                      <tbody>
                        {shipments.map((s) => (
                          <tr key={s.id}>
                            <td><strong>{s.invoice_no}</strong><div style={{ fontSize: '11px', color: '#64748b' }}>{s.shipment_no} • {String(s.shipment_date).slice(0, 10)}</div></td>
                            <td><strong>{s.buyer_name}</strong><div style={{ fontSize: '11px', color: '#64748b' }}>{s.destination_country} ({s.port_of_discharge})</div></td>
                            <td style={{ fontSize: '12px' }}><span className="adm-pill adm-pill-purple">{s.incoterm}</span><div>{s.shipment_mode}</div></td>
                            <td><strong>{s.currency_code} {Number(s.total_invoice_fx).toLocaleString()}</strong><div style={{ fontSize: '11px', color: '#059669' }}>{formatMoney(s.total_invoice_inr, 'INR')}</div></td>
                            <td><span className="adm-pill adm-pill-amber">{s.stage}</span><div style={{ fontSize: '11px', color: '#64748b' }}>{s.shipping_bill_no || 'Pending SB'}</div></td>
                            <td>
                              <div style={{ display: 'flex', gap: '5px' }}>
                                <button type="button" className="adm-btn-icon" onClick={() => firePrintDoc('invoice', s)}><Printer size={12} /> Inv</button>
                                <button type="button" className="adm-btn-icon" onClick={() => firePrintDoc('packing', s)}>Pkg</button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ===================== 2. CALCULATOR & PLAYBOOK ===================== */}
            {tab === 'calculator' && (
              <div className="no-print"><ExportCalcAndPlaybook fxRates={fxRates} skus={skus} /></div>
            )}

            {/* ===================== 3. CREATE EXPORT COMMERCIAL INVOICE ===================== */}
            {tab === 'new_invoice' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '18px' }} className="no-print">
                <form onSubmit={handleCreateExportShipment} className="adm-panel">
                  <div className="adm-panel-head">
                    <div>
                      <h3>Generate Export Proforma / Commercial Invoice</h3>
                      <p style={{ fontSize: '12px', color: '#64748b' }}>Automatic LUT 0% GST, Packing List CBM, RoDTEP+DBK &amp; Tally Export Voucher generate hota hai.</p>
                    </div>
                  </div>

                  <div className="form-grid" style={{ marginBottom: '14px' }}>
                    <div className="form-field form-field-full">
                      <label>Overseas Buyer / Importer *</label>
                      <select value={invBuyerId} onChange={(e) => handleSelectBuyerForInv(e.target.value)}>
                        {buyers.map((b) => <option key={b.id} value={b.id}>{b.company_name} — {b.country} ({b.preferred_currency})</option>)}
                      </select>
                    </div>
                    <div className="form-field">
                      <label>Quote Currency (Locked RBI Rate: ₹{activeFxRate})</label>
                      <select value={invCurrency} onChange={(e) => setInvCurrency(e.target.value)}>
                        {fxRates.map((f) => <option key={f.currency_code} value={f.currency_code}>{f.currency_code} — 1 = ₹{f.rbi_rate}</option>)}
                      </select>
                    </div>
                    <div className="form-field">
                      <label>Incoterm *</label>
                      <select value={invIncoterm} onChange={(e) => setInvIncoterm(e.target.value)}>
                        {['EXW', 'FOB', 'CFR', 'CIF', 'CIP', 'DDP'].map((i) => <option key={i} value={i}>{i}</option>)}
                      </select>
                    </div>
                    <div className="form-field">
                      <label>Dispatch Mode</label>
                      <select value={invMode} onChange={(e) => setInvMode(e.target.value)}>
                        <option value="Air Cargo (DHL/FedEx)">Air Cargo (DHL/FedEx)</option>
                        <option value="Sea LCL Consolidation">Sea LCL Consolidation</option>
                        <option value="Sea 20ft FCL">Sea 20ft FCL</option>
                        <option value="Sea 40ft HQ">Sea 40ft HQ</option>
                      </select>
                    </div>
                    <div className="form-field"><label>Port of Loading (India)</label><input value={invPortLoad} onChange={(e) => setInvPortLoad(e.target.value)} /></div>
                    <div className="form-field"><label>Port of Discharge (Destination)</label><input value={invPortDisc} onChange={(e) => setInvPortDisc(e.target.value)} /></div>
                    <div className="form-field"><label>Carrier / Courier Line</label><input value={invCarrier} onChange={(e) => setInvCarrier(e.target.value)} /></div>
                    <div className="form-field">
                      <label>GST Export Regime</label>
                      <select value={invTaxRegime} onChange={(e) => setInvTaxRegime(e.target.value)}>
                        <option value="LUT 0% GST (Zero-Rated)">LUT 0% GST (Zero-Rated)</option>
                        <option value="IGST Paid (Refundable)">IGST Paid (Refundable)</option>
                      </select>
                    </div>
                    <div className="form-field"><label>Freight ({invCurrency})</label><input type="number" step="0.01" value={invFreightFx} onChange={(e) => setInvFreightFx(e.target.value)} /></div>
                    <div className="form-field"><label>Marine Insurance ({invCurrency})</label><input type="number" step="0.01" value={invInsFx} onChange={(e) => setInvInsFx(e.target.value)} /></div>
                  </div>

                  <div style={{ fontWeight: 800, fontSize: '13px', marginBottom: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>Export Line Items ({invLines.length})</span>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => setInvLines([...invLines, { sku: 'AJM-CUSTOM', title: 'Custom Ethnic Lot', hsn: '5407', fabric: 'Silk Blend', qty: 40, rate_fx: 16, net_kg: 22, cartons: String(invLines.length + 1) }])}
                    >
                      + Custom Row
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '14px' }}>
                    {invLines.map((line, idx) => (
                      <div key={idx} style={{ border: '1px solid #cbd5e1', borderRadius: '10px', padding: '10px', background: '#f8fafc', display: 'grid', gridTemplateColumns: '1.6fr 0.6fr 0.6fr 0.7fr auto', gap: '6px', alignItems: 'end' }}>
                        <div className="form-field"><label style={{ fontSize: '10px' }}>Product &amp; HSN</label><input value={line.title} onChange={(e) => { const n = [...invLines]; n[idx].title = e.target.value; setInvLines(n); }} /></div>
                        <div className="form-field"><label style={{ fontSize: '10px' }}>HSN</label><input value={line.hsn} onChange={(e) => { const n = [...invLines]; n[idx].hsn = e.target.value; setInvLines(n); }} /></div>
                        <div className="form-field"><label style={{ fontSize: '10px' }}>Qty</label><input type="number" value={line.qty} onChange={(e) => { const n = [...invLines]; n[idx].qty = e.target.value; setInvLines(n); }} /></div>
                        <div className="form-field"><label style={{ fontSize: '10px' }}>{invCurrency}/Pc</label><input type="number" step="0.01" value={line.rate_fx} onChange={(e) => { const n = [...invLines]; n[idx].rate_fx = e.target.value; setInvLines(n); }} /></div>
                        <button type="button" className="adm-btn-icon" onClick={() => setInvLines(invLines.filter((_, i) => i !== idx))}><X size={13} /></button>
                      </div>
                    ))}
                  </div>

                  <div style={{ padding: '12px', borderRadius: '12px', background: '#091326', color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                    <div>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>FOB: {invCurrency} {builderTotals.fobFx.toFixed(2)} • {builderTotals.totalPcs} Pcs • ~{builderTotals.netKg} Kg</div>
                      <div style={{ fontSize: '20px', fontWeight: 900, color: '#7dd3fc' }}>
                        Total {invIncoterm}: {invCurrency} {builderTotals.totalFx.toFixed(2)} ({formatMoney(builderTotals.totalInr, 'INR')})
                      </div>
                    </div>
                    <button type="submit" className="btn btn-gold" disabled={loading}><CheckCircle2 size={15} /> Issue Export Invoice</button>
                  </div>
                </form>

                <div className="adm-panel">
                  <div className="adm-panel-head"><h3>Quick Pick Surat Export SKUs (Tap to Add)</h3></div>
                  <div className="erp-sku-grid">
                    {skus.map((s) => (
                      <button key={s.sku} type="button" className="erp-sku-tile" onClick={() => addSkuToBuilder(s)}>
                        <img src={s.image_url || '/images/products/palmera-adhira-276.png'} alt={s.title} />
                        <div style={{ fontSize: '11.5px', fontWeight: 800, color: '#0f172a' }}>{s.title}</div>
                        <div style={{ fontSize: '11px', color: '#0284c7', fontWeight: 700 }}>HSN {s.hsn_code} • Mill ₹{s.selling_price_inr}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ===================== 4. SHIPMENTS, DOCS & CUSTOMS TRACKER ===================== */}
            {tab === 'shipments' && (
              <div className="adm-panel no-print">
                <div className="adm-panel-head">
                  <div>
                    <h3>Export Shipments, Customs Filing (Shipping Bill / LEO) &amp; A4 Print Docs ({shipments.length})</h3>
                    <p style={{ fontSize: '12.5px', color: '#64748b', marginTop: '2px' }}>Print Commercial Invoice, Packing List, Certificate of Origin, ya CHA Shipping Bill &amp; AWB update karein.</p>
                  </div>
                </div>

                <div className="adm-table-wrap">
                  <table className="adm-table">
                    <thead><tr><th>Invoice &amp; Buyer</th><th>Route &amp; Term</th><th>Qty / Weight / Value</th><th>Shipping Bill &amp; AWB</th><th>Actions &amp; Print Docs</th></tr></thead>
                    <tbody>
                      {shipments.map((s) => {
                        const buyer = buyers.find((b) => b.id === s.buyer_id);
                        return (
                          <tr key={s.id}>
                            <td><strong>{s.invoice_no}</strong><div style={{ fontSize: '11.5px', fontWeight: 700, color: '#0284c7' }}>{s.buyer_name}</div><div style={{ fontSize: '11px', color: '#64748b' }}>{s.shipment_no} • {s.destination_country}</div></td>
                            <td style={{ fontSize: '11.5px' }}><strong>{s.port_of_loading}</strong><div style={{ color: '#475569' }}>→ {s.port_of_discharge}</div><span className="adm-pill adm-pill-purple">{s.incoterm} • {s.shipment_mode}</span></td>
                            <td style={{ fontSize: '12px' }}><strong>{s.cartons_count} Ctns • {s.gross_weight_kg} kg</strong><div>{s.currency_code} {Number(s.total_invoice_fx).toLocaleString()} ({formatMoney(s.total_invoice_inr, 'INR')})</div></td>
                            <td style={{ fontSize: '11.5px' }}>
                              <span className={s.stage === 'Delivered & e-BRC Closed' ? 'adm-pill adm-pill-green' : 'adm-pill adm-pill-amber'}>{s.stage}</span>
                              <div style={{ marginTop: '3px' }}>SB: <strong>{s.shipping_bill_no || 'Pending'}</strong> ({s.leo_status})</div>
                              <div style={{ color: '#475569' }}>{s.carrier_name}: {s.awb_bl_no || '-'}</div>
                            </td>
                            <td>
                              <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                                <button type="button" className="adm-btn-icon" onClick={() => setPreviewJob({ docType: 'invoice', shipment: s, buyer })}><Eye size={12} /> View</button>
                                <button type="button" className="adm-btn-icon" onClick={() => firePrintDoc('invoice', s)}><Printer size={12} /> Invoice</button>
                                <button type="button" className="adm-btn-icon" onClick={() => firePrintDoc('packing', s)}>Packing List</button>
                                <button type="button" className="adm-btn-icon" onClick={() => firePrintDoc('coo', s)}>Origin Cert</button>
                                <button type="button" className="adm-btn-icon" onClick={() => setEditingCustoms({ ...s })}><Pencil size={12} /> CHA / AWB</button>
                                {buyer?.phone_whatsapp && (
                                  <a
                                    href={`https://api.whatsapp.com/send?phone=${String(buyer.phone_whatsapp).replace(/\D/g, '')}&text=${encodeURIComponent(
                                      `Hello ${buyer.contact_person}, your Ajmera Export Shipment ${s.invoice_no} (${s.incoterm} ${s.currency_code} ${s.total_invoice_fx}, ${s.cartons_count} cartons) status is '${s.stage}'. Tracking/AWB: ${s.awb_bl_no || 'Processing'}.`
                                    )}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="adm-btn-icon"
                                  >
                                    <MessageCircle size={12} />
                                  </a>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ===================== 5. PACKING LIST & CBM ===================== */}
            {tab === 'packing' && (
              <div className="no-print"><ExportPackingAndCustomsTab shipments={shipments} cartons={cartons} onReload={reloadBootstrap} notify={notify} /></div>
            )}

            {/* ===================== 6. OVERSEAS BUYERS MASTER ===================== */}
            {tab === 'buyers' && (
              <div className="adm-panel no-print">
                <div className="adm-panel-head">
                  <div>
                    <h3>Overseas Importers &amp; Global Wholesale Buyers ({buyers.length})</h3>
                    <p style={{ fontSize: '12.5px', color: '#64748b', marginTop: '2px' }}>Har country ke buyer ki EORI / EIN / TRN Tax ID, destination port, Incoterm aur credit terms manage karein.</p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      setBuyerForm({
                        id: null,
                        company_name: '',
                        contact_person: '',
                        country: 'United States',
                        city: '',
                        port_of_discharge: 'USNYC (Newark / JFK Air)',
                        tax_reg_no: '',
                        preferred_currency: 'USD',
                        preferred_incoterm: 'CIF',
                        payment_terms: '50% TT Advance / 50% Against BL',
                        phone_whatsapp: '',
                        email: '',
                      });
                      setBuyerModalOpen(true);
                    }}
                  >
                    <Plus size={14} /> Add Overseas Buyer
                  </button>
                </div>

                <div className="adm-table-wrap">
                  <table className="adm-table">
                    <thead><tr><th>Importer Company</th><th>Country &amp; Port</th><th>Tax / EORI / EIN</th><th>Incoterm &amp; Currency</th><th>Payment Terms</th><th>Actions</th></tr></thead>
                    <tbody>
                      {buyers.map((b) => (
                        <tr key={b.id}>
                          <td><strong>{b.company_name}</strong><div style={{ fontSize: '11px', color: '#64748b' }}>{b.buyer_code} • {b.contact_person}</div></td>
                          <td style={{ fontSize: '12px' }}><strong>{b.country}</strong> ({b.city})<div style={{ color: '#0284c7' }}>{b.port_of_discharge}</div></td>
                          <td style={{ fontSize: '12px' }}>{b.tax_reg_no || '-'}</td>
                          <td><span className="adm-pill adm-pill-green">{b.preferred_currency} • {b.preferred_incoterm}</span></td>
                          <td style={{ fontSize: '12px' }}>{b.payment_terms}</td>
                          <td>
                            <button type="button" className="adm-btn-icon" onClick={() => { setBuyerForm({ ...b }); setBuyerModalOpen(true); }}><Pencil size={12} /> Edit</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ===================== 7. FEMA FOREX & e-BRC ===================== */}
            {tab === 'forex' && (
              <div className="no-print"><ExportForexAndIncentivesTab shipments={shipments} remittances={remittances} fxRates={fxRates} incentives={incentives} onReload={reloadBootstrap} notify={notify} mode="forex" /></div>
            )}

            {/* ===================== 8. RoDTEP & DUTY DRAWBACK ===================== */}
            {tab === 'incentives' && (
              <div className="no-print"><ExportForexAndIncentivesTab shipments={shipments} remittances={remittances} fxRates={fxRates} incentives={incentives} onReload={reloadBootstrap} notify={notify} mode="incentives" /></div>
            )}

            {/* ===================== 9. TALLY EXPORT XML & IEC COMPLIANCE ===================== */}
            {tab === 'tally' && (
              <div className="no-print"><ExportTallyAndComplianceTab tallyVouchers={tallyVouchers} compliance={compliance} onReload={reloadBootstrap} notify={notify} /></div>
            )}
          </main>
        </div>

        {/* ===================== CUSTOMS SHIPPING BILL / LEO MODAL ===================== */}
        {editingCustoms && (
          <div className="modal-backdrop no-print" onClick={() => setEditingCustoms(null)}>
            <div className="modal-card" style={{ maxWidth: '640px' }} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
              <div className="modal-head">
                <h3>CHA Customs, Shipping Bill &amp; AWB Tracking • {editingCustoms.shipment_no}</h3>
                <button type="button" className="modal-close" onClick={() => setEditingCustoms(null)}><X size={18} /></button>
              </div>
              <form onSubmit={handleSaveCustoms} className="modal-body form-grid">
                <div className="form-field"><label>ICEGATE Shipping Bill No</label><input value={editingCustoms.shipping_bill_no || ''} onChange={(e) => setEditingCustoms({ ...editingCustoms, shipping_bill_no: e.target.value })} placeholder="SB-9185402-INNSA" /></div>
                <div className="form-field"><label>Shipping Bill Date</label><input type="date" value={editingCustoms.shipping_bill_date ? String(editingCustoms.shipping_bill_date).slice(0, 10) : ''} onChange={(e) => setEditingCustoms({ ...editingCustoms, shipping_bill_date: e.target.value })} /></div>
                <div className="form-field"><label>Customs LEO Status</label><select value={editingCustoms.leo_status} onChange={(e) => setEditingCustoms({ ...editingCustoms, leo_status: e.target.value })}>{LEO_STATUSES.map((l) => <option key={l} value={l}>{l}</option>)}</select></div>
                <div className="form-field"><label>Lifecycle Stage</label><select value={editingCustoms.stage} onChange={(e) => setEditingCustoms({ ...editingCustoms, stage: e.target.value })}>{SHIPMENT_STAGES.map((st) => <option key={st} value={st}>{st}</option>)}</select></div>
                <div className="form-field"><label>Carrier / Shipping Line</label><input value={editingCustoms.carrier_name || ''} onChange={(e) => setEditingCustoms({ ...editingCustoms, carrier_name: e.target.value })} /></div>
                <div className="form-field"><label>AWB / Master Bill of Lading No</label><input value={editingCustoms.awb_bl_no || ''} onChange={(e) => setEditingCustoms({ ...editingCustoms, awb_bl_no: e.target.value })} /></div>
                <div className="form-field"><label>Container / ULD &amp; Seal No</label><input value={editingCustoms.container_no || ''} onChange={(e) => setEditingCustoms({ ...editingCustoms, container_no: e.target.value })} /></div>
                <div className="form-field"><label>Destination ETA Date</label><input type="date" value={editingCustoms.eta_date ? String(editingCustoms.eta_date).slice(0, 10) : ''} onChange={(e) => setEditingCustoms({ ...editingCustoms, eta_date: e.target.value })} /></div>
                <div className="form-field form-field-full"><label>CHA / Customs Remarks</label><input value={editingCustoms.notes || ''} onChange={(e) => setEditingCustoms({ ...editingCustoms, notes: e.target.value })} /></div>
                <div className="form-field-full" style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                  <button type="button" className="btn btn-outline" onClick={() => setEditingCustoms(null)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Save Customs Update</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ===================== ADD / EDIT OVERSEAS BUYER MODAL ===================== */}
        {buyerModalOpen && (
          <div className="modal-backdrop no-print" onClick={() => setBuyerModalOpen(false)}>
            <div className="modal-card" style={{ maxWidth: '680px' }} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
              <div className="modal-head">
                <h3>{buyerForm.id ? `Edit Buyer: ${buyerForm.company_name}` : 'Add New Overseas Importer'}</h3>
                <button type="button" className="modal-close" onClick={() => setBuyerModalOpen(false)}><X size={18} /></button>
              </div>
              <form onSubmit={handleSaveBuyer} className="modal-body form-grid">
                <div className="form-field"><label>Company Name *</label><input required value={buyerForm.company_name} onChange={(e) => setBuyerForm({ ...buyerForm, company_name: e.target.value })} /></div>
                <div className="form-field"><label>Buyer Contact Person *</label><input required value={buyerForm.contact_person} onChange={(e) => setBuyerForm({ ...buyerForm, contact_person: e.target.value })} /></div>
                <div className="form-field"><label>Country *</label><input required value={buyerForm.country} onChange={(e) => setBuyerForm({ ...buyerForm, country: e.target.value })} /></div>
                <div className="form-field"><label>City</label><input value={buyerForm.city} onChange={(e) => setBuyerForm({ ...buyerForm, city: e.target.value })} /></div>
                <div className="form-field"><label>Port of Discharge *</label><input required value={buyerForm.port_of_discharge} onChange={(e) => setBuyerForm({ ...buyerForm, port_of_discharge: e.target.value })} /></div>
                <div className="form-field"><label>Tax / EIN / EORI / VAT ID</label><input value={buyerForm.tax_reg_no} onChange={(e) => setBuyerForm({ ...buyerForm, tax_reg_no: e.target.value })} /></div>
                <div className="form-field"><label>Currency</label><select value={buyerForm.preferred_currency} onChange={(e) => setBuyerForm({ ...buyerForm, preferred_currency: e.target.value })}>{fxRates.map((f) => <option key={f.currency_code} value={f.currency_code}>{f.currency_code}</option>)}</select></div>
                <div className="form-field"><label>Preferred Incoterm</label><select value={buyerForm.preferred_incoterm} onChange={(e) => setBuyerForm({ ...buyerForm, preferred_incoterm: e.target.value })}>{['EXW', 'FOB', 'CFR', 'CIF', 'CIP', 'DDP'].map((i) => <option key={i} value={i}>{i}</option>)}</select></div>
                <div className="form-field"><label>Payment Terms</label><input value={buyerForm.payment_terms} onChange={(e) => setBuyerForm({ ...buyerForm, payment_terms: e.target.value })} /></div>
                <div className="form-field"><label>WhatsApp / Phone *</label><input required value={buyerForm.phone_whatsapp} onChange={(e) => setBuyerForm({ ...buyerForm, phone_whatsapp: e.target.value })} /></div>
                <div className="form-field-full" style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                  <button type="button" className="btn btn-outline" onClick={() => setBuyerModalOpen(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">{buyerForm.id ? 'Update Buyer' : 'Save Overseas Buyer'}</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ===================== EXPORT DOCUMENT PREVIEW MODAL ===================== */}
        {previewJob && (
          <div className="modal-backdrop no-print" onClick={() => setPreviewJob(null)}>
            <div className="modal-card" style={{ maxWidth: '880px' }} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
              <div className="modal-head">
                <h3>Export Commercial Document Preview • {previewJob.shipment.invoice_no}</h3>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setPreviewJob({ ...previewJob, docType: 'invoice' })}>Invoice</button>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setPreviewJob({ ...previewJob, docType: 'packing' })}>Packing List</button>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setPreviewJob({ ...previewJob, docType: 'coo' })}>Origin Cert</button>
                  <button type="button" className="btn btn-gold btn-sm" onClick={() => firePrintDoc(previewJob.docType, previewJob.shipment)}>
                    <Printer size={14} /> Print Official A4
                  </button>
                  <button type="button" className="modal-close" onClick={() => setPreviewJob(null)}><X size={18} /></button>
                </div>
              </div>
              <div className="modal-body" style={{ maxHeight: '80vh', overflowY: 'auto' }}>
                {previewJob.docType === 'invoice' && <ExportCommercialInvoicePrint shipment={previewJob.shipment} buyer={previewJob.buyer} compliance={compliance} />}
                {previewJob.docType === 'packing' && <ExportPackingListPrint shipment={previewJob.shipment} buyer={previewJob.buyer} cartons={cartons.filter((c) => c.shipment_id === previewJob.shipment.id)} compliance={compliance} />}
                {previewJob.docType === 'coo' && <ExportOriginCertificatePrint shipment={previewJob.shipment} buyer={previewJob.buyer} compliance={compliance} />}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
