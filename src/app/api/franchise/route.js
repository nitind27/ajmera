import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const applications = await query(
      'SELECT * FROM franchise_applications ORDER BY created_at DESC LIMIT 50'
    );
    return NextResponse.json({ applications });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const applicantName = (body.applicant_name || '').trim();
    const phone = (body.phone || '').trim();
    const city = (body.city || '').trim();

    if (!applicantName || !phone || !city) {
      return NextResponse.json(
        { error: 'Applicant name, phone, and city are required.' },
        { status: 400 }
      );
    }

    const allowedModels = [
      'model_a_12_5l',
      'model_b_26l',
      'model_c_58l',
      'model_d_1_12cr',
      'kids_franchise',
      'ajmera_fashion',
    ];
    const model = allowedModels.includes(body.franchise_model) ? body.franchise_model : 'model_b_26l';

    const result = await query(
      `INSERT INTO franchise_applications
        (franchise_model, applicant_name, phone, email, city, state, investment_budget, shop_area_sqft, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        model,
        applicantName,
        phone,
        (body.email || '').trim() || null,
        city,
        (body.state || '').trim() || null,
        (body.investment_budget || '').trim() || null,
        (body.shop_area_sqft || '').trim() || null,
        (body.notes || '').trim() || null,
      ]
    );

    return NextResponse.json(
      { ok: true, id: result.insertId, message: 'Franchise application saved in MySQL.' },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
