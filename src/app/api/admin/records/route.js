import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAdmin } from '@/lib/adminAuth';

const ALLOWED_DELETE = [
  'wholesale_orders',
  'enquiries',
  'franchise_applications',
  'supplier_applications',
  'b2b_buyers',
];

export async function PATCH(request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;
  try {
    const body = await request.json();
    const { table, id } = body;
    const recordId = Number(id);
    if (!recordId) return NextResponse.json({ error: 'Invalid record ID.' }, { status: 400 });

    if (table === 'b2b_buyers') {
      const verified = body.is_verified ? 1 : 0;
      await query('UPDATE b2b_buyers SET is_verified = ? WHERE id = ?', [verified, recordId]);
      return NextResponse.json({ ok: true, table, id: recordId, is_verified: verified });
    }

    if (table === 'franchise_applications' && body.notes !== undefined) {
      await query('UPDATE franchise_applications SET notes = ? WHERE id = ?', [
        String(body.notes || ''),
        recordId,
      ]);
      return NextResponse.json({ ok: true, table, id: recordId });
    }

    if (table === 'wholesale_orders' && body.notes !== undefined) {
      await query('UPDATE wholesale_orders SET notes = ? WHERE id = ?', [
        String(body.notes || ''),
        recordId,
      ]);
      return NextResponse.json({ ok: true, table, id: recordId });
    }

    return NextResponse.json({ error: 'Unsupported record operation.' }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  const { errorResponse } = await requireAdmin(['super_admin', 'sales_manager', 'franchise_head']);
  if (errorResponse) return errorResponse;
  try {
    const { searchParams } = new URL(request.url);
    const table = searchParams.get('table');
    const id = Number(searchParams.get('id'));
    if (!ALLOWED_DELETE.includes(table) || !id) {
      return NextResponse.json({ error: 'Invalid table or record ID.' }, { status: 400 });
    }
    await query(`DELETE FROM ${table} WHERE id = ?`, [id]);
    return NextResponse.json({ ok: true, table, deletedId: id });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
