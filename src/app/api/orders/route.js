import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getVolumeTier } from '@/lib/siteData';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const phone = (searchParams.get('phone') || '').trim();
    const quote = (searchParams.get('quote') || '').trim();

    let sql = 'SELECT * FROM wholesale_orders WHERE 1=1';
    const params = [];
    if (phone) {
      sql += ' AND phone LIKE ?';
      params.push(`%${phone}%`);
    }
    if (quote) {
      sql += ' AND quote_number = ?';
      params.push(quote);
    }
    sql += ' ORDER BY created_at DESC LIMIT 30';

    const orders = await query(sql, params);
    return NextResponse.json({ orders });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const buyerName = (body.buyer_name || '').trim();
    const phone = (body.phone || '').trim();
    const items = Array.isArray(body.items) ? body.items : [];

    if (!buyerName || !phone) {
      return NextResponse.json({ error: 'Buyer name and phone are required.' }, { status: 400 });
    }
    if (items.length === 0) {
      return NextResponse.json({ error: 'Your Quote Cart is empty.' }, { status: 400 });
    }

    let totalSets = 0;
    let totalPieces = 0;
    let subtotalInr = 0;
    const normalizedItems = [];

    for (const item of items) {
      const sets = Math.max(1, Number(item.sets) || 1);
      const moqPcs = Math.max(1, Number(item.moq_pieces) || 4);
      const unitPrice = Math.max(1, Number(item.unit_price_inr) || 395);
      const pieces = sets * moqPcs;
      const lineTotal = pieces * unitPrice;

      totalSets += sets;
      totalPieces += pieces;
      subtotalInr += lineTotal;

      normalizedItems.push({
        product_id: item.id || null,
        sku: String(item.sku || 'AJM-SKU'),
        title: String(item.title || 'Wholesale Catalog Item'),
        sets_qty: sets,
        pieces_qty: pieces,
        unit_price_inr: unitPrice,
        line_total_inr: lineTotal,
      });
    }

    const tier = getVolumeTier(totalSets);
    const discountInr = Math.round((subtotalInr * tier.discountPct) / 100);

    let promoCode = null;
    let promoDiscountInr = 0;
    const requestedPromo = (body.promo_code || '').trim().toUpperCase();
    if (requestedPromo) {
      const promoRows = await query(
        'SELECT * FROM promo_codes WHERE code = ? AND is_active = 1 LIMIT 1',
        [requestedPromo]
      );
      const promo = promoRows[0];
      if (promo && subtotalInr >= promo.min_order_inr) {
        promoCode = promo.code;
        promoDiscountInr =
          promo.discount_type === 'flat'
            ? Math.min(subtotalInr - discountInr, promo.discount_value)
            : Math.round(((subtotalInr - discountInr) * promo.discount_value) / 100);
      }
    }

    const taxableInr = Math.max(0, subtotalInr - discountInr - promoDiscountInr);
    const gstInr = Math.round(taxableInr * 0.05);
    const totalInr = taxableInr + gstInr;

    const quoteNumber = `RFQ-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const allowedPay = ['NEFT / RTGS', 'UPI / Advance', 'Export Wire (TT)', 'B2B Credit Terms'];
    const paymentMode = allowedPay.includes(body.payment_mode) ? body.payment_mode : 'NEFT / RTGS';

    const orderRes = await query(
      `INSERT INTO wholesale_orders
        (quote_number, buyer_name, business_name, phone, email, gstin, city, country, currency, payment_mode, subtotal_inr, discount_inr, promo_code, promo_discount_inr, gst_inr, total_inr, total_pieces, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        quoteNumber,
        buyerName,
        (body.business_name || '').trim() || null,
        phone,
        (body.email || '').trim() || null,
        (body.gstin || '').trim().toUpperCase() || null,
        (body.city || '').trim() || null,
        (body.country || 'India').trim(),
        (body.currency || 'INR').trim(),
        paymentMode,
        subtotalInr,
        discountInr,
        promoCode,
        promoDiscountInr,
        gstInr,
        totalInr,
        totalPieces,
        (body.notes || '').trim() || null,
      ]
    );

    const orderId = orderRes.insertId;
    for (const row of normalizedItems) {
      await query(
        `INSERT INTO wholesale_order_items
          (order_id, product_id, sku, title, sets_qty, pieces_qty, unit_price_inr, line_total_inr)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [orderId, row.product_id, row.sku, row.title, row.sets_qty, row.pieces_qty, row.unit_price_inr, row.line_total_inr]
      );
    }

    return NextResponse.json(
      {
        ok: true,
        order_id: orderId,
        quote_number: quoteNumber,
        total_inr: totalInr,
        promo_code: promoCode,
        promo_discount_inr: promoDiscountInr,
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
