import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function POST(request) {
  try {
    const body = await request.json();
    const companyName = String(body.company_name || '').trim();
    const contactPerson = String(body.contact_person || '').trim();
    const country = String(body.country || '').trim();
    const portOfDischarge = String(body.port_of_discharge || '').trim();
    const phone = String(body.phone_whatsapp || '').trim();

    if (!companyName || !country || !phone) {
      return NextResponse.json({ error: 'Company Name, Country & WhatsApp/Phone are required.' }, { status: 400 });
    }

    const code = String(body.buyer_code || `EXP-BUY-${Date.now().toString().slice(-4)}`).trim().toUpperCase();
    const res = await query(
      `INSERT INTO exp_buyers (
        buyer_code, company_name, contact_person, country, city, port_of_discharge,
        tax_reg_no, preferred_currency, preferred_incoterm, payment_terms, phone_whatsapp, email
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        code,
        companyName,
        contactPerson || companyName,
        country,
        String(body.city || '').trim() || country,
        portOfDischarge || `${country} Int'l Port`,
        String(body.tax_reg_no || '').trim(),
        String(body.preferred_currency || 'USD').trim().toUpperCase(),
        body.preferred_incoterm || 'CIF',
        String(body.payment_terms || '100% TT Advance').trim(),
        phone,
        String(body.email || '').trim(),
      ]
    );

    const [buyer] = await query('SELECT * FROM exp_buyers WHERE id = ?', [res.insertId]);
    return NextResponse.json({ ok: true, buyer }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json();
    const id = Number(body.id);
    if (!id) return NextResponse.json({ error: 'Buyer id required.' }, { status: 400 });

    await query(
      `UPDATE exp_buyers SET
        company_name = ?, contact_person = ?, country = ?, city = ?, port_of_discharge = ?,
        tax_reg_no = ?, preferred_currency = ?, preferred_incoterm = ?, payment_terms = ?,
        phone_whatsapp = ?, email = ?
       WHERE id = ?`,
      [
        String(body.company_name || '').trim(),
        String(body.contact_person || '').trim(),
        String(body.country || '').trim(),
        String(body.city || '').trim(),
        String(body.port_of_discharge || '').trim(),
        String(body.tax_reg_no || '').trim(),
        String(body.preferred_currency || 'USD').trim().toUpperCase(),
        body.preferred_incoterm || 'CIF',
        String(body.payment_terms || '100% TT Advance').trim(),
        String(body.phone_whatsapp || '').trim(),
        String(body.email || '').trim(),
        id,
      ]
    );
    const [buyer] = await query('SELECT * FROM exp_buyers WHERE id = ?', [id]);
    return NextResponse.json({ ok: true, buyer });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
