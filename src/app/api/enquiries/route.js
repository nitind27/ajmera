import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const enquiries = await query(
      'SELECT * FROM enquiries ORDER BY created_at DESC LIMIT 50'
    );
    return NextResponse.json({ enquiries });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const fullName = (body.full_name || '').trim();
    const phone = (body.phone || '').trim();

    if (!fullName || !phone) {
      return NextResponse.json(
        { error: 'Full name and phone number are required.' },
        { status: 400 }
      );
    }

    const allowedTypes = ['wholesale', 'video_call', 'whatsapp', 'contact', 'catalog'];
    const enquiryType = allowedTypes.includes(body.enquiry_type) ? body.enquiry_type : 'wholesale';

    const result = await query(
      `INSERT INTO enquiries
        (enquiry_type, full_name, phone, email, city, business_name, product_interest, quantity_estimate, message)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        enquiryType,
        fullName,
        phone,
        (body.email || '').trim() || null,
        (body.city || '').trim() || null,
        (body.business_name || '').trim() || null,
        (body.product_interest || '').trim() || null,
        (body.quantity_estimate || '').trim() || null,
        (body.message || '').trim() || null,
      ]
    );

    return NextResponse.json(
      { ok: true, id: result.insertId, message: 'Enquiry saved in MySQL database.' },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
