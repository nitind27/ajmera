import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const suppliers = await query('SELECT * FROM supplier_applications ORDER BY created_at DESC LIMIT 30');
    return NextResponse.json({ suppliers });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const companyName = (body.company_name || '').trim();
    const contactPerson = (body.contact_person || '').trim();
    const phone = (body.phone || '').trim();
    const city = (body.city || '').trim();
    const supplyCategory = (body.supply_category || '').trim();

    if (!companyName || !contactPerson || !phone || !city || !supplyCategory) {
      return NextResponse.json(
        { error: 'Company name, contact person, phone, city, and supply category are required.' },
        { status: 400 }
      );
    }

    const result = await query(
      `INSERT INTO supplier_applications
        (company_name, contact_person, phone, email, gstin, city, supply_category, monthly_capacity, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        companyName,
        contactPerson,
        phone,
        (body.email || '').trim() || null,
        (body.gstin || '').trim().toUpperCase() || null,
        city,
        supplyCategory,
        (body.monthly_capacity || '').trim() || null,
        (body.notes || '').trim() || null,
      ]
    );

    return NextResponse.json(
      { ok: true, id: result.insertId, message: 'Supplier / Mill application saved in MySQL.' },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
