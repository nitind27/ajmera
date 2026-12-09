import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { hashPasscode, logAdminAction, requireAdmin } from '@/lib/adminAuth';

export async function POST(request) {
  const { session, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const { action } = body;

    if (action === 'add_store') {
      if (!['super_admin', 'franchise_head'].includes(session.role)) {
        return NextResponse.json({ error: 'Only Franchise Head or Super Admin can add stores.' }, { status: 403 });
      }
      const result = await query(
        `INSERT INTO showroom_stores (brand, store_name, city, state, address, phone, sqft, is_open)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
        [
          body.brand === 'Little Wings' ? 'Little Wings' : 'Ajmera Trends',
          String(body.store_name || '').trim(),
          String(body.city || '').trim(),
          String(body.state || '').trim(),
          String(body.address || '').trim(),
          String(body.phone || '+91-63521-77288').trim(),
          Math.max(200, Number(body.sqft) || 800),
        ]
      );
      const [store] = await query('SELECT * FROM showroom_stores WHERE id = ?', [result.insertId]);
      await logAdminAction(session, 'Added Showroom Store', `${store.brand}: ${store.store_name}`);
      return NextResponse.json({ ok: true, store }, { status: 201 });
    }

    if (action === 'create_admin_user') {
      if (session.role !== 'super_admin') {
        return NextResponse.json({ error: 'Super Admin privileges required.' }, { status: 403 });
      }
      const username = String(body.username || '').trim().toLowerCase();
      const password = String(body.password || '');
      const fullName = String(body.full_name || '').trim();
      const allowedRoles = ['super_admin', 'sales_manager', 'franchise_head', 'catalog_manager'];
      const role = allowedRoles.includes(body.role) ? body.role : 'sales_manager';

      if (!username || !password || !fullName) {
        return NextResponse.json({ error: 'Username, full name & password required.' }, { status: 400 });
      }
      const result = await query(
        `INSERT INTO admin_users (username, full_name, role, passcode_hash, is_active) VALUES (?, ?, ?, ?, 1)`,
        [username, fullName, role, hashPasscode(password)]
      );
      const [user] = await query(
        'SELECT id, username, full_name, role, is_active, created_at FROM admin_users WHERE id = ?',
        [result.insertId]
      );
      await logAdminAction(session, 'Created Admin Staff', `${username} (${role})`);
      return NextResponse.json({ ok: true, user }, { status: 201 });
    }

    return NextResponse.json({ error: 'Invalid enterprise action.' }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  const { session, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const { action } = body;

    if (action === 'update_dispatch') {
      const id = Number(body.id);
      const status = body.status;
      const partner = String(body.transport_partner || '').trim();
      const lrNumber = String(body.lr_number || '').trim();
      if (!id) return NextResponse.json({ error: 'Order ID required.' }, { status: 400 });

      await query(
        `UPDATE wholesale_orders
         SET status = ?, transport_partner = ?, lr_number = ?,
             dispatched_at = CASE WHEN ? = 'dispatched' AND dispatched_at IS NULL THEN NOW() ELSE dispatched_at END
         WHERE id = ?`,
        [status, partner || null, lrNumber || null, status, id]
      );
      const [order] = await query('SELECT * FROM wholesale_orders WHERE id = ?', [id]);
      await logAdminAction(session, 'Updated Dispatch / LR', `${order.quote_number} -> ${status} (${lrNumber || 'No LR'})`);
      return NextResponse.json({ ok: true, order });
    }

    if (action === 'log_followup') {
      const id = Number(body.id);
      await query('UPDATE wholesale_orders SET follow_up_count = follow_up_count + 1 WHERE id = ?', [id]);
      const [order] = await query('SELECT * FROM wholesale_orders WHERE id = ?', [id]);
      await logAdminAction(session, 'Logged Recovery Follow-Up', `${order.quote_number} (Count: ${order.follow_up_count})`);
      return NextResponse.json({ ok: true, order });
    }

    if (action === 'video_status') {
      const id = Number(body.id);
      const allowed = ['scheduled', 'completed', 'rescheduled', 'cancelled'];
      if (!allowed.includes(body.status)) return NextResponse.json({ error: 'Invalid video status.' }, { status: 400 });
      await query('UPDATE video_slots SET status = ? WHERE id = ?', [body.status, id]);
      await logAdminAction(session, 'Updated Video Slot', `#${id} -> ${body.status}`);
      return NextResponse.json({ ok: true, id, status: body.status });
    }

    if (action === 'sample_status') {
      const id = Number(body.id);
      const allowed = ['new', 'packed', 'dispatched', 'delivered'];
      if (!allowed.includes(body.status)) return NextResponse.json({ error: 'Invalid kit status.' }, { status: 400 });
      await query('UPDATE sample_box_requests SET status = ? WHERE id = ?', [body.status, id]);
      await logAdminAction(session, 'Updated Sample Kit', `#${id} -> ${body.status}`);
      return NextResponse.json({ ok: true, id, status: body.status });
    }

    if (action === 'toggle_store') {
      const id = Number(body.id);
      const nextOpen = body.is_open ? 1 : 0;
      await query('UPDATE showroom_stores SET is_open = ? WHERE id = ?', [nextOpen, id]);
      await logAdminAction(session, 'Toggled Store Status', `Store #${id} -> ${nextOpen ? 'Open' : 'Paused'}`);
      return NextResponse.json({ ok: true, id, is_open: nextOpen });
    }

    if (action === 'toggle_admin_user') {
      if (session.role !== 'super_admin') {
        return NextResponse.json({ error: 'Super Admin required.' }, { status: 403 });
      }
      const id = Number(body.id);
      if (id === session.id) return NextResponse.json({ error: 'Cannot disable active own user.' }, { status: 400 });
      const nextActive = body.is_active ? 1 : 0;
      await query('UPDATE admin_users SET is_active = ? WHERE id = ?', [nextActive, id]);
      await logAdminAction(session, 'Toggled Staff Account', `User #${id} -> ${nextActive ? 'Active' : 'Disabled'}`);
      return NextResponse.json({ ok: true, id, is_active: nextActive });
    }

    return NextResponse.json({ error: 'Unknown enterprise action.' }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  const { session, errorResponse } = await requireAdmin(['super_admin', 'franchise_head']);
  if (errorResponse) return errorResponse;
  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get('store_id'));
  if (!id) return NextResponse.json({ error: 'Store ID required.' }, { status: 400 });
  await query('DELETE FROM showroom_stores WHERE id = ?', [id]);
  await logAdminAction(session, 'Deleted Showroom Store', `Store #${id}`);
  return NextResponse.json({ ok: true, deletedId: id });
}
