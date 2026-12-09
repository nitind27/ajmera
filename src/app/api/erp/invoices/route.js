import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

const ALLOWED_DOCS = ['Tax Invoice', 'POS Cash Bill', 'Delivery Challan', 'Estimate', 'Credit Note'];

export async function POST(request) {
  try {
    const body = await request.json();
    const branchCode = String(body.branch_code || 'SURAT-HQ').trim();
    const docType = ALLOWED_DOCS.includes(body.doc_type) ? body.doc_type : 'Tax Invoice';
    const taxMode = body.tax_mode === 'Inclusive' ? 'Inclusive' : 'Exclusive';
    const customerName = String(body.customer_name || 'Walk-In Retail Customer').trim();
    const customerPhone = String(body.customer_phone || '').trim();
    const customerGstin = String(body.customer_gstin || '').trim().toUpperCase();
    const customerState = String(body.customer_state || 'Gujarat').trim();
    const salesAgent = String(body.sales_agent || 'Direct Counter').trim();
    const agentCommPct = Math.max(0, Math.min(25, Number(body.agent_comm_pct) || 0));
    const paymentMode = String(body.payment_mode || 'UPI / QR').trim();
    const ewayBillNo = String(body.eway_bill_no || '').trim();
    const transportName = String(body.transport_name || '').trim();
    const lrNumber = String(body.lr_number || '').trim();
    const items = Array.isArray(body.items) ? body.items : [];

    if (items.length === 0) {
      return NextResponse.json({ error: 'Add at least 1 garment/barcode to bill.' }, { status: 400 });
    }

    const [branch] = await query('SELECT * FROM erp_branches WHERE branch_code = ? LIMIT 1', [branchCode]);
    const branchState = (branch?.state || 'Gujarat').toLowerCase();
    const isInterstate = docType !== 'Delivery Challan' && branchState !== customerState.toLowerCase();

    let grossSubtotal = 0;
    let totalDiscount = 0;
    let totalTax = 0;
    let rawNetTotal = 0;
    const normalizedItems = [];

    for (const item of items) {
      const qty = Math.max(1, Number(item.qty) || 1);
      const rate = Math.max(1, Number(item.unit_price_inr) || 100);
      const discPct = Math.min(80, Math.max(0, Number(item.discount_pct) || 0));
      const gstPct = docType === 'Delivery Challan' ? 0 : Math.min(28, Math.max(0, Number(item.gst_pct) || 5));

      const lineGross = qty * rate;
      const lineDisc = (lineGross * discPct) / 100;
      const netAfterDisc = lineGross - lineDisc;

      let taxable = netAfterDisc;
      let tax = 0;
      let lineTotal = netAfterDisc;

      if (taxMode === 'Inclusive' && gstPct > 0) {
        taxable = netAfterDisc / (1 + gstPct / 100);
        tax = netAfterDisc - taxable;
        lineTotal = netAfterDisc;
      } else {
        taxable = netAfterDisc;
        tax = (taxable * gstPct) / 100;
        lineTotal = taxable + tax;
      }

      grossSubtotal += Math.round(taxable);
      totalDiscount += Math.round(lineDisc);
      totalTax += Math.round(tax);
      rawNetTotal += lineTotal;

      normalizedItems.push({
        sku: String(item.sku || 'SKU'),
        barcode: String(item.barcode || ''),
        title: String(item.title || 'Apparel Item'),
        variant_size: String(item.variant_size || 'Free Size'),
        color_shade: String(item.color_shade || 'Assorted'),
        mrp_inr: Number(item.mrp_inr) || rate,
        hsn_code: String(item.hsn_code || '5407'),
        qty,
        unit_price_inr: rate,
        discount_pct: discPct,
        gst_pct: gstPct,
        taxable_inr: Math.round(taxable),
        tax_inr: Math.round(tax),
        line_total_inr: Math.round(lineTotal),
      });
    }

    const grandTotalInr = Math.max(0, Math.round(rawNetTotal));
    const roundOffInr = Number((grandTotalInr - rawNetTotal).toFixed(2));
    const cgstInr = isInterstate ? 0 : Math.round(totalTax / 2);
    const sgstInr = isInterstate ? 0 : totalTax - cgstInr;
    const igstInr = isInterstate ? totalTax : 0;

    const cashSplit = Math.max(0, Number(body.cash_split_inr) || 0);
    const upiSplit = Math.max(0, Number(body.upi_split_inr) || 0);
    const computedPaid =
      body.paid_inr !== undefined && body.paid_inr !== ''
        ? Number(body.paid_inr)
        : cashSplit + upiSplit > 0
          ? cashSplit + upiSplit
          : docType === 'Estimate'
            ? 0
            : grandTotalInr;

    const paidInr = Math.min(grandTotalInr, Math.max(0, Math.round(computedPaid)));
    const dueInr = Math.max(0, grandTotalInr - paidInr);
    const paymentStatus =
      docType === 'Estimate'
        ? 'Credit Due'
        : dueInr === 0
          ? 'Paid'
          : paidInr > 0
            ? 'Partial Due'
            : 'Credit Due';

    const prefixMap = {
      'Tax Invoice': 'INV',
      'POS Cash Bill': 'POS',
      'Delivery Challan': 'DC',
      Estimate: 'EST',
      'Credit Note': 'CN',
    };
    const invoiceNumber = `${prefixMap[docType] || 'INV'}-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const invRes = await query(
      `INSERT INTO erp_invoices
        (invoice_number, doc_type, tax_mode, branch_code, customer_name, customer_phone, customer_gstin, customer_state, is_interstate, subtotal_inr, discount_inr, cgst_inr, sgst_inr, igst_inr, round_off_inr, grand_total_inr, paid_inr, due_inr, cash_split_inr, upi_split_inr, payment_mode, payment_status, sales_agent, agent_comm_pct, eway_bill_no, transport_name, lr_number, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        invoiceNumber,
        docType,
        taxMode,
        branchCode,
        customerName,
        customerPhone || null,
        customerGstin || null,
        customerState,
        isInterstate ? 1 : 0,
        grossSubtotal,
        totalDiscount,
        cgstInr,
        sgstInr,
        igstInr,
        roundOffInr,
        grandTotalInr,
        paidInr,
        dueInr,
        cashSplit,
        upiSplit,
        paymentMode,
        paymentStatus,
        salesAgent,
        agentCommPct,
        ewayBillNo || null,
        transportName || null,
        lrNumber || null,
        String(body.notes || '').trim() || null,
      ]
    );

    const invoiceId = invRes.insertId;
    for (const ni of normalizedItems) {
      await query(
        `INSERT INTO erp_invoice_items
          (invoice_id, sku, barcode, title, variant_size, color_shade, mrp_inr, hsn_code, qty, unit_price_inr, discount_pct, gst_pct, taxable_inr, tax_inr, line_total_inr)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          invoiceId,
          ni.sku,
          ni.barcode,
          ni.title,
          ni.variant_size,
          ni.color_shade,
          ni.mrp_inr,
          ni.hsn_code,
          ni.qty,
          ni.unit_price_inr,
          ni.discount_pct,
          ni.gst_pct,
          ni.taxable_inr,
          ni.tax_inr,
          ni.line_total_inr,
        ]
      );

      if (docType === 'Credit Note') {
        await query('UPDATE erp_inventory SET stock_qty = stock_qty + ? WHERE branch_code = ? AND sku = ?', [
          ni.qty,
          branchCode,
          ni.sku,
        ]);
      } else if (docType !== 'Estimate') {
        await query(
          'UPDATE erp_inventory SET stock_qty = GREATEST(0, stock_qty - ?) WHERE branch_code = ? AND sku = ?',
          [ni.qty, branchCode, ni.sku]
        );
      }
    }

    if (docType !== 'Estimate' && docType !== 'Credit Note') {
      if (paidInr > 0) {
        await query(
          'INSERT INTO erp_payments (invoice_id, branch_code, customer_name, amount_inr, mode, reference_no) VALUES (?, ?, ?, ?, ?, ?)',
          [invoiceId, branchCode, customerName, paidInr, paymentMode, invoiceNumber]
        );
      }
      if (dueInr > 0 && customerName) {
        await query(
          'UPDATE erp_customers SET outstanding_balance_inr = outstanding_balance_inr + ? WHERE branch_code = ? AND name = ?',
          [dueInr, branchCode, customerName]
        );
      }
      if (salesAgent && agentCommPct > 0) {
        const commAmt = Math.round((grandTotalInr * agentCommPct) / 100);
        await query(
          'UPDATE erp_agents SET total_sales_inr = total_sales_inr + ?, commission_earned_inr = commission_earned_inr + ? WHERE branch_code = ? AND agent_name = ?',
          [grandTotalInr, commAmt, branchCode, salesAgent]
        );
      }
    } else if (docType === 'Credit Note' && customerName) {
      await query(
        'UPDATE erp_customers SET outstanding_balance_inr = GREATEST(0, outstanding_balance_inr - ?) WHERE branch_code = ? AND name = ?',
        [grandTotalInr, branchCode, customerName]
      );
    }

    const [createdInv] = await query('SELECT * FROM erp_invoices WHERE id = ?', [invoiceId]);
    createdInv.items = normalizedItems;
    return NextResponse.json({ ok: true, invoice: createdInv }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json();
    const id = Number(body.id);
    if (!id) return NextResponse.json({ error: 'Invoice ID required.' }, { status: 400 });

    if (body.action === 'collect_payment') {
      const collectAmt = Math.max(1, Number(body.amount_inr) || 0);
      const [inv] = await query('SELECT * FROM erp_invoices WHERE id = ? LIMIT 1', [id]);
      if (!inv) return NextResponse.json({ error: 'Invoice not found.' }, { status: 404 });

      const actualPaid = Math.min(inv.due_inr, collectAmt);
      const nextPaid = inv.paid_inr + actualPaid;
      const nextDue = Math.max(0, inv.due_inr - actualPaid);
      const nextStatus = nextDue === 0 ? 'Paid' : 'Partial Due';

      await query(
        'UPDATE erp_invoices SET paid_inr = ?, due_inr = ?, payment_status = ? WHERE id = ?',
        [nextPaid, nextDue, nextStatus, id]
      );
      await query(
        'INSERT INTO erp_payments (invoice_id, branch_code, customer_name, amount_inr, mode, reference_no) VALUES (?, ?, ?, ?, ?, ?)',
        [id, inv.branch_code, inv.customer_name, actualPaid, body.mode || 'UPI / QR', inv.invoice_number]
      );
      await query(
        'UPDATE erp_customers SET outstanding_balance_inr = GREATEST(0, outstanding_balance_inr - ?) WHERE branch_code = ? AND name = ?',
        [actualPaid, inv.branch_code, inv.customer_name]
      );
    } else if (body.action === 'update_dispatch') {
      await query(
        'UPDATE erp_invoices SET eway_bill_no = ?, transport_name = ?, lr_number = ? WHERE id = ?',
        [
          String(body.eway_bill_no || '').trim() || null,
          String(body.transport_name || '').trim() || null,
          String(body.lr_number || '').trim() || null,
          id,
        ]
      );
    } else if (body.action === 'convert_estimate') {
      const [est] = await query('SELECT * FROM erp_invoices WHERE id = ? LIMIT 1', [id]);
      if (!est || est.doc_type !== 'Estimate') {
        return NextResponse.json({ error: 'Estimate not found.' }, { status: 400 });
      }
      const newInvNum = `INV-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      const items = await query('SELECT * FROM erp_invoice_items WHERE invoice_id = ?', [id]);
      for (const it of items) {
        await query(
          'UPDATE erp_inventory SET stock_qty = GREATEST(0, stock_qty - ?) WHERE branch_code = ? AND sku = ?',
          [it.qty, est.branch_code, it.sku]
        );
      }
      await query(
        "UPDATE erp_invoices SET doc_type = 'Tax Invoice', invoice_number = ?, converted_from = ?, payment_status = 'Paid', paid_inr = grand_total_inr, due_inr = 0 WHERE id = ?",
        [newInvNum, est.invoice_number, id]
      );
    }

    const [updated] = await query('SELECT * FROM erp_invoices WHERE id = ?', [id]);
    const items = await query('SELECT * FROM erp_invoice_items WHERE invoice_id = ?', [id]);
    return NextResponse.json({ ok: true, invoice: { ...updated, items } });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
