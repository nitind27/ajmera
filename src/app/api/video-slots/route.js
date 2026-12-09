import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const date = (searchParams.get('date') || '').trim();
    if (!date) {
      const slots = await query('SELECT preferred_date, time_slot FROM video_slots WHERE status != "cancelled" ORDER BY id DESC LIMIT 40');
      return NextResponse.json({ booked: slots });
    }
    const rows = await query(
      'SELECT time_slot FROM video_slots WHERE preferred_date = ? AND status != "cancelled"',
      [date]
    );
    return NextResponse.json({ bookedSlots: rows.map((r) => r.time_slot) });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const fullName = String(body.full_name || '').trim();
    const phone = String(body.phone || '').trim();
    const city = String(body.city || '').trim();
    const preferredDate = String(body.preferred_date || '').trim();
    const timeSlot = String(body.time_slot || '').trim();
    const language = String(body.language || 'Hindi').trim();
    const categoryInterest = String(body.category_interest || 'Saree & Bridal').trim();

    if (!fullName || !phone || !preferredDate || !timeSlot) {
      return NextResponse.json({ error: 'Name, phone, date, and time slot are required.' }, { status: 400 });
    }

    const bookingCode = `VID-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    await query(
      `INSERT INTO video_slots (booking_code, full_name, phone, city, preferred_date, time_slot, language, category_interest, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'scheduled')`,
      [bookingCode, fullName, phone, city || 'India', preferredDate, timeSlot, language, categoryInterest]
    );

    return NextResponse.json({ ok: true, booking_code: bookingCode }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
