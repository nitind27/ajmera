import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function POST(request) {
  try {
    const body = await request.json();
    const fullName = String(body.full_name || '').trim();
    const phone = String(body.phone || '').trim();
    const address = String(body.address || '').trim();
    const city = String(body.city || '').trim();
    const pincode = String(body.pincode || '').trim();
    const kitType = String(body.kit_type || 'Saree & Silk Swatch Box').trim();
    const selectedCategories = Array.isArray(body.selected_categories)
      ? body.selected_categories.join(', ')
      : String(body.selected_categories || 'Saree, Kurti');

    if (!fullName || !phone || !address || !city || !pincode) {
      return NextResponse.json({ error: 'All delivery fields are required.' }, { status: 400 });
    }

    const requestCode = `SMP-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    await query(
      `INSERT INTO sample_box_requests
        (request_code, full_name, business_name, phone, email, address, city, pincode, kit_type, selected_categories, amount_inr, payment_status, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 999, 'paid_credit_active', 'new')`,
      [
        requestCode,
        fullName,
        String(body.business_name || '').trim() || null,
        phone,
        String(body.email || '').trim() || null,
        address,
        city,
        pincode,
        kitType,
        selectedCategories,
      ]
    );

    return NextResponse.json(
      { ok: true, request_code: requestCode, credit_code: 'SAMPLE999', amount_inr: 999 },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
