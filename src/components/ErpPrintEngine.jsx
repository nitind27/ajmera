'use client';

import { numberToIndianWords } from '@/lib/numberToWords';
import { formatMoney } from '@/lib/siteData';

function computeHsnBuckets(items = [], isInterstate = false) {
  const map = {};
  for (const it of items) {
    const hsn = it.hsn_code || '5407';
    if (!map[hsn]) {
      map[hsn] = { hsn, gstPct: Number(it.gst_pct) || 5, taxable: 0, cgst: 0, sgst: 0, igst: 0, totalTax: 0 };
    }
    const tax = Number(it.tax_inr) || 0;
    map[hsn].taxable += Number(it.taxable_inr) || 0;
    map[hsn].totalTax += tax;
    if (isInterstate) {
      map[hsn].igst += tax;
    } else {
      const half = Math.round(tax / 2);
      map[hsn].cgst += half;
      map[hsn].sgst += tax - half;
    }
  }
  return Object.values(map);
}

export function ErpA4TaxInvoice({ invoice, branch }) {
  if (!invoice) return null;
  const hsnRows = computeHsnBuckets(invoice.items || [], Boolean(invoice.is_interstate));
  const createdStr = invoice.created_at
    ? new Date(invoice.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
    : new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

  return (
    <div className="a4-inv-box">
      {/* Top Legal Strip */}
      <div className="a4-inv-banner">
        <span>TAX / TRADE DOCUMENT • {String(invoice.doc_type || 'TAX INVOICE').toUpperCase()}</span>
        <span>ORIGINAL FOR RECIPIENT / DUPLICATE FOR TRANSPORTER</span>
      </div>

      {/* Seller & Invoice Metadata Split */}
      <div className="a4-inv-headgrid">
        <div className="a4-inv-cell" style={{ borderRight: '1px solid #0f172a' }}>
          <div style={{ fontSize: '18px', fontWeight: 900, color: '#13294b' }}>
            {branch?.branch_name || 'AJMERA FASHION LIMITED'}
          </div>
          <div style={{ fontSize: '11.5px', lineHeight: 1.45, marginTop: '3px' }}>
            {branch?.address || 'Surana 101, Sahara Darwaja, Ring Road, Surat - 395002'}<br />
            City / State: <strong>{branch?.city || 'Surat'}, {branch?.state || 'Gujarat'}</strong><br />
            GSTIN / UIN: <strong>{branch?.gstin || '24AABCA9876M1Z2'}</strong> • Phone: <strong>{branch?.phone || '+91-884-942-9440'}</strong>
          </div>
        </div>

        <div className="a4-inv-cell">
          <div className="a4-meta-pairs">
            <div><span>Document No.:</span><strong>{invoice.invoice_number}</strong></div>
            <div><span>Dated:</span><strong>{createdStr}</strong></div>
            <div><span>Tax Basis:</span><strong>{invoice.tax_mode || 'Exclusive'} GST</strong></div>
            <div><span>Salesperson / Agent:</span><strong>{invoice.sales_agent || 'Direct Counter'}</strong></div>
            <div><span>E-Way Bill No.:</span><strong>{invoice.eway_bill_no || 'N/A'}</strong></div>
            <div><span>Transport / LR No.:</span><strong>{invoice.transport_name ? `${invoice.transport_name} (${invoice.lr_number || '-'})` : 'Counter Hand / Self'}</strong></div>
          </div>
        </div>
      </div>

      {/* Buyer / Recipient Box */}
      <div className="a4-inv-headgrid" style={{ borderTop: 'none' }}>
        <div className="a4-inv-cell" style={{ borderRight: '1px solid #0f172a' }}>
          <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#64748b', textTransform: 'uppercase' }}>Buyer (Bill To / Consignee)</div>
          <strong style={{ fontSize: '14px' }}>{invoice.customer_name}</strong>
          <div style={{ fontSize: '11.5px', marginTop: '2px' }}>
            Place of Supply / State: <strong>{invoice.customer_state || branch?.state || 'Gujarat'}</strong>{' '}
            ({invoice.is_interstate ? 'IGST Inter-State' : 'CGST + SGST Intra-State'})<br />
            Phone: {invoice.customer_phone || '-'} • Buyer GSTIN: <strong>{invoice.customer_gstin || 'Unregistered / B2C'}</strong>
          </div>
        </div>
        <div className="a4-inv-cell">
          <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#64748b', textTransform: 'uppercase' }}>Payment &amp; Settlement</div>
          <div className="a4-meta-pairs" style={{ marginTop: '4px' }}>
            <div><span>Payment Status:</span><strong>{invoice.payment_status}</strong></div>
            <div><span>Mode:</span><strong>{invoice.payment_mode}</strong></div>
            <div><span>Paid Amount:</span><strong>{formatMoney(invoice.paid_inr, 'INR')}</strong></div>
            <div><span>Balance Due:</span><strong style={{ color: invoice.due_inr > 0 ? '#b91c24' : '#059669' }}>{formatMoney(invoice.due_inr, 'INR')}</strong></div>
          </div>
        </div>
      </div>

      {/* Line Items Table */}
      <table className="a4-items-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Description of Goods (SKU / Size / Shade)</th>
            <th>HSN</th>
            <th>Qty</th>
            <th>MRP</th>
            <th>Rate</th>
            <th>Disc%</th>
            <th>Taxable</th>
            <th>GST</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          {(invoice.items || []).map((it, idx) => (
            <tr key={idx}>
              <td style={{ textAlign: 'center' }}>{idx + 1}</td>
              <td>
                <strong>{it.title}</strong>
                <div style={{ fontSize: '10px', color: '#475569' }}>
                  SKU: {it.sku} • Size: {it.variant_size || 'Free'} • Color: {it.color_shade || 'Assorted'}
                </div>
              </td>
              <td style={{ textAlign: 'center' }}>{it.hsn_code}</td>
              <td style={{ textAlign: 'center' }}><strong>{it.qty} Pcs</strong></td>
              <td style={{ textAlign: 'right' }}>₹{it.mrp_inr || it.unit_price_inr}</td>
              <td style={{ textAlign: 'right' }}>₹{it.unit_price_inr}</td>
              <td style={{ textAlign: 'center' }}>{it.discount_pct || 0}%</td>
              <td style={{ textAlign: 'right' }}>₹{it.taxable_inr}</td>
              <td style={{ textAlign: 'center' }}>{it.gst_pct}%<br />(₹{it.tax_inr})</td>
              <td style={{ textAlign: 'right' }}><strong>₹{it.line_total_inr}</strong></td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals + Words + UPI QR Strip */}
      <div className="a4-inv-headgrid" style={{ borderTop: 'none' }}>
        <div className="a4-inv-cell" style={{ borderRight: '1px solid #0f172a', display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
          <div>
            <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Amount Chargeable (in words)</div>
            <strong style={{ fontSize: '12px', display: 'block', margin: '3px 0 8px' }}>
              {numberToIndianWords(invoice.grand_total_inr)}
            </strong>
            <div style={{ fontSize: '10.5px', lineHeight: 1.4, color: '#334155' }}>
              <strong>Bank:</strong> HDFC Bank Ring Road Surat • <strong>A/C:</strong> 50200044119988 • <strong>IFSC:</strong> HDFC0000251
            </div>
          </div>
          <div style={{ textAlign: 'center', flexShrink: 0, border: '1px solid #cbd5e1', padding: '4px 6px', borderRadius: '6px' }}>
            <svg width="54" height="54" viewBox="0 0 24 24" fill="#0f172a" aria-label="UPI Pay QR">
              <path d="M3 3h8v8H3V3zm2 2v4h4V5H5zm8-2h8v8h-8V3zm2 2v4h4V5h-4zM3 13h8v8H3v-8zm2 2v4h4v-4H5zm13-2h3v2h-3v-2zm-5 0h3v3h-3v-3zm5 4h3v4h-3v-4zm-5 2h3v2h-3v-2zm2-4h2v2h-2v-2z" />
            </svg>
            <div style={{ fontSize: '8.5px', fontWeight: 800 }}>SCAN UPI PAY</div>
          </div>
        </div>

        <div className="a4-inv-cell">
          <div className="a4-meta-pairs">
            <div><span>Taxable Subtotal:</span><strong>₹{invoice.subtotal_inr}</strong></div>
            {invoice.discount_inr > 0 && <div><span>Trade Discount:</span><strong>-₹{invoice.discount_inr}</strong></div>}
            {invoice.is_interstate ? (
              <div><span>IGST Output:</span><strong>₹{invoice.igst_inr}</strong></div>
            ) : (
              <>
                <div><span>CGST Output:</span><strong>₹{invoice.cgst_inr}</strong></div>
                <div><span>SGST Output:</span><strong>₹{invoice.sgst_inr}</strong></div>
              </>
            )}
            <div><span>Round Off:</span><strong>₹{invoice.round_off_inr || 0}</strong></div>
            <div style={{ borderTop: '1.5px solid #0f172a', paddingTop: '4px', fontSize: '15px' }}>
              <strong>GRAND TOTAL:</strong>
              <strong style={{ color: '#b91c24' }}>{formatMoney(invoice.grand_total_inr, 'INR')}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Mandatory HSN Tax Summary Table */}
      {hsnRows.length > 0 && invoice.doc_type !== 'Delivery Challan' && (
        <table className="a4-items-table" style={{ borderTop: 'none', fontSize: '10.5px' }}>
          <thead>
            <tr>
              <th>HSN / SAC</th>
              <th>Taxable Value</th>
              {invoice.is_interstate ? (
                <th>IGST Amount</th>
              ) : (
                <>
                  <th>CGST Amount</th>
                  <th>SGST Amount</th>
                </>
              )}
              <th>Total Tax</th>
            </tr>
          </thead>
          <tbody>
            {hsnRows.map((h) => (
              <tr key={h.hsn}>
                <td style={{ textAlign: 'center' }}>{h.hsn} ({h.gstPct}%)</td>
                <td style={{ textAlign: 'right' }}>₹{h.taxable}</td>
                {invoice.is_interstate ? (
                  <td style={{ textAlign: 'right' }}>₹{h.igst}</td>
                ) : (
                  <>
                    <td style={{ textAlign: 'right' }}>₹{h.cgst}</td>
                    <td style={{ textAlign: 'right' }}>₹{h.sgst}</td>
                  </>
                )}
                <td style={{ textAlign: 'right' }}><strong>₹{h.totalTax}</strong></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Declaration & Signatory */}
      <div className="a4-inv-headgrid" style={{ borderTop: 'none' }}>
        <div className="a4-inv-cell" style={{ borderRight: '1px solid #0f172a', fontSize: '10px', color: '#475569' }}>
          <strong>Terms &amp; Declaration:</strong>
          <div>1. Goods once sold can only be exchanged within 7 days with original barcode tag intact.</div>
          <div>2. Subject to {branch?.city || 'Surat'} Jurisdiction only. E. &amp; O.E.</div>
        </div>
        <div className="a4-inv-cell" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', textAlign: 'right', minHeight: '64px' }}>
          <div style={{ fontSize: '11px', fontWeight: 700 }}>For {branch?.branch_name || 'AJMERA FASHION'}</div>
          <div style={{ fontSize: '10.5px', fontWeight: 700, borderTop: '1px dashed #94a3b8', display: 'inline-block', paddingTop: '3px', marginLeft: 'auto' }}>
            Authorized Signatory
          </div>
        </div>
      </div>
    </div>
  );
}

export function ErpThermalReceipt({ invoice, branch }) {
  if (!invoice) return null;
  const totalQty = (invoice.items || []).reduce((s, i) => s + Number(i.qty || 1), 0);
  const totalMrp = (invoice.items || []).reduce((s, i) => s + Number(i.mrp_inr || i.unit_price_inr) * Number(i.qty || 1), 0);
  const totalSavings = Math.max(0, totalMrp - Number(invoice.grand_total_inr || 0));

  return (
    <div className="erp-thermal-sheet">
      <div style={{ textAlign: 'center', borderBottom: '1px dashed #0f172a', paddingBottom: '8px', marginBottom: '8px' }}>
        <strong style={{ fontSize: '14px' }}>{branch?.branch_name || 'AJMERA FASHION'}</strong>
        <div>{branch?.address}</div>
        <div>{branch?.city}, {branch?.state} • Ph: {branch?.phone}</div>
        <div>GSTIN: {branch?.gstin || '24AABCA9876M1Z2'}</div>
        <div style={{ marginTop: '5px', fontWeight: 800, borderTop: '1px dashed #64748b', paddingTop: '4px' }}>
          {String(invoice.doc_type || 'POS BILL').toUpperCase()} : {invoice.invoice_number}
        </div>
      </div>

      <div style={{ fontSize: '11px', lineHeight: 1.45 }}>
        <div>Cust: {invoice.customer_name} {invoice.customer_phone ? `(${invoice.customer_phone})` : ''}</div>
        <div>Cashier / Agent: {invoice.sales_agent || 'Direct Counter'}</div>
        <div>Pay Mode: {invoice.payment_mode} • Status: {invoice.payment_status}</div>
      </div>

      <div style={{ borderTop: '1px dashed #0f172a', borderBottom: '1px dashed #0f172a', margin: '8px 0', padding: '6px 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, marginBottom: '4px' }}>
          <span>ITEM / SIZE</span>
          <span>QTY x RATE = AMT</span>
        </div>
        {(invoice.items || []).map((it, idx) => (
          <div key={idx} style={{ marginBottom: '5px' }}>
            <div style={{ fontWeight: 700 }}>{it.title.slice(0, 28)} ({it.variant_size || 'Free'})</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingLeft: '6px' }}>
              <span>HSN:{it.hsn_code} GST:{it.gst_pct}%</span>
              <span>{it.qty} x ₹{it.unit_price_inr} = <strong>₹{it.line_total_inr}</strong></span>
            </div>
          </div>
        ))}
      </div>

      <div style={{ fontSize: '11.5px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Total Items / Pcs:</span><span>{(invoice.items || []).length} / {totalQty} Pcs</span></div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>CGST + SGST + IGST:</span><span>₹{Number(invoice.cgst_inr) + Number(invoice.sgst_inr) + Number(invoice.igst_inr)}</span></div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '15px', fontWeight: 900, borderTop: '1px dashed #0f172a', paddingTop: '4px', marginTop: '2px' }}>
          <span>NET PAYABLE:</span><span>₹{Number(invoice.grand_total_inr).toLocaleString('en-IN')}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Paid: ₹{invoice.paid_inr}</span><span>Due: ₹{invoice.due_inr}</span></div>
        {totalSavings > 0 && (
          <div style={{ textAlign: 'center', fontWeight: 800, marginTop: '4px', padding: '3px', border: '1px solid #0f172a' }}>
            YOU SAVED ₹{totalSavings.toLocaleString('en-IN')} ON MRP!
          </div>
        )}
      </div>

      <div style={{ textAlign: 'center', marginTop: '10px', borderTop: '1px dashed #64748b', paddingTop: '6px', fontSize: '10.5px' }}>
        <div>No Cash Refund. Exchange within 7 days with Price Tag.</div>
        <strong>*** Thank You for Shopping With Us! ***</strong>
      </div>
    </div>
  );
}

export function ErpBarcodeHangTag({ item, branch }) {
  if (!item) return null;
  return (
    <div style={{ border: '2px solid #0f172a', borderRadius: '10px', padding: '14px', background: '#fff', width: '250px', marginInline: 'auto', textAlign: 'center' }}>
      <div style={{ fontSize: '10px', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
        {branch?.brand_type || 'AJMERA FASHION'} • {branch?.city || 'SURAT'}
      </div>
      <strong style={{ display: 'block', fontSize: '13.5px', margin: '3px 0' }}>{item.title}</strong>
      <div style={{ fontSize: '11px', color: '#475569' }}>
        SKU: {item.sku} • Size: {item.variant_size || 'Free'} • Color: {item.color_shade || 'Assorted'}
      </div>
      <div className="erp-barcode-bars" />
      <div style={{ fontFamily: 'monospace', fontSize: '13px', fontWeight: 700, letterSpacing: '0.16em' }}>{item.barcode}</div>
      <div style={{ marginTop: '6px', fontSize: '17px', fontWeight: 900, color: '#b91c24' }}>
        MRP ₹{item.mrp_inr || item.selling_price_inr}{' '}
        <span style={{ fontSize: '9.5px', color: '#64748b', fontWeight: 600 }}>(Incl. all taxes)</span>
      </div>
      {Number(item.selling_price_inr) < Number(item.mrp_inr) && (
        <div style={{ fontSize: '11px', fontWeight: 800, color: '#059669' }}>
          Offer Price: ₹{item.selling_price_inr}
        </div>
      )}
    </div>
  );
}

/* ---------- THERMAL 4x6 SURAT TRANSPORT BILTY & BALE PARCEL STICKER ---------- */
export function ErpBiltyParcelSticker({ invoice, branch }) {
  if (!invoice) return null;
  const totalPcs = (invoice.items || []).reduce((s, i) => s + Number(i.qty || 1), 0);
  const balesEst = Math.max(1, Math.ceil(totalPcs / 12));
  return (
    <div style={{ border: '2.5px solid #0f172a', borderRadius: '10px', padding: '16px', background: '#fff', width: '380px', marginInline: 'auto', fontFamily: 'sans-serif', color: '#0f172a' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #0f172a', paddingBottom: '8px', marginBottom: '10px' }}>
        <div>
          <div style={{ fontSize: '10px', fontWeight: 800, letterSpacing: '0.08em', color: '#b91c24' }}>TEXTILE BALE / PARCEL LABEL</div>
          <strong style={{ fontSize: '15px' }}>{branch?.branch_name || 'AJMERA FASHION SURAT'}</strong>
        </div>
        <div style={{ background: '#0f172a', color: '#fff', padding: '4px 10px', borderRadius: '6px', fontSize: '12px', fontWeight: 800 }}>
          {balesEst} BALE / {totalPcs} PCS
        </div>
      </div>

      <div style={{ border: '1.5px dashed #475569', borderRadius: '8px', padding: '10px', marginBottom: '10px', background: '#f8fafc' }}>
        <div style={{ fontSize: '10px', fontWeight: 800, color: '#64748b' }}>CONSIGNEE / DELIVER TO:</div>
        <div style={{ fontSize: '16px', fontWeight: 900, margin: '2px 0' }}>{invoice.customer_name}</div>
        <div style={{ fontSize: '12px', fontWeight: 700 }}>
          {invoice.customer_state || 'Destination India'} {invoice.customer_phone ? `• Ph: ${invoice.customer_phone}` : ''}
        </div>
        {invoice.customer_gstin && (
          <div style={{ fontSize: '11px', marginTop: '2px' }}>GSTIN: <strong>{invoice.customer_gstin}</strong></div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '11.5px', marginBottom: '10px' }}>
        <div style={{ border: '1px solid #cbd5e1', padding: '6px 8px', borderRadius: '6px' }}>
          <div style={{ fontSize: '9.5px', color: '#64748b', fontWeight: 700 }}>INVOICE #</div>
          <strong>{invoice.invoice_number}</strong>
        </div>
        <div style={{ border: '1px solid #cbd5e1', padding: '6px 8px', borderRadius: '6px' }}>
          <div style={{ fontSize: '9.5px', color: '#64748b', fontWeight: 700 }}>LR / BILTY #</div>
          <strong>{invoice.lr_number || `LR-SRT-${String(invoice.id || 101).padStart(4, '0')}`}</strong>
        </div>
        <div style={{ border: '1px solid #cbd5e1', padding: '6px 8px', borderRadius: '6px' }}>
          <div style={{ fontSize: '9.5px', color: '#64748b', fontWeight: 700 }}>TRANSPORT</div>
          <strong>{invoice.transport_name || 'VRL / Surat Parcel'}</strong>
        </div>
        <div style={{ border: '1px solid #cbd5e1', padding: '6px 8px', borderRadius: '6px' }}>
          <div style={{ fontSize: '9.5px', color: '#64748b', fontWeight: 700 }}>E-WAY BILL #</div>
          <strong>{invoice.eway_bill_no || 'EWB-EXEMPT (<50K)'}</strong>
        </div>
      </div>

      <div className="erp-barcode-bars" style={{ marginBottom: '6px' }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', fontWeight: 700, color: '#475569' }}>
        <span>FROM: {branch?.city || 'SURAT'} RING ROAD HUB</span>
        <span>HANDLE DRY • KEEP AWAY FROM MOISTURE</span>
      </div>
    </div>
  );
}
