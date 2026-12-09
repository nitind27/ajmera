'use client';

import { numberToIndianWords } from '@/lib/numberToWords';

export function ExportCommercialInvoicePrint({ shipment, buyer, compliance }) {
  if (!shipment) return null;
  const items = Array.isArray(shipment.line_items) ? shipment.line_items : [];
  const totalQty = items.reduce((s, i) => s + Number(i.qty || 0), 0);

  return (
    <div className="a4-inv-box">
      <div className="a4-inv-banner">
        <span>EXPORT COMMERCIAL &amp; CUSTOMS INVOICE • {shipment.incoterm} ({shipment.currency_code})</span>
        <span>INV NO: {shipment.invoice_no}</span>
      </div>

      <div className="a4-inv-headgrid">
        <div className="a4-inv-cell" style={{ borderRight: '1px solid #0f172a' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748b' }}>EXPORTER / MANUFACTURER</div>
          <div style={{ fontSize: '17px', fontWeight: 900, color: '#13294b', marginTop: '2px' }}>
            {compliance?.company_name || 'AJMERA FASHION LIMITED (EXPORT DIVISION)'}
          </div>
          <div style={{ fontSize: '11.5px', lineHeight: 1.45, marginTop: '4px' }}>
            D-5491, Lift No. 15-17, Raghukul Textile Market, Ring Road, Surat - 395002, Gujarat, INDIA<br />
            <strong>IEC:</strong> {compliance?.iec_code || 'AABCA9482K'} • <strong>AD Code:</strong> {compliance?.ad_code || '6390018-INNSA'}<br />
            <strong>GSTIN:</strong> {compliance?.gstin || '24AABCA9482K1Z8'} • <strong>RCMC:</strong> {compliance?.rcmc_texprocil || 'TEXPROCIL/SRT/2026'}
          </div>
        </div>
        <div className="a4-inv-cell">
          <div className="a4-meta-pairs">
            <div><span>Invoice &amp; Date:</span><strong>{shipment.invoice_no} / {String(shipment.shipment_date).slice(0, 10)}</strong></div>
            <div><span>Shipment ID:</span><strong>{shipment.shipment_no}</strong></div>
            <div><span>LUT ARN (0% GST):</span><strong>{compliance?.lut_arn || 'Zero-Rated Export LUT'}</strong></div>
            <div><span>Shipping Bill / LEO:</span><strong>{shipment.shipping_bill_no || 'Pending ICEGATE'} ({shipment.leo_status})</strong></div>
            <div><span>AWB / Master BL:</span><strong>{shipment.awb_bl_no || 'Pending Carrier Issue'}</strong></div>
          </div>
        </div>
      </div>

      <div className="a4-inv-headgrid" style={{ borderTop: 'none' }}>
        <div className="a4-inv-cell" style={{ borderRight: '1px solid #0f172a' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748b' }}>CONSIGNEE / IMPORTER</div>
          <div style={{ fontSize: '14px', fontWeight: 800, color: '#0f172a', marginTop: '2px' }}>{shipment.buyer_name}</div>
          <div style={{ fontSize: '11.5px', lineHeight: 1.45, marginTop: '3px' }}>
            Attn: {buyer?.contact_person || '-'} • {buyer?.city || ''}, {shipment.destination_country}<br />
            Importer Tax / EORI / EIN: <strong>{buyer?.tax_reg_no || 'Verified Overseas Buyer'}</strong><br />
            Ph: {buyer?.phone_whatsapp || '-'} • Terms: <strong>{buyer?.payment_terms || '100% TT'}</strong>
          </div>
        </div>
        <div className="a4-inv-cell">
          <div className="a4-meta-pairs">
            <div><span>Country of Origin:</span><strong>INDIA (Surat Textile Hub)</strong></div>
            <div><span>Port of Loading:</span><strong>{shipment.port_of_loading}</strong></div>
            <div><span>Port of Discharge:</span><strong>{shipment.port_of_discharge}</strong></div>
            <div><span>Mode &amp; Incoterm:</span><strong>{shipment.shipment_mode} • {shipment.incoterm}</strong></div>
            <div><span>Packages &amp; Gross Wt:</span><strong>{shipment.cartons_count} Cartons • {shipment.gross_weight_kg} kg ({shipment.total_cbm} CBM)</strong></div>
          </div>
        </div>
      </div>

      <table className="a4-items-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Marks / Ctns</th>
            <th style={{ textAlign: 'left' }}>Description of Goods &amp; Fabric Composition</th>
            <th>HSN Code</th>
            <th>Qty (Pcs)</th>
            <th style={{ textAlign: 'right' }}>Rate ({shipment.currency_code})</th>
            <th style={{ textAlign: 'right' }}>Amount ({shipment.currency_code})</th>
          </tr>
        </thead>
        <tbody>
          {items.map((it, idx) => (
            <tr key={`${it.sku}-${idx}`}>
              <td style={{ textAlign: 'center' }}>{idx + 1}</td>
              <td style={{ textAlign: 'center' }}>Ctns {it.cartons || '1'}</td>
              <td>
                <strong>{it.title}</strong> ({it.sku})
                <div style={{ fontSize: '10.5px', color: '#475569' }}>Fabric: {it.fabric} • Origin: India</div>
              </td>
              <td style={{ textAlign: 'center', fontWeight: 700 }}>{it.hsn || '5407'}</td>
              <td style={{ textAlign: 'center', fontWeight: 700 }}>{it.qty}</td>
              <td style={{ textAlign: 'right' }}>{Number(it.rate_fx).toFixed(2)}</td>
              <td style={{ textAlign: 'right', fontWeight: 700 }}>{Number(it.amount_fx).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="a4-inv-headgrid" style={{ borderTop: 'none' }}>
        <div className="a4-inv-cell" style={{ borderRight: '1px solid #0f172a' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748b' }}>EXPORT BANK REMITTANCE (AD BANK SWIFT)</div>
          <div style={{ fontSize: '11.5px', lineHeight: 1.5, marginTop: '4px' }}>
            <strong>Bank:</strong> {compliance?.bank_name}<br />
            <strong>A/C No:</strong> {compliance?.bank_account} • <strong>IFSC:</strong> {compliance?.bank_ifsc}<br />
            <strong>SWIFT / BIC:</strong> {compliance?.bank_swift} • <strong>Locked FX:</strong> 1 {shipment.currency_code} = ₹{shipment.fx_rate_locked}
          </div>
          <div style={{ marginTop: '8px', padding: '6px 8px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '10.5px', fontWeight: 700 }}>
            DECLARATION: {shipment.tax_regime}. SUPPLY MEANT FOR EXPORT UNDER LETTER OF UNDERTAKING WITHOUT PAYMENT OF IGST.
          </div>
        </div>
        <div className="a4-inv-cell">
          <div className="a4-meta-pairs">
            <div><span>Total Quantity:</span><strong>{totalQty} Pcs ({shipment.cartons_count} Cartons)</strong></div>
            <div><span>FOB Value ({shipment.currency_code}):</span><strong>{shipment.currency_code} {Number(shipment.fob_value_fx).toLocaleString('en-US', { minimumFractionDigits: 2 })}</strong></div>
            <div><span>International Freight:</span><strong>{shipment.currency_code} {Number(shipment.freight_fx).toLocaleString('en-US', { minimumFractionDigits: 2 })}</strong></div>
            <div><span>Marine Cargo Insurance:</span><strong>{shipment.currency_code} {Number(shipment.insurance_fx).toLocaleString('en-US', { minimumFractionDigits: 2 })}</strong></div>
            <div style={{ borderTop: '1px solid #0f172a', paddingTop: '6px', marginTop: '4px', fontSize: '14px' }}>
              <span>TOTAL {shipment.incoterm} VALUE:</span>
              <strong style={{ color: '#059669' }}>{shipment.currency_code} {Number(shipment.total_invoice_fx).toLocaleString('en-US', { minimumFractionDigits: 2 })}</strong>
            </div>
            <div><span>INR Equivalent (Customs):</span><strong>₹{Number(shipment.total_invoice_inr).toLocaleString('en-IN')}</strong></div>
          </div>
        </div>
      </div>

      <div style={{ padding: '8px 12px', borderTop: '1px solid #0f172a', fontSize: '11px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <strong>INR Valuation in Words:</strong> {numberToIndianWords(shipment.total_invoice_inr)}
          <div style={{ color: '#64748b', marginTop: '2px' }}>We declare that this invoice shows the actual price of goods described and all particulars are true and correct.</div>
        </div>
        <div style={{ textAlign: 'right', minWidth: '180px' }}>
          <div style={{ fontWeight: 800, color: '#13294b' }}>For AJMERA FASHION LIMITED</div>
          <div style={{ marginTop: '24px', borderTop: '1px solid #64748b', paddingTop: '3px', fontSize: '10.5px' }}>Authorized Export Signatory</div>
        </div>
      </div>
    </div>
  );
}

export function ExportPackingListPrint({ shipment, buyer, cartons, compliance }) {
  if (!shipment) return null;
  const boxList = Array.isArray(cartons) ? cartons : [];

  return (
    <div className="a4-inv-box">
      <div className="a4-inv-banner">
        <span>INTERNATIONAL EXPORT PACKING LIST &amp; WEIGHT MANIFEST</span>
        <span>REF: {shipment.invoice_no}</span>
      </div>

      <div className="a4-inv-headgrid">
        <div className="a4-inv-cell" style={{ borderRight: '1px solid #0f172a' }}>
          <div style={{ fontSize: '15px', fontWeight: 900, color: '#13294b' }}>{compliance?.company_name || 'AJMERA FASHION LIMITED'}</div>
          <div style={{ fontSize: '11.5px', marginTop: '3px' }}>
            IEC: {compliance?.iec_code || 'AABCA9482K'} • Port: {shipment.port_of_loading}<br />
            Carrier / AWB / Container: <strong>{shipment.carrier_name} • {shipment.awb_bl_no || 'TBD'}</strong>
          </div>
        </div>
        <div className="a4-inv-cell">
          <div style={{ fontSize: '13px', fontWeight: 800 }}>Consignee: {shipment.buyer_name}</div>
          <div style={{ fontSize: '11.5px', marginTop: '3px' }}>
            Destination: {shipment.port_of_discharge} ({shipment.destination_country})<br />
            Total Boxes: <strong>{shipment.cartons_count} Cartons</strong> • Net: <strong>{shipment.net_weight_kg} kg</strong> • Gross: <strong>{shipment.gross_weight_kg} kg</strong> • Volume: <strong>{shipment.total_cbm} CBM</strong>
          </div>
        </div>
      </div>

      <table className="a4-items-table">
        <thead>
          <tr>
            <th>Carton #</th>
            <th>Dims (L×W×H cm)</th>
            <th>CBM (m³)</th>
            <th>Net Wt (Kg)</th>
            <th>Gross Wt (Kg)</th>
            <th>Pieces</th>
            <th style={{ textAlign: 'left' }}>Packed Contents &amp; SSCC Barcode</th>
          </tr>
        </thead>
        <tbody>
          {boxList.map((c) => (
            <tr key={c.id}>
              <td style={{ textAlign: 'center', fontWeight: 800 }}>{c.carton_no}</td>
              <td style={{ textAlign: 'center' }}>{c.box_dimensions_cm}</td>
              <td style={{ textAlign: 'center' }}>{Number(c.cbm).toFixed(3)}</td>
              <td style={{ textAlign: 'center' }}>{Number(c.net_wt_kg).toFixed(2)}</td>
              <td style={{ textAlign: 'center', fontWeight: 700 }}>{Number(c.gross_wt_kg).toFixed(2)}</td>
              <td style={{ textAlign: 'center', fontWeight: 700 }}>{c.pieces_count}</td>
              <td>
                <strong>{c.contents_summary}</strong>
                <div style={{ fontSize: '10.5px', color: '#475569' }}>SSCC: {c.barcode_sscc} • {c.moisture_qc_ok ? 'Moisture Silica QC Passed' : 'Standard Pack'}</div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ padding: '12px', fontSize: '11px', display: 'flex', justifyContent: 'space-between' }}>
        <div>
          <strong>Packing Note:</strong> 5-Ply Virgin Kraft Corrugated Export Boxes with Waterproof Poly Liners &amp; Corner Strapping.<br />
          Consignee Ph: {buyer?.phone_whatsapp || '-'}
        </div>
        <div style={{ textAlign: 'right' }}>
          <strong>Ajmera Export Logistics QC</strong><br />
          Verified &amp; Sealed in Surat, India
        </div>
      </div>
    </div>
  );
}

export function ExportOriginCertificatePrint({ shipment, buyer, compliance }) {
  if (!shipment) return null;
  const items = Array.isArray(shipment.line_items) ? shipment.line_items : [];
  const uniqueHsn = [...new Set(items.map((i) => i.hsn || '5407'))].join(', ');

  return (
    <div className="a4-inv-box">
      <div className="a4-inv-banner" style={{ background: '#13294b', color: '#fff' }}>
        <span>NON-PREFERENTIAL CERTIFICATE OF ORIGIN (TEXTILE EXPORTS)</span>
        <span>CERT REF: COO-{shipment.shipment_no}</span>
      </div>
      <div style={{ padding: '18px', fontSize: '12.5px', lineHeight: 1.65 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px', paddingBottom: '12px', borderBottom: '1px solid #cbd5e1' }}>
          <div>
            <strong>1. Exporter (Name &amp; Address):</strong><br />
            {compliance?.company_name}<br />
            Raghukul Textile Market, Ring Road, Surat - 395002, Gujarat, INDIA<br />
            IEC: {compliance?.iec_code} • RCMC: {compliance?.rcmc_texprocil}
          </div>
          <div>
            <strong>2. Consignee / Importer:</strong><br />
            {shipment.buyer_name}<br />
            {buyer?.city}, {shipment.destination_country}<br />
            Importer ID: {buyer?.tax_reg_no || '-'}
          </div>
        </div>

        <p><strong>3. Transport Details:</strong> Loaded from <strong>{shipment.port_of_loading}</strong> to <strong>{shipment.port_of_discharge}</strong> via <strong>{shipment.carrier_name}</strong> ({shipment.awb_bl_no || 'Pending AWB/BL'}).</p>
        <p style={{ marginTop: '8px' }}><strong>4. Invoice &amp; Goods Summary:</strong> Commercial Invoice <strong>{shipment.invoice_no}</strong> dated {String(shipment.shipment_date).slice(0, 10)} covering <strong>{shipment.cartons_count} Master Cartons</strong> (Gross Weight: <strong>{shipment.gross_weight_kg} kg</strong>) under HS Codes <strong>{uniqueHsn}</strong>.</p>

        <div style={{ margin: '18px 0', padding: '14px', background: '#f8fafc', border: '1px solid #0f172a', borderRadius: '6px' }}>
          <strong>5. DECLARATION BY EXPORTER &amp; ORIGIN CERTIFICATION:</strong><br />
          We hereby declare that all Indian Ethnic Apparel, Sarees, Kurtis &amp; Bridal Lehengas covered under Invoice {shipment.invoice_no} were <strong>100% Wholly Produced / Manufactured in Surat, Gujarat, INDIA</strong> in compliance with DGFT &amp; Indian Customs Origin norms, and are destined for <strong>{shipment.destination_country}</strong>.
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '36px' }}>
          <div>Place: Surat, India<br />Date: {new Date().toISOString().slice(0, 10)}</div>
          <div style={{ textAlign: 'right' }}>
            <strong>For {compliance?.company_name}</strong>
            <div style={{ marginTop: '28px', borderTop: '1px solid #0f172a', paddingTop: '4px' }}>Authorized Signatory &amp; Company Stamp</div>
          </div>
        </div>
      </div>
    </div>
  );
}
