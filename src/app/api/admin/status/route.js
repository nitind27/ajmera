import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { logAdminAction, requireAdmin } from '@/lib/adminAuth';

const ALLOWED_TABLES = {
  wholesale_orders: ['submitted', 'proforma_sent', 'confirmed', 'dispatched'],
  enquiries: ['new', 'contacted', 'converted', 'archived'],
  franchise_applications: ['new', 'reviewing', 'approved', 'declined'],
  supplier_applications: ['new', 'reviewing', 'onboarded'],
};

export async function PATCH(request) {
  const { session, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const table = body.table;
    const id = Number(body.id);
    const status = body.status;

    if (!ALLOWED_TABLES[table]) {
      return NextResponse.json({ error: 'Invalid target table.' }, { status: 400 });
    }
    if (!id || !ALLOWED_TABLES[table].includes(status)) {
      return NextResponse.json({ error: 'Invalid ID or status value.' }, { status: 400 });
    }

    await query(`UPDATE ${table} SET status = ? WHERE id = ?`, [status, id]);
    await logAdminAction(session, `Status -> ${status}`, `${table} #${id}`);
    return NextResponse.json({ ok: true, table, id, status });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
