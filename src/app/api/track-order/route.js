import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const quote = (searchParams.get('quote') || '').trim().toUpperCase();
    const phone = (searchParams.get('phone') || '').trim().replace(/\D/g, '').slice(-10);

    if (!quote && (!phone || phone.length < 6)) {
      return NextResponse.json(
        { error: 'Enter a valid Quote Number (e.g. RFQ-2026-...) or registered Phone Number.' },
        { status: 400 }
      );
    }

    let orders = [];
    if (quote) {
      orders = await query('SELECT * FROM wholesale_orders WHERE quote_number = ? LIMIT 1', [quote]);
    } else {
      orders = await query(
        'SELECT * FROM wholesale_orders WHERE RIGHT(REPLACE(REPLACE(phone, "-", ""), " ", ""), 10) LIKE ? ORDER BY created_at DESC LIMIT 10',
        [`%${phone}%`]
      );
    }

    const enriched = await Promise.all(
      orders.map(async (ord) => {
        const items = await query('SELECT * FROM wholesale_order_items WHERE order_id = ?', [ord.id]);
        return { ...ord, items };
      })
    );

    return NextResponse.json({ ok: true, orders: enriched });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
