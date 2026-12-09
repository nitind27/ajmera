import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function POST(request) {
  try {
    const body = await request.json();
    const branchCode = String(body.branch_code || 'SURAT-HQ').trim();
    const customerName = String(body.customer_name || '').trim();
    const sku = String(body.sku || '').trim().toUpperCase();
    const qty = Math.max(1, Number(body.ordered_qty) || 1);

    if (!customerName || !sku) {
      return NextResponse.json({ error: 'Customer name and SKU are required.' }, { status: 400 });
    }

    const [invItem] = await query(
      'SELECT title, selling_price_inr FROM erp_inventory WHERE branch_code = ? AND sku = ? LIMIT 1',
      [branchCode, sku]
    );
    const rate = Math.max(10, Number(body.unit_rate_inr) || Number(invItem?.selling_price_inr) || 695);
    const title = String(body.item_title || invItem?.title || sku);
    const orderNo = `SO-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const res = await query(
      `INSERT INTO erp_sales_orders
        (order_no, branch_code, customer_name, customer_phone, customer_state, sku, item_title, ordered_qty, packed_qty, unit_rate_inr, total_inr, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, 'Confirmed')`,
      [
        orderNo,
        branchCode,
        customerName,
        String(body.customer_phone || '').trim() || null,
        String(body.customer_state || 'Gujarat').trim(),
        sku,
        title,
        qty,
        rate,
        qty * rate,
      ]
    );

    const [order] = await query('SELECT * FROM erp_sales_orders WHERE id = ?', [res.insertId]);
    return NextResponse.json({ ok: true, order }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json();
    const { action, id } = body;
    const orderId = Number(id);
    if (!orderId) return NextResponse.json({ error: 'Sales Order ID required.' }, { status: 400 });

    const [so] = await query('SELECT * FROM erp_sales_orders WHERE id = ? LIMIT 1', [orderId]);
    if (!so) return NextResponse.json({ error: 'Sales order not found.' }, { status: 404 });

    if (action === 'qr_scan_pack') {
      const scanCode = String(body.scan_code || '').trim().toLowerCase();
      const [invItem] = await query(
        'SELECT sku, barcode FROM erp_inventory WHERE branch_code = ? AND sku = ? LIMIT 1',
        [so.branch_code, so.sku]
      );
      const validSku = so.sku.toLowerCase();
      const validBar = (invItem?.barcode || '').toLowerCase();

      if (scanCode && scanCode !== validSku && scanCode !== validBar) {
        return NextResponse.json(
          { error: `QR mismatch! Expected SKU ${so.sku} (Barcode ${invItem?.barcode || '-'}), scanned "${body.scan_code}".` },
          { status: 400 }
        );
      }

      const step = Math.max(1, Number(body.qty) || 1);
      const nextPacked = Math.min(so.ordered_qty, so.packed_qty + step);
      const nextStatus = nextPacked >= so.ordered_qty ? 'Confirmed' : 'Packing';

      await query('UPDATE erp_sales_orders SET packed_qty = ?, status = ? WHERE id = ?', [
        nextPacked,
        nextStatus,
        orderId,
      ]);
      const [updated] = await query('SELECT * FROM erp_sales_orders WHERE id = ?', [orderId]);
      return NextResponse.json({ ok: true, order: updated });
    }

    if (action === 'dispatch_challan') {
      const docType = body.as_invoice ? 'Tax Invoice' : 'Delivery Challan';
      const [branch] = await query('SELECT state FROM erp_branches WHERE branch_code = ? LIMIT 1', [so.branch_code]);
      const isInterstate = docType !== 'Delivery Challan' && (branch?.state || 'Gujarat').toLowerCase() !== (so.customer_state || 'Gujarat').toLowerCase();
      const taxable = so.ordered_qty * so.unit_rate_inr;
      const tax = docType === 'Delivery Challan' ? 0 : Math.round(taxable * 0.05);
      const grand = taxable + tax;
      const cgst = isInterstate ? 0 : Math.round(tax / 2);
      const sgst = isInterstate ? 0 : tax - cgst;
      const igst = isInterstate ? tax : 0;
      const docNum = `${body.as_invoice ? 'INV' : 'DC'}-2026-${Math.floor(1000 + Math.random() * 9000)}`;

      const invRes = await query(
        `INSERT INTO erp_invoices
          (invoice_number, doc_type, tax_mode, branch_code, customer_name, customer_phone, customer_state, is_interstate, subtotal_inr, discount_inr, cgst_inr, sgst_inr, igst_inr, grand_total_inr, paid_inr, due_inr, payment_mode, payment_status, converted_from)
         VALUES (?, ?, 'Exclusive', ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, 0, ?, 'NEFT / RTGS', 'Credit Due', ?)`,
        [
          docNum,
          docType,
          so.branch_code,
          so.customer_name,
          so.customer_phone,
          so.customer_state,
          isInterstate ? 1 : 0,
          taxable,
          cgst,
          sgst,
          igst,
          grand,
          grand,
          so.order_no,
        ]
      );
      await query(
        `INSERT INTO erp_invoice_items (invoice_id, sku, title, hsn_code, qty, unit_price_inr, gst_pct, taxable_inr, tax_inr, line_total_inr)
         VALUES (?, ?, ?, '5407', ?, ?, ?, ?, ?, ?)`,
        [
          invRes.insertId,
          so.sku,
          so.item_title,
          so.ordered_qty,
          so.unit_rate_inr,
          docType === 'Delivery Challan' ? 0 : 5,
          taxable,
          tax,
          grand,
        ]
      );
      await query(
        'UPDATE erp_inventory SET stock_qty = GREATEST(0, stock_qty - ?) WHERE branch_code = ? AND sku = ?',
        [so.ordered_qty, so.branch_code, so.sku]
      );
      await query(
        "UPDATE erp_sales_orders SET packed_qty = ordered_qty, status = 'Dispatched', challan_no = ? WHERE id = ?",
        [docNum, orderId]
      );

      const [updatedOrder] = await query('SELECT * FROM erp_sales_orders WHERE id = ?', [orderId]);
      const [createdInv] = await query('SELECT * FROM erp_invoices WHERE id = ?', [invRes.insertId]);
      createdInv.items = await query('SELECT * FROM erp_invoice_items WHERE invoice_id = ?', [invRes.insertId]);

      return NextResponse.json({ ok: true, order: updatedOrder, invoice: createdInv });
    }

    return NextResponse.json({ error: 'Unknown sales order action.' }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
