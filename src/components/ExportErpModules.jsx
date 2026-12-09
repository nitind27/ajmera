'use client';

import { useState } from 'react';
import {
  Calculator,
  BookOpen,
  PackageCheck,
  Landmark,
  BadgeIndianRupee,
  FileSpreadsheet,
  Download,
  CheckCircle2,
  ShieldCheck,
  Plus,
} from 'lucide-react';
import { INCOTERMS_GUIDE, HSN_TEXTILE_GUIDE } from '@/lib/exportConstants';
import { formatMoney } from '@/lib/siteData';

const EXPORT_DESTINATIONS = [
  { country: 'UAE (Dubai CEPA)', dutyPct: 5, freightAir: 34000, freightSea: 16000 },
  { country: 'UK (DCTS Preferential)', dutyPct: 0, freightAir: 52000, freightSea: 24000 },
  { country: 'USA (New York / NJ)', dutyPct: 10.5, freightAir: 58000, freightSea: 29000 },
  { country: 'Mauritius (CECPA 0%)', dutyPct: 0, freightAir: 42000, freightSea: 21000 },
  { country: 'Malaysia (AIFTA)', dutyPct: 5, freightAir: 38000, freightSea: 19000 },
  { country: 'South Africa (Cape Town)', dutyPct: 22, freightAir: 55000, freightSea: 26000 },
];

const TEXTILE_HSN_PRESETS = [
  { hsn: '5007', label: '5007 — Woven Silk Sarees (RoDTEP+DBK 4.8%)', bonusPct: 4.8 },
  { hsn: '5407', label: '5407 — Viscose / Synthetic Sarees (4.5%)', bonusPct: 4.5 },
  { hsn: '5208', label: '5208 — Cotton Unstitched Suits (4.2%)', bonusPct: 4.2 },
  { hsn: '6204', label: '6204 — Women Kurtis & Lehengas (5.1%)', bonusPct: 5.1 },
  { hsn: '6209', label: '6209 — Little Wings Kids Apparel (4.9%)', bonusPct: 4.9 },
];

export function ExportCalcAndPlaybook({ fxRates, skus }) {
  const [exMillInr, setExMillInr] = useState(skus?.[0]?.selling_price_inr || 1250);
  const [qty, setQty] = useState(120);
  const [marginPct, setMarginPct] = useState(28);
  const [curCode, setCurCode] = useState('USD');
  const [destCountry, setDestCountry] = useState('UAE (Dubai CEPA)');
  const [selectedHsn, setSelectedHsn] = useState('5407');
  const [destDutyPct, setDestDutyPct] = useState(5);
  const [mode, setMode] = useState('Air');
  const [chaDomesticInr, setChaDomesticInr] = useState(12500);
  const [freightInr, setFreightInr] = useState(34000);
  const [insurancePct, setInsurancePct] = useState(1.1);
  const [rodtepDbkPct, setRodtepDbkPct] = useState(4.5);

  const fxObj = fxRates.find((f) => f.currency_code === curCode) || { rbi_rate: 85.4, bank_buy_rate: 84.95, symbol: '$' };
  const fxRate = Number(fxObj.bank_buy_rate || 85);

  const rawCostInr = Number(exMillInr) * Number(qty);
  const exportPackInr = Number(qty) * 38; // Silica, barcode poly, 5-ply export cartons
  const markupAmtInr = rawCostInr * (Number(marginPct) / 100);
  const exwInr = rawCostInr + exportPackInr + markupAmtInr;
  const fobInr = exwInr + Number(chaDomesticInr);
  const insInr = fobInr * (Number(insurancePct) / 100);
  const cifInr = fobInr + Number(freightInr) + insInr;
  const ddpDutyEstInr = cifInr * (Number(destDutyPct || 0) / 100);
  const ddpInr = cifInr + ddpDutyEstInr;

  const incentiveBonusInr = fobInr * (Number(rodtepDbkPct) / 100);
  const netProfitInr = markupAmtInr + incentiveBonusInr;

  const toFx = (inr) => (inr / fxRate).toFixed(2);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div className="adm-panel">
        <div className="adm-panel-head">
          <div>
            <h3><Calculator size={16} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> Export Price, Freight, Incoterm &amp; RoDTEP Margin Simulator</h3>
            <p style={{ fontSize: '12.5px', color: '#64748b', marginTop: '2px' }}>
              Naye exporters ke liye asaan calculator: Surat Wholesale Rate daalein aur turant EXW, FOB, CIF, DDP rate + Govt Incentive profit dekhein.
            </p>
          </div>
          <select
            value={skus?.[0]?.sku || ''}
            onChange={(e) => {
              const found = skus.find((s) => s.sku === e.target.value);
              if (found) setExMillInr(found.selling_price_inr);
            }}
            style={{ padding: '7px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12.5px', maxWidth: '280px' }}
          >
            <option value="">-- Pick Surat SKU Wholesale Rate --</option>
            {skus.map((s) => (
              <option key={s.sku} value={s.sku}>{s.title} (₹{s.selling_price_inr})</option>
            ))}
          </select>
        </div>

        <div className="form-grid" style={{ marginBottom: '16px' }}>
          <div className="form-field"><label>Surat Mill Rate (₹ / Pc)</label><input type="number" value={exMillInr} onChange={(e) => setExMillInr(e.target.value)} /></div>
          <div className="form-field"><label>Order Quantity (Pcs)</label><input type="number" value={qty} onChange={(e) => setQty(e.target.value)} /></div>
          <div className="form-field"><label>Export Profit Margin (%)</label><input type="number" value={marginPct} onChange={(e) => setMarginPct(e.target.value)} /></div>
          <div className="form-field">
            <label>Buyer Currency (Bank TT Rate)</label>
            <select value={curCode} onChange={(e) => setCurCode(e.target.value)}>
              {fxRates.map((f) => <option key={f.currency_code} value={f.currency_code}>{f.currency_code} (₹{f.bank_buy_rate})</option>)}
            </select>
          </div>
          <div className="form-field">
            <label>Destination Country (FTA Tariff)</label>
            <select
              value={destCountry}
              onChange={(e) => {
                const found = EXPORT_DESTINATIONS.find((d) => d.country === e.target.value);
                setDestCountry(e.target.value);
                if (found) {
                  setDestDutyPct(found.dutyPct);
                  setFreightInr(mode === 'Air' ? found.freightAir : found.freightSea);
                }
              }}
            >
              {EXPORT_DESTINATIONS.map((d) => (
                <option key={d.country} value={d.country}>{d.country} ({d.dutyPct}% Duty)</option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label>Textile HSN Code (Auto RoDTEP+DBK)</label>
            <select
              value={selectedHsn}
              onChange={(e) => {
                const found = TEXTILE_HSN_PRESETS.find((h) => h.hsn === e.target.value);
                setSelectedHsn(e.target.value);
                if (found) setRodtepDbkPct(found.bonusPct);
              }}
            >
              {TEXTILE_HSN_PRESETS.map((h) => (
                <option key={h.hsn} value={h.hsn}>{h.label}</option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label>Transport Mode</label>
            <select
              value={mode}
              onChange={(e) => {
                const nextMode = e.target.value;
                setMode(nextMode);
                const found = EXPORT_DESTINATIONS.find((d) => d.country === destCountry);
                setFreightInr(found ? (nextMode === 'Air' ? found.freightAir : found.freightSea) : (nextMode === 'Air' ? 48000 : 22000));
              }}
            >
              <option value="Air">Air Cargo (4–7 Days)</option>
              <option value="Sea LCL">Sea LCL / Container (18–32 Days)</option>
            </select>
          </div>
          <div className="form-field"><label>CHA &amp; Surat-Mumbai Transport (₹)</label><input type="number" value={chaDomesticInr} onChange={(e) => setChaDomesticInr(e.target.value)} /></div>
          <div className="form-field"><label>Int&apos;l Air/Sea Freight (₹)</label><input type="number" value={freightInr} onChange={(e) => setFreightInr(e.target.value)} /></div>
          <div className="form-field"><label>Dest. Duty ({destDutyPct}%) / RoDTEP+DBK (%)</label><input type="number" step="0.1" value={rodtepDbkPct} onChange={(e) => setRodtepDbkPct(e.target.value)} /></div>
        </div>

        <div className="adm-kpi-grid">
          <div className="adm-kpi"><div className="adm-kpi-label">EXW Surat Quote</div><div className="adm-kpi-val">{curCode} {toFx(exwInr)}</div><div className="adm-kpi-sub">{curCode} {(Number(toFx(exwInr)) / Math.max(1, qty)).toFixed(2)} / pc • HSN {selectedHsn}</div></div>
          <div className="adm-kpi"><div className="adm-kpi-label">FOB India Port Quote</div><div className="adm-kpi-val">{curCode} {toFx(fobInr)}</div><div className="adm-kpi-sub">{curCode} {(Number(toFx(fobInr)) / Math.max(1, qty)).toFixed(2)} / pc • Incl. CHA</div></div>
          <div className="adm-kpi"><div className="adm-kpi-label">CIF Destination Quote</div><div className="adm-kpi-val" style={{ color: '#059669' }}>{curCode} {toFx(cifInr)}</div><div className="adm-kpi-sub">{curCode} {(Number(toFx(cifInr)) / Math.max(1, qty)).toFixed(2)} / pc • +Freight &amp; Ins</div></div>
          <div className="adm-kpi"><div className="adm-kpi-label">DDP Landed ({destCountry.split(' ')[0]})</div><div className="adm-kpi-val" style={{ color: '#b45309' }}>{curCode} {toFx(ddpInr)}</div><div className="adm-kpi-sub">Incl. {destDutyPct}% Tariff Duty</div></div>
          <div className="adm-kpi"><div className="adm-kpi-label">Net Export Profit + Govt Bonus</div><div className="adm-kpi-val" style={{ color: '#13294b' }}>{formatMoney(netProfitInr, 'INR')}</div><div className="adm-kpi-sub">Incl. {formatMoney(incentiveBonusInr, 'INR')} RoDTEP+DBK</div></div>
        </div>
      </div>

      <div className="adm-panel">
        <div className="adm-panel-head">
          <div>
            <h3><BookOpen size={16} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> Surat Textile Export Playbook (Complete Guide: Zero to Dispatch)</h3>
            <p style={{ fontSize: '12.5px', color: '#64748b', marginTop: '2px' }}>Export process samajhne ke liye 7 simple steps, Incoterms rules aur Textile HSN codes.</p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px', marginBottom: '18px' }}>
          {[
            ['1. Buyer Inquiry & Proforma', 'Foreign buyer ko USD/AED/GBP me Proforma Invoice + Incoterm (FOB/CIF/DDP) bhejein aur 30%–100% TT Advance lein.'],
            ['2. 0% GST Export LUT', 'DGFT IEC + GST LUT ARN hone se aapko bill par 5% ya 12% GST charge nahi karna padta — Zero-Rated Export banta hai.'],
            ['3. Silica QC & Packing List', 'Moisture-proof poly, barcode SSCC label aur 5-ply carton banakar L×W×H (CBM) Packing List taiyar karein.'],
            ['4. CHA & ICEGATE Shipping Bill', 'Customs Broker (CHA) AD Code register port par Shipping Bill file karta hai aur Customs officer LEO (Let Export Order) deta hai.'],
            ['5. Air AWB / Sea Bill of Lading', 'Maal flight ya ship par load hone ke baad DHL/FedEx AWB ya Maersk Bill of Lading milta hai — buyer ko scan bhejkar balance lein.'],
            ['6. Bank FIRC & DGFT e-BRC', 'RBI FEMA rule ke hisab se 9 mahine me forex India bank me aana chahiye; bank FIRC & e-BRC issue karta hai.'],
            ['7. Claim RoDTEP + Drawback', 'Ship sail hone par Customs automatically aapke ICEGATE/Bank me ~4.5% extra Govt Export Incentive (RoDTEP + DBK) credit karta hai!'],
          ].map(([t, d]) => (
            <div key={t} style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px', background: '#f8fafc' }}>
              <div style={{ fontWeight: 800, color: '#13294b', fontSize: '13px', marginBottom: '4px' }}>{t}</div>
              <div style={{ fontSize: '12px', color: '#475569', lineHeight: 1.45 }}>{d}</div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '14px' }}>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead><tr><th>Incoterm</th><th>Meaning &amp; Hindi Guide</th><th>Responsibility</th></tr></thead>
              <tbody>
                {INCOTERMS_GUIDE.map((i) => (
                  <tr key={i.code}>
                    <td><strong>{i.code}</strong></td>
                    <td style={{ fontSize: '12px' }}><strong>{i.title}</strong><div>{i.hindi}</div></td>
                    <td style={{ fontSize: '11.5px', color: '#059669', fontWeight: 700 }}>{i.sellerRisk}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead><tr><th>HSN</th><th>Textile Category</th><th>GST LUT</th><th>RoDTEP / DBK</th></tr></thead>
              <tbody>
                {HSN_TEXTILE_GUIDE.map((h) => (
                  <tr key={h.hsn}>
                    <td><strong>{h.hsn}</strong></td>
                    <td style={{ fontSize: '12px' }}>{h.item}</td>
                    <td style={{ fontSize: '11.5px' }}>{h.gstLut}</td>
                    <td><span className="adm-pill adm-pill-green">{h.rodtep} + {h.dbk}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ExportPackingAndCustomsTab({ shipments, cartons, onReload, notify }) {
  const [boxForm, setBoxForm] = useState({
    shipment_id: shipments?.[0]?.id || '',
    carton_no: 'CTN-008',
    box_dimensions_cm: '60x40x40',
    net_wt_kg: 19.5,
    gross_wt_kg: 22.0,
    pieces_count: 30,
    contents_summary: 'Surat Export Silk Sarees (Moisture Sealed)',
  });

  const handleAddCarton = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/export/operations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'add_carton', ...boxForm }),
    });
    const d = await res.json();
    if (!res.ok) return notify(d.error || 'Could not add carton.');
    await onReload();
    notify(`Added Master Carton ${d.carton.carton_no} (${d.carton.cbm} CBM) to Packing List!`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div className="adm-panel">
        <div className="adm-panel-head">
          <div>
            <h3><PackageCheck size={16} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> Add Export Carton &amp; CBM / Volumetric Weight Planner</h3>
            <p style={{ fontSize: '12.5px', color: '#64748b', marginTop: '2px' }}>Dimensions (L×W×H cm) se automatic CBM calculate hota hai. Air freight charge Weight vs Volumetric (L×W×H / 5000) par lagta hai.</p>
          </div>
        </div>

        <form onSubmit={handleAddCarton} className="form-grid">
          <div className="form-field">
            <label>Shipment *</label>
            <select value={boxForm.shipment_id} onChange={(e) => setBoxForm({ ...boxForm, shipment_id: e.target.value })}>
              {shipments.map((s) => <option key={s.id} value={s.id}>{s.shipment_no} — {s.buyer_name}</option>)}
            </select>
          </div>
          <div className="form-field"><label>Carton #</label><input required value={boxForm.carton_no} onChange={(e) => setBoxForm({ ...boxForm, carton_no: e.target.value })} /></div>
          <div className="form-field"><label>Dimensions (L×W×H cm)</label><input required value={boxForm.box_dimensions_cm} onChange={(e) => setBoxForm({ ...boxForm, box_dimensions_cm: e.target.value })} placeholder="60x40x40" /></div>
          <div className="form-field"><label>Net Wt (Kg) / Gross Wt (Kg)</label><div style={{ display: 'flex', gap: '6px' }}><input type="number" step="0.1" value={boxForm.net_wt_kg} onChange={(e) => setBoxForm({ ...boxForm, net_wt_kg: e.target.value })} style={{ width: '50%' }} /><input type="number" step="0.1" value={boxForm.gross_wt_kg} onChange={(e) => setBoxForm({ ...boxForm, gross_wt_kg: e.target.value })} style={{ width: '50%' }} /></div></div>
          <div className="form-field"><label>Pieces Inside</label><input type="number" value={boxForm.pieces_count} onChange={(e) => setBoxForm({ ...boxForm, pieces_count: e.target.value })} /></div>
          <div className="form-field"><label>Box Contents Summary *</label><input required value={boxForm.contents_summary} onChange={(e) => setBoxForm({ ...boxForm, contents_summary: e.target.value })} /></div>
          <div className="form-field" style={{ justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary"><Plus size={14} /> Add Box to Packing List</button>
          </div>
        </form>
      </div>

      <div className="adm-panel">
        <div className="adm-panel-head"><h3>Master Carton Packing Register ({cartons.length} Entries)</h3></div>
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead><tr><th>Shipment</th><th>Carton #</th><th>Dims &amp; CBM</th><th>Net / Gross</th><th>Pcs</th><th>Contents &amp; SSCC</th></tr></thead>
            <tbody>
              {cartons.map((c) => {
                const ship = shipments.find((s) => s.id === c.shipment_id);
                const dims = String(c.box_dimensions_cm || '60x40x40').split('x').map(Number);
                const airVolWt = dims.length === 3 ? ((dims[0] * dims[1] * dims[2]) / 5000).toFixed(1) : '-';
                return (
                  <tr key={c.id}>
                    <td><strong>{ship?.shipment_no || `#${c.shipment_id}`}</strong><div style={{ fontSize: '11px', color: '#64748b' }}>{ship?.destination_country}</div></td>
                    <td><strong>{c.carton_no}</strong></td>
                    <td style={{ fontSize: '12px' }}>{c.box_dimensions_cm} cm • <strong>{Number(c.cbm).toFixed(3)} m³</strong><div style={{ fontSize: '11px', color: '#64748b' }}>Air Vol Wt: {airVolWt} kg</div></td>
                    <td>{c.net_wt_kg} / <strong>{c.gross_wt_kg} kg</strong></td>
                    <td><strong>{c.pieces_count}</strong></td>
                    <td style={{ fontSize: '12px' }}><strong>{c.contents_summary}</strong><div style={{ fontSize: '11px', color: '#059669' }}>{c.barcode_sscc} • Silica QC OK</div></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function ExportForexAndIncentivesTab({ shipments, remittances, fxRates, incentives, onReload, notify, mode = 'forex' }) {
  const [remForm, setRemForm] = useState({
    shipment_id: shipments?.[0]?.id || '',
    remittance_type: '100% TT Advance',
    received_fx: 2500,
    realized_fx_rate: 85.75,
    bank_charges_fx: 25,
    bank_ref_uetr: '',
    firc_ebrc_no: '',
  });
  const [editingFx, setEditingFx] = useState(null);

  const handleRecordRemittance = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/export/operations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'record_remittance', ...remForm }),
    });
    const d = await res.json();
    if (!res.ok) return notify(d.error || 'Could not log remittance.');
    await onReload();
    notify(`Logged Bank FIRC ${d.remittance.firc_ebrc_no} & auto-posted Tally Forex Ledger!`);
  };

  const handleMarkEbrc = async (r) => {
    const ebrc = `EBRC-AABCA9482K-${String(r.id).padStart(5, '0')}`;
    const res = await fetch('/api/export/operations', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'update_ebrc', id: r.id, ebrc_status: 'DGFT e-BRC Realized', firc_ebrc_no: ebrc }),
    });
    if (!res.ok) return notify('e-BRC update failed.');
    await onReload();
    notify(`Closed DGFT e-BRC ${ebrc} & marked shipment Delivered!`);
  };

  const handleCreditIncentive = async (inc) => {
    const res = await fetch('/api/export/operations', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'update_incentive', id: inc.id, claim_status: 'Credited to ICEGATE/Bank' }),
    });
    if (!res.ok) return notify('Incentive update failed.');
    await onReload();
    notify(`Credited RoDTEP + DBK for ${inc.shipment_no} into Tally Export Incentive A/c!`);
  };

  const handleSaveFx = async (fx) => {
    const res = await fetch('/api/export/operations', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'update_fx_rate', ...fx }),
    });
    if (!res.ok) return notify('FX rate update failed.');
    setEditingFx(null);
    await onReload();
    notify(`Updated live RBI / Bank FX rates for ${fx.currency_code}!`);
  };

  if (mode === 'incentives') {
    const totRodtep = incentives.reduce((s, i) => s + Number(i.rodtep_inr || 0), 0);
    const totDbk = incentives.reduce((s, i) => s + Number(i.dbk_inr || 0), 0);
    const totLut = incentives.reduce((s, i) => s + Number(i.igst_lut_saved_inr || 0), 0);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        <div className="adm-kpi-grid">
          <div className="adm-kpi"><div className="adm-kpi-label">Total RoDTEP e-Scrip</div><div className="adm-kpi-val" style={{ color: '#059669' }}>{formatMoney(totRodtep, 'INR')}</div><div className="adm-kpi-sub">DGFT ~2.8% Textile Benefit</div></div>
          <div className="adm-kpi"><div className="adm-kpi-label">Customs Duty Drawback</div><div className="adm-kpi-val" style={{ color: '#b45309' }}>{formatMoney(totDbk, 'INR')}</div><div className="adm-kpi-sub">Direct AD Bank Cash Credit</div></div>
          <div className="adm-kpi"><div className="adm-kpi-label">GST LUT Cashflow Saved</div><div className="adm-kpi-val" style={{ color: '#13294b' }}>{formatMoney(totLut, 'INR')}</div><div className="adm-kpi-sub">Zero-Rated 0% Tax Under Bond</div></div>
        </div>

        <div className="adm-panel">
          <div className="adm-panel-head">
            <div>
              <h3><BadgeIndianRupee size={16} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> RoDTEP, Customs Duty Drawback (DBK) &amp; LUT Register</h3>
              <p style={{ fontSize: '12.5px', color: '#64748b', marginTop: '2px' }}>Har export shipment par Bharat Sarkar se milne wala RoDTEP &amp; DBK benefit track aur Tally post karein.</p>
            </div>
          </div>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead><tr><th>Shipment</th><th>FOB Value (₹)</th><th>RoDTEP</th><th>Duty Drawback</th><th>GST LUT Saved</th><th>ICEGATE Scroll &amp; Status</th></tr></thead>
              <tbody>
                {incentives.map((inc) => (
                  <tr key={inc.id}>
                    <td><strong>{inc.shipment_no}</strong></td>
                    <td>{formatMoney(inc.fob_inr, 'INR')}</td>
                    <td><strong style={{ color: '#059669' }}>{formatMoney(inc.rodtep_inr, 'INR')}</strong><div style={{ fontSize: '11px', color: '#64748b' }}>@{inc.rodtep_rate_pct}%</div></td>
                    <td><strong style={{ color: '#b45309' }}>{formatMoney(inc.dbk_inr, 'INR')}</strong><div style={{ fontSize: '11px', color: '#64748b' }}>@{inc.dbk_rate_pct}%</div></td>
                    <td>{formatMoney(inc.igst_lut_saved_inr, 'INR')}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                        <span className={inc.claim_status === 'Credited to ICEGATE/Bank' ? 'adm-pill adm-pill-green' : 'adm-pill adm-pill-amber'}>{inc.claim_status}</span>
                        <span style={{ fontSize: '11px', color: '#475569' }}>{inc.scroll_no}</span>
                        {inc.claim_status !== 'Credited to ICEGATE/Bank' && (
                          <button type="button" className="btn btn-primary btn-sm" style={{ padding: '4px 9px', fontSize: '11.5px' }} onClick={() => handleCreditIncentive(inc)}>
                            Credit &amp; Post Tally
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div className="adm-panel">
        <div className="adm-panel-head">
          <div>
            <h3><Landmark size={16} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> Log Overseas Bank Remittance (TT / L/C) &amp; FIRC / FEMA e-BRC</h3>
            <p style={{ fontSize: '12.5px', color: '#64748b', marginTop: '2px' }}>Bank me dollar/AED/GBP aane par yahan entry karein — system automatically Forex Gain/Loss calculate karke Tally me post karega.</p>
          </div>
        </div>
        <form onSubmit={handleRecordRemittance} className="form-grid">
          <div className="form-field">
            <label>Export Shipment *</label>
            <select value={remForm.shipment_id} onChange={(e) => setRemForm({ ...remForm, shipment_id: e.target.value })}>
              {shipments.map((s) => <option key={s.id} value={s.id}>{s.shipment_no} ({s.currency_code} {s.total_invoice_fx}) — {s.buyer_name}</option>)}
            </select>
          </div>
          <div className="form-field"><label>Receipt Type</label><select value={remForm.remittance_type} onChange={(e) => setRemForm({ ...remForm, remittance_type: e.target.value })}><option value="100% TT Advance">100% TT Advance</option><option value="Part TT Balance">Part TT Balance</option><option value="L/C Realization">L/C Realization</option><option value="EEFC Transfer">EEFC Transfer</option></select></div>
          <div className="form-field"><label>Received Foreign Amount *</label><input type="number" step="0.01" required value={remForm.received_fx} onChange={(e) => setRemForm({ ...remForm, received_fx: e.target.value })} /></div>
          <div className="form-field"><label>Bank Credit FX Rate (₹) *</label><input type="number" step="0.01" required value={remForm.realized_fx_rate} onChange={(e) => setRemForm({ ...remForm, realized_fx_rate: e.target.value })} /></div>
          <div className="form-field"><label>SWIFT UETR Ref (Optional)</label><input value={remForm.bank_ref_uetr} onChange={(e) => setRemForm({ ...remForm, bank_ref_uetr: e.target.value })} placeholder="Auto-generated if blank" /></div>
          <div className="form-field"><label>FIRC / e-BRC No (Optional)</label><input value={remForm.firc_ebrc_no} onChange={(e) => setRemForm({ ...remForm, firc_ebrc_no: e.target.value })} placeholder="FIRC/2026/..." /></div>
          <div className="form-field" style={{ justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary"><Plus size={14} /> Log Forex Receipt &amp; Tally</button>
          </div>
        </form>
      </div>

      <div className="adm-panel">
        <div className="adm-panel-head"><h3>FEMA Inward Remittances &amp; e-BRC Realization Register ({remittances.length})</h3></div>
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead><tr><th>Shipment &amp; Buyer</th><th>SWIFT / FIRC</th><th>FX Received</th><th>Inv vs Bank Rate</th><th>Forex Gain/Loss</th><th>DGFT e-BRC Status</th></tr></thead>
            <tbody>
              {remittances.map((r) => (
                <tr key={r.id}>
                  <td><strong>{r.shipment_no}</strong><div style={{ fontSize: '11.5px', color: '#64748b' }}>{r.buyer_name} • {r.remittance_type}</div></td>
                  <td style={{ fontSize: '11.5px' }}><strong>{r.firc_ebrc_no}</strong><div style={{ color: '#64748b' }}>{r.bank_ref_uetr}</div></td>
                  <td><strong>{r.currency_code} {Number(r.received_fx).toLocaleString()}</strong><div style={{ fontSize: '11.5px', color: '#059669' }}>{formatMoney(r.realized_inr, 'INR')}</div></td>
                  <td style={{ fontSize: '12px' }}>Inv ₹{r.invoiced_fx_rate} → Bank <strong>₹{r.realized_fx_rate}</strong></td>
                  <td>
                    <strong style={{ color: Number(r.forex_gain_loss_inr) >= 0 ? '#059669' : '#b91c24' }}>
                      {Number(r.forex_gain_loss_inr) >= 0 ? '+' : ''}₹{Number(r.forex_gain_loss_inr).toLocaleString('en-IN')}
                    </strong>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                      <span className={r.ebrc_status === 'DGFT e-BRC Realized' ? 'adm-pill adm-pill-green' : 'adm-pill adm-pill-amber'}>{r.ebrc_status}</span>
                      {r.ebrc_status !== 'DGFT e-BRC Realized' && (
                        <button type="button" className="adm-btn-icon" onClick={() => handleMarkEbrc(r)}><CheckCircle2 size={12} /> Close e-BRC</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="adm-panel">
        <div className="adm-panel-head"><h3>Live Multi-Currency Exchange Rate Board (10 Export Currencies)</h3></div>
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead><tr><th>Currency</th><th>RBI Reference (₹)</th><th>Bank TT Buy (₹)</th><th>Forward Hedge (₹)</th><th>Action</th></tr></thead>
            <tbody>
              {fxRates.map((fx) => {
                const isEdit = editingFx?.currency_code === fx.currency_code;
                return (
                  <tr key={fx.currency_code}>
                    <td><strong>{fx.currency_code}</strong> — {fx.currency_name}</td>
                    <td>{isEdit ? <input type="number" step="0.01" value={editingFx.rbi_rate} onChange={(e) => setEditingFx({ ...editingFx, rbi_rate: e.target.value })} style={{ width: '80px', padding: '3px 6px' }} /> : `₹${fx.rbi_rate}`}</td>
                    <td>{isEdit ? <input type="number" step="0.01" value={editingFx.bank_buy_rate} onChange={(e) => setEditingFx({ ...editingFx, bank_buy_rate: e.target.value })} style={{ width: '80px', padding: '3px 6px' }} /> : `₹${fx.bank_buy_rate}`}</td>
                    <td>{isEdit ? <input type="number" step="0.01" value={editingFx.forward_hedge_rate} onChange={(e) => setEditingFx({ ...editingFx, forward_hedge_rate: e.target.value })} style={{ width: '80px', padding: '3px 6px' }} /> : `₹${fx.forward_hedge_rate}`}</td>
                    <td>
                      {isEdit ? (
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => handleSaveFx(editingFx)}>Save Rate</button>
                      ) : (
                        <button type="button" className="adm-btn-icon" onClick={() => setEditingFx({ ...fx })}>Update FX</button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function ExportTallyAndComplianceTab({ tallyVouchers, compliance, onReload, notify }) {
  const [compForm, setCompForm] = useState(compliance || {});

  const handleSaveCompliance = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/export/operations', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'update_compliance', ...compForm }),
    });
    if (!res.ok) return notify('Compliance update failed.');
    await onReload();
    notify('Saved IEC, AD Code, LUT ARN & Export Bank SWIFT Profile!');
  };

  const exportTallyXml = () => {
    const msgs = tallyVouchers
      .map(
        (v) => `  <TALLYMESSAGE xmlns:UDF="TallyUDF">
    <VOUCHER VCHTYPE="${v.voucher_type.includes('Sales') ? 'Sales' : v.voucher_type.includes('Receipt') ? 'Receipt' : 'Journal'}" ACTION="Create">
      <DATE>${String(v.voucher_date).slice(0, 10).replace(/-/g, '')}</DATE>
      <VOUCHERNUMBER>${v.voucher_no}</VOUCHERNUMBER>
      <NARRATION>${v.narration}</NARRATION>
      <ALLLEDGERENTRIES.LIST>
        <LEDGERNAME>${v.debit_ledger}</LEDGERNAME>
        <ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE>
        <AMOUNT>-${v.amount_inr}</AMOUNT>
      </ALLLEDGERENTRIES.LIST>
      <ALLLEDGERENTRIES.LIST>
        <LEDGERNAME>${v.credit_ledger}</LEDGERNAME>
        <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>
        <AMOUNT>${v.amount_inr}</AMOUNT>
      </ALLLEDGERENTRIES.LIST>
    </VOUCHER>
  </TALLYMESSAGE>`
      )
      .join('\n');

    const xml = `<ENVELOPE>\n <HEADER><TALLYREQUEST>Import Data</TALLYREQUEST></HEADER>\n <BODY><IMPORTDATA><REQUESTDESC><REPORTNAME>Vouchers</REPORTNAME></REQUESTDESC><REQUESTDATA>\n${msgs}\n </REQUESTDATA></IMPORTDATA></BODY>\n</ENVELOPE>`;
    const blob = new Blob([xml], { type: 'application/xml;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `TallyPrime-Ajmera-Global-Exports.xml`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Exported TallyPrime Export Sales, Forex Gain/Loss & RoDTEP XML!');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div className="adm-panel">
        <div className="adm-panel-head">
          <div>
            <h3><FileSpreadsheet size={16} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> TallyPrime Export Sales, Forex Fluctuation &amp; RoDTEP Vouchers ({tallyVouchers.length})</h3>
            <p style={{ fontSize: '12.5px', color: '#64748b', marginTop: '2px' }}>Zero-Rated LUT Export Invoices, Forex Receipts, FX Gain/Loss aur RoDTEP Income double-entry journals.</p>
          </div>
          <button type="button" className="btn btn-gold btn-sm" onClick={exportTallyXml}><Download size={14} /> Export TallyPrime Export XML</button>
        </div>
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead><tr><th>Voucher # &amp; Date</th><th>Type</th><th>Debit Ledger (Dr)</th><th>Credit Ledger (Cr)</th><th>Amount (₹)</th><th>Narration</th></tr></thead>
            <tbody>
              {tallyVouchers.map((v) => (
                <tr key={v.id}>
                  <td><strong>{v.voucher_no}</strong><div style={{ fontSize: '11px', color: '#64748b' }}>{String(v.voucher_date).slice(0, 10)}</div></td>
                  <td><span className="adm-pill adm-pill-purple">{v.voucher_type}</span></td>
                  <td><strong>{v.debit_ledger}</strong></td>
                  <td>{v.credit_ledger}</td>
                  <td><strong>{formatMoney(v.amount_inr, 'INR')}</strong></td>
                  <td style={{ fontSize: '12px', color: '#475569' }}>{v.narration}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="adm-panel">
        <div className="adm-panel-head">
          <div>
            <h3><ShieldCheck size={16} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> Export Licenses, DGFT IEC, AD Code, GST LUT &amp; AD Bank SWIFT Master</h3>
            <p style={{ fontSize: '12.5px', color: '#64748b', marginTop: '2px' }}>Ye details har Commercial Invoice aur Certificate of Origin par automatic print hoti hain.</p>
          </div>
        </div>
        <form onSubmit={handleSaveCompliance} className="form-grid">
          <div className="form-field"><label>DGFT IEC Code *</label><input value={compForm.iec_code || ''} onChange={(e) => setCompForm({ ...compForm, iec_code: e.target.value })} /></div>
          <div className="form-field"><label>Port AD Code *</label><input value={compForm.ad_code || ''} onChange={(e) => setCompForm({ ...compForm, ad_code: e.target.value })} /></div>
          <div className="form-field"><label>GST LUT ARN (0% Tax)</label><input value={compForm.lut_arn || ''} onChange={(e) => setCompForm({ ...compForm, lut_arn: e.target.value })} /></div>
          <div className="form-field"><label>LUT Financial Year</label><input value={compForm.lut_fy || ''} onChange={(e) => setCompForm({ ...compForm, lut_fy: e.target.value })} /></div>
          <div className="form-field"><label>RCMC (Texprocil / AEPC)</label><input value={compForm.rcmc_texprocil || ''} onChange={(e) => setCompForm({ ...compForm, rcmc_texprocil: e.target.value })} /></div>
          <div className="form-field"><label>Exporter GSTIN</label><input value={compForm.gstin || ''} onChange={(e) => setCompForm({ ...compForm, gstin: e.target.value })} /></div>
          <div className="form-field"><label>AD Bank Name</label><input value={compForm.bank_name || ''} onChange={(e) => setCompForm({ ...compForm, bank_name: e.target.value })} /></div>
          <div className="form-field"><label>Bank SWIFT / BIC</label><input value={compForm.bank_swift || ''} onChange={(e) => setCompForm({ ...compForm, bank_swift: e.target.value })} /></div>
          <div className="form-field"><label>EEFC / Current A/C No</label><input value={compForm.bank_account || ''} onChange={(e) => setCompForm({ ...compForm, bank_account: e.target.value })} /></div>
          <div className="form-field"><label>Default Loading Port</label><input value={compForm.default_port_loading || ''} onChange={(e) => setCompForm({ ...compForm, default_port_loading: e.target.value })} /></div>
          <div className="form-field-full" style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary">Save Compliance Credentials</button>
          </div>
        </form>
      </div>
    </div>
  );
}
