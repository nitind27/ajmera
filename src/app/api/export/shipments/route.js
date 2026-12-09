import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function POST(request) {
  try {
    const body = await request.json();
    const buyerId = Number(body.buyer_id);
    const items = Array.isArray(body.line_items) ? body.line_items : [];
    if (!buyerId || items.length === 0) {
      return NextResponse.json({ error: 'Select an overseas buyer and at least 1 export SKU line.' }, { status: 400 });
    }

    const [buyer] = await query('SELECT * FROM exp_buyers WHERE id = ? LIMIT 1', [buyerId]);
    if (!buyer) return NextResponse.json({ error: 'Buyer not found.' }, { status: 404 });

    const currencyCode = String(body.currency_code || buyer.preferred_currency || 'USD').toUpperCase();
    const [fxRow] = await query('SELECT rbi_rate FROM exp_fx_rates WHERE currency_code = ? LIMIT 1', [currencyCode]);
    const fxRate = Math.max(0.1, Number(body.fx_rate_locked || fxRow?.rbi_rate || 85.4));

    const cleanItems = items.map((it) => {
      const qty = Math.max(1, Number(it.qty) || 1);
      const rateFx = Math.max(0.01, Number(it.rate_fx) || 1);
      const netKg = Math.max(0.1, Number(it.net_kg) || qty * 0.55);
      return {
        sku: String(it.sku || 'EXPORT-SKU'),
        title: String(it.title || 'Ethnic Apparel Export Lot'),
        hsn: String(it.hsn || '5407'),
        fabric: String(it.fabric || 'Viscose / Silk Blend'),
        qty,
        rate_fx: Number(rateFx.toFixed(2)),
        amount_fx: Number((qty * rateFx).toFixed(2)),
        net_kg: Number(netKg.toFixed(2)),
        cartons: String(it.cartons || '1'),
      };
    });

    const fobFx = Number(cleanItems.reduce((s, i) => s + i.amount_fx, 0).toFixed(2));
    const freightFx = Math.max(0, Number(body.freight_fx) || 0);
    const insuranceFx = Math.max(0, Number(body.insurance_fx) || 0);
    const totalInvoiceFx = Number((fobFx + freightFx + insuranceFx).toFixed(2));
    const totalInvoiceInr = Number((totalInvoiceFx * fxRate).toFixed(2));
    const fobInr = Number((fobFx * fxRate).toFixed(2));

    const cartonsCount = Math.max(1, Number(body.cartons_count) || Math.ceil(cleanItems.reduce((s, i) => s + i.qty, 0) / 40));
    const netWeightKg = Number((Number(body.net_weight_kg) || cleanItems.reduce((s, i) => s + i.net_kg, 0)).toFixed(2));
    const grossWeightKg = Number((Number(body.gross_weight_kg) || netWeightKg + cartonsCount * 2.4).toFixed(2));
    const totalCbm = Number((Number(body.total_cbm) || cartonsCount * 0.096).toFixed(3));

    const suffix = Date.now().toString().slice(-4);
    const shipmentNo = `EXP-2026-${suffix}`;
    const invoiceNo = `AJM/EXP/26-27/${suffix}`;
    const shipDate = body.shipment_date || new Date().toISOString().slice(0, 10);

    const insertRes = await query(
      `INSERT INTO exp_shipments (
        shipment_no, invoice_no, buyer_id, buyer_name, destination_country,
        port_of_loading, port_of_discharge, shipment_mode, incoterm, currency_code, fx_rate_locked,
        tax_regime, line_items_json, cartons_count, net_weight_kg, gross_weight_kg, total_cbm,
        fob_value_fx, freight_fx, insurance_fx, total_invoice_fx, total_invoice_inr,
        carrier_name, stage, shipment_date, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Proforma & Order', ?, ?)`,
      [
        shipmentNo,
        invoiceNo,
        buyer.id,
        buyer.company_name,
        buyer.country,
        body.port_of_loading || 'INNSA (Nhava Sheva / JNPT)',
        body.port_of_discharge || buyer.port_of_discharge,
        body.shipment_mode || 'Air Cargo (DHL/FedEx)',
        body.incoterm || buyer.preferred_incoterm || 'CIF',
        currencyCode,
        fxRate,
        body.tax_regime || 'LUT 0% GST (Zero-Rated)',
        JSON.stringify(cleanItems),
        cartonsCount,
        netWeightKg,
        grossWeightKg,
        totalCbm,
        fobFx,
        freightFx,
        insuranceFx,
        totalInvoiceFx,
        totalInvoiceInr,
        body.carrier_name || 'DHL Express Worldwide',
        shipDate,
        String(body.notes || 'Export poly sleeves + silica gel moisture control packing.').trim(),
      ]
    );

    const shipmentId = insertRes.insertId;
    const totalPcs = cleanItems.reduce((s, i) => s + i.qty, 0);

    // Auto-create initial Master Carton entry in Packing List
    await query(
      `INSERT INTO exp_cartons (
        shipment_id, carton_no, box_dimensions_cm, cbm, net_wt_kg, gross_wt_kg, pieces_count, contents_summary, barcode_sscc, moisture_qc_ok
      ) VALUES (?, ?, '60x40x40', ?, ?, ?, ?, ?, ?, 1)`,
      [
        shipmentId,
        cartonsCount > 1 ? `CTN-001..${String(cartonsCount).padStart(3, '0')}` : 'CTN-001',
        totalCbm,
        netWeightKg,
        grossWeightKg,
        totalPcs,
        cleanItems.map((i) => `${i.title} (${i.qty} pcs)`).join(' + ').slice(0, 235),
        `SSCC-89041${suffix}01`,
      ]
    );

    // Auto-compute Government Incentives (RoDTEP 2.8% + Duty Drawback 1.7% + 5% LUT GST saved)
    const rodtepInr = Number((fobInr * 0.028).toFixed(2));
    const dbkInr = Number((fobInr * 0.017).toFixed(2));
    const lutSavedInr = Number((fobInr * 0.05).toFixed(2));
    await query(
      `INSERT INTO exp_incentives (
        shipment_id, shipment_no, fob_inr, rodtep_rate_pct, rodtep_inr, dbk_rate_pct, dbk_inr, igst_lut_saved_inr, scroll_no, claim_status
      ) VALUES (?, ?, ?, 2.80, ?, 1.70, ?, ?, 'AWAITING-SB-LEO', 'Eligible (Post-LEO)')`,
      [shipmentId, shipmentNo, fobInr, rodtepInr, dbkInr, lutSavedInr]
    );

    // Auto-update Buyer lifetime stats + Post Export Sales (Zero-Rated LUT) Tally Voucher
    await query(
      'UPDATE exp_buyers SET total_orders = total_orders + 1, total_export_fx = total_export_fx + ? WHERE id = ?',
      [totalInvoiceFx, buyer.id]
    );
    await query(
      `INSERT INTO exp_tally_ledgers (
        voucher_no, shipment_no, voucher_type, debit_ledger, credit_ledger, amount_inr, narration, voucher_date
      ) VALUES (?, ?, 'Export Sales (LUT)', ?, 'Export Sales (Zero-Rated LUT) A/c', ?, ?, ?)`,
      [
        `EXP-SLS-${suffix}`,
        shipmentNo,
        `${buyer.company_name} (${buyer.country} Debtors)`,
        totalInvoiceInr,
        `${body.incoterm || 'CIF'} Export Inv ${invoiceNo} (${currencyCode} ${totalInvoiceFx} @ Rs ${fxRate})`,
        shipDate,
      ]
    );

    const [shipment] = await query('SELECT * FROM exp_shipments WHERE id = ?', [shipmentId]);
    return NextResponse.json({ ok: true, shipment }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json();
    const id = Number(body.id);
    if (!id) return NextResponse.json({ error: 'Shipment id required.' }, { status: 400 });

    await query(
      `UPDATE exp_shipments SET
        shipping_bill_no = COALESCE(?, shipping_bill_no),
        shipping_bill_date = COALESCE(NULLIF(?, ''), shipping_bill_date),
        leo_status = COALESCE(?, leo_status),
        carrier_name = COALESCE(?, carrier_name),
        awb_bl_no = COALESCE(?, awb_bl_no),
        container_no = COALESCE(?, container_no),
        stage = COALESCE(?, stage),
        eta_date = COALESCE(NULLIF(?, ''), eta_date),
        notes = COALESCE(?, notes)
       WHERE id = ?`,
      [
        body.shipping_bill_no ?? null,
        body.shipping_bill_date ?? null,
        body.leo_status ?? null,
        body.carrier_name ?? null,
        body.awb_bl_no ?? null,
        body.container_no ?? null,
        body.stage ?? null,
        body.eta_date ?? null,
        body.notes ?? null,
        id,
      ]
    );

    const [shipment] = await query('SELECT * FROM exp_shipments WHERE id = ?', [id]);
    return NextResponse.json({ ok: true, shipment });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
