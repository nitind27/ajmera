import { NextResponse } from 'next/server';
import { getSiteSettingsMap, saveSiteSettings } from '@/lib/siteSettings';
import { logAdminAction, requireAdmin } from '@/lib/adminAuth';

export async function GET() {
  try {
    const settings = await getSiteSettingsMap();
    return NextResponse.json({ ok: true, settings });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  const { session, errorResponse } = await requireAdmin(['super_admin', 'catalog_manager', 'franchise_head']);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const settings = await saveSiteSettings(body.settings || body);
    await logAdminAction(session, 'Updated Site/CMS Settings', 'site_settings');
    return NextResponse.json({ ok: true, settings });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
