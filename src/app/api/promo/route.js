import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const promos = await query('SELECT * FROM promo_codes ORDER BY id DESC');
    return NextResponse.json({ promos });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();

    // Admin create mode
    if (body.action === 'create') {
      const code = (body.code || '').trim().toUpperCase();
      const discountType = body.discount_type === 'flat' ? 'flat' : 'percent';
      const discountValue = Math.max(1, Number(body.discount_value) || 5);
      const minOrder = Math.max(0, Number(body.min_order_inr) || 10000);
      if (!code) {
        return NextResponse.json({ error: 'Promo code is required.' }, { status: 400 });
      }
      await query(
        `INSERT INTO promo_codes (code, discount_type, discount_value, min_order_inr, description, is_active)
         VALUES (?, ?, ?, ?, ?, 1)
         ON DUPLICATE KEY UPDATE discount_type=VALUES(discount_type), discount_value=VALUES(discount_value), min_order_inr=VALUES(min_order_inr), is_active=1`,
        [code, discountType, discountValue, minOrder, (body.description || '').trim() || `${code} Trade Promo`]
      );
      return NextResponse.json({ ok: true, code }, { status: 201 });
    }

    // Buyer validation mode
    const code = (body.code || '').trim().toUpperCase();
    const subtotalInr = Number(body.subtotal_inr) || 0;
    if (!code) {
      return NextResponse.json({ error: 'Enter a promo code.' }, { status: 400 });
    }
    const rows = await query('SELECT * FROM promo_codes WHERE code = ? AND is_active = 1 LIMIT 1', [code]);
    const promo = rows[0];
    if (!promo) {
      return NextResponse.json({ error: `Promo code "${code}" is invalid or inactive.` }, { status: 404 });
    }
    if (subtotalInr < promo.min_order_inr) {
      return NextResponse.json(
        { error: `Code ${code} requires a minimum order of ₹${promo.min_order_inr.toLocaleString('en-IN')}.` },
        { status: 400 }
      );
    }

    const discountInr =
      promo.discount_type === 'flat'
        ? Math.min(subtotalInr, promo.discount_value)
        : Math.round((subtotalInr * promo.discount_value) / 100);

    return NextResponse.json({
      ok: true,
      promo: {
        code: promo.code,
        discount_type: promo.discount_type,
        discount_value: promo.discount_value,
        discount_inr: discountInr,
        description: promo.description,
      },
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
