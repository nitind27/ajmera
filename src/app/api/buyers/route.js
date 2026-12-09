import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const phone = (searchParams.get('phone') || '').trim();
    if (phone) {
      const buyers = await query('SELECT * FROM b2b_buyers WHERE phone LIKE ? ORDER BY id DESC', [`%${phone}%`]);
      return NextResponse.json({ buyers });
    }
    const buyers = await query('SELECT * FROM b2b_buyers ORDER BY created_at DESC LIMIT 30');
    return NextResponse.json({ buyers });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const businessName = (body.business_name || '').trim();
    const ownerName = (body.owner_name || '').trim();
    const phone = (body.phone || '').trim();
    const city = (body.city || '').trim();
    const gstin = (body.gstin || '').trim().toUpperCase();

    if (!businessName || !ownerName || !phone || !city) {
      return NextResponse.json(
        { error: 'Business name, owner name, phone, and city are required.' },
        { status: 400 }
      );
    }

    if (gstin && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(gstin)) {
      return NextResponse.json(
        { error: 'Invalid Indian GSTIN format (expected 15-character alphanumeric, e.g. 24AABCU9603R1ZM).' },
        { status: 400 }
      );
    }

    const allowedTypes = ['Retailer', 'Boutique', 'Wholesaler', 'Reseller', 'Exporter'];
    const buyerType = allowedTypes.includes(body.buyer_type) ? body.buyer_type : 'Retailer';

    const result = await query(
      `INSERT INTO b2b_buyers
        (business_name, owner_name, phone, email, gstin, buyer_type, city, country)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        businessName,
        ownerName,
        phone,
        (body.email || '').trim() || null,
        gstin || null,
        buyerType,
        city,
        (body.country || 'India').trim(),
      ]
    );

    return NextResponse.json(
      { ok: true, id: result.insertId, message: 'B2B Buyer GST account verified & saved.' },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
