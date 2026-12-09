import crypto from 'crypto';
import { cookies } from 'next/headers';
import { query } from './db';

const COOKIE_NAME = 'ajmera_adm_session';
const SECRET = process.env.ADMIN_SESSION_SECRET || 'ajmera-surat-enterprise-rbac-2026';

export function hashPasscode(plain) {
  return crypto.createHash('sha256').update(String(plain || '')).digest('hex');
}

function signPayload(payloadB64) {
  return crypto.createHmac('sha256', SECRET).update(payloadB64).digest('hex');
}

export function createSessionToken(user) {
  const payload = {
    id: user.id,
    username: user.username,
    full_name: user.full_name,
    role: user.role,
    exp: Date.now() + 1000 * 60 * 60 * 12, // 12 hours
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = signPayload(payloadB64);
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(token) {
  if (!token || !token.includes('.')) return null;
  const [payloadB64, sig] = token.split('.');
  const expected = signPayload(payloadB64);
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function getAdminSession() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    return verifySessionToken(token);
  } catch {
    return null;
  }
}

export async function logAdminAction(session, action, target = '') {
  try {
    await query(
      'INSERT INTO admin_activity_logs (actor_name, actor_role, action, target) VALUES (?, ?, ?, ?)',
      [session?.full_name || 'System', session?.role || 'super_admin', action, String(target || '').slice(0, 220)]
    );
  } catch (err) {
    console.error('Audit log skipped:', err.message);
  }
}

export async function requireAdmin(allowedRoles = null) {
  const session = await getAdminSession();
  if (!session) {
    return { errorResponse: Response.json({ error: 'Admin authentication required.' }, { status: 401 }) };
  }
  if (Array.isArray(allowedRoles) && !allowedRoles.includes(session.role)) {
    return { errorResponse: Response.json({ error: 'Insufficient role permissions.' }, { status: 403 }) };
  }
  return { session };
}

export const ADMIN_COOKIE_NAME = COOKIE_NAME;
