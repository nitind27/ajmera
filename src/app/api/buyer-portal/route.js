import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function POST(request) {
  try {
    const body = await request.json();
    const raw = String(body.identifier || '').trim();
    const digits = raw.replace(/\D/g, '').slice(-10);
    const upper = raw.toUpperCase();

    if (!raw || (digits.length < 6 && upper.length < 6)) {
      return NextResponse.json({ error: 'Enter registered Phone Number or GSTIN.' }, { status: 400 });
    }

    const [buyers, orders, samples, slots, enquiries] = await Promise.all([
      digits.length >= 6
        ? query(
            'SELECT * FROM b2b_buyers WHERE RIGHT(REPLACE(REPLACE(phone, "-", ""), " ", ""), 10) LIKE ? OR gstin = ? LIMIT 1',
            [`%${digits}%`, upper]
          )
        : query('SELECT * FROM b2b_buyers WHERE gstin = ? LIMIT 1', [upper]),
      digits.length >= 6
        ? query(
            'SELECT * FROM wholesale_orders WHERE RIGHT(REPLACE(REPLACE(phone, "-", ""), " ", ""), 10) LIKE ? OR gstin = ? ORDER BY created_at DESC LIMIT 20',
            [`%${digits}%`, upper]
          )
        : query('SELECT * FROM wholesale_orders WHERE gstin = ? ORDER BY created_at DESC LIMIT 20', [upper]),
      digits.length >= 6
        ? query(
            'SELECT * FROM sample_box_requests WHERE RIGHT(REPLACE(REPLACE(phone, "-", ""), " ", ""), 10) LIKE ? ORDER BY created_at DESC LIMIT 10',
            [`%${digits}%`]
          )
        : Promise.resolve([]),
      digits.length >= 6
        ? query(
            'SELECT * FROM video_slots WHERE RIGHT(REPLACE(REPLACE(phone, "-", ""), " ", ""), 10) LIKE ? ORDER BY created_at DESC LIMIT 10',
            [`%${digits}%`]
          )
        : Promise.resolve([]),
      digits.length >= 6
        ? query(
            'SELECT * FROM enquiries WHERE RIGHT(REPLACE(REPLACE(phone, "-", ""), " ", ""), 10) LIKE ? ORDER BY created_at DESC LIMIT 10',
            [`%${digits}%`]
          )
        : Promise.resolve([]),
    ]);

    const ordersWithItems = await Promise.all(
      orders.map(async (ord) => {
        const items = await query('SELECT * FROM wholesale_order_items WHERE order_id = ?', [ord.id]);
        return { ...ord, items };
      })
    );

    if (!buyers[0] && orders.length === 0 && samples.length === 0 && slots.length === 0 && enquiries.length === 0) {
      return NextResponse.json(
        { error: 'No trade account or orders found for that Phone / GSTIN yet. Register in B2B Portal or place a Quote first!' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      buyer: buyers[0] || null,
      orders: ordersWithItems,
      samples,
      slots,
      enquiries,
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
