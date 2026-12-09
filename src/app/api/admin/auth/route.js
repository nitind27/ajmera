import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import {
  ADMIN_COOKIE_NAME,
  createSessionToken,
  getAdminSession,
  hashPasscode,
  logAdminAction,
} from '@/lib/adminAuth';

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ authenticated: false, user: null });
  }
  return NextResponse.json({ authenticated: true, user: session });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const username = String(body.username || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!username || !password) {
      return NextResponse.json({ error: 'Username and passcode are required.' }, { status: 400 });
    }

    const passHash = hashPasscode(password);
    const rows = await query(
      'SELECT id, username, full_name, role, is_active FROM admin_users WHERE username = ? AND passcode_hash = ? AND is_active = 1 LIMIT 1',
      [username, passHash]
    );
    const user = rows[0];
    if (!user) {
      return NextResponse.json({ error: 'Invalid admin credentials or inactive account.' }, { status: 401 });
    }

    const token = createSessionToken(user);
    await logAdminAction(user, 'Admin Login', `${user.username} (${user.role})`);

    const res = NextResponse.json({ ok: true, user });
    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 12,
    });
    return res;
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE() {
  const session = await getAdminSession();
  if (session) {
    await logAdminAction(session, 'Admin Logout', session.username);
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE_NAME, '', { httpOnly: true, path: '/', maxAge: 0 });
  return res;
}
