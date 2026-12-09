import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { storeMetaOauthState } from '@/lib/socialAutopilot';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const appId = String(body.appId || process.env.META_APP_ID || '').trim();
    const appSecret = String(body.appSecret || process.env.META_APP_SECRET || '').trim();

    if (!appId || !appSecret) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Meta App ID and Meta App Secret are required to launch OAuth login.',
        },
        { status: 400 }
      );
    }

    const hostHeader = req.headers.get('x-forwarded-host') || req.headers.get('host');
    const protoHeader = req.headers.get('x-forwarded-proto') || (req.nextUrl.protocol ? req.nextUrl.protocol.replace(':', '') : 'http');
    const origin = hostHeader ? `${protoHeader}://${hostHeader}` : req.nextUrl.origin;
    const redirectUri = `${origin}/api/social-autopilot/oauth/meta/callback`;

    const state = crypto.randomUUID();
    storeMetaOauthState(state, { appId, appSecret, redirectUri });

    const authUrl = new URL('https://www.facebook.com/v21.0/dialog/oauth');
    authUrl.searchParams.set('client_id', appId);
    authUrl.searchParams.set('redirect_uri', redirectUri);
    authUrl.searchParams.set('state', state);
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set(
      'scope',
      'instagram_basic,instagram_content_publish,pages_show_list,pages_read_engagement,business_management'
    );

    return NextResponse.json({
      ok: true,
      authUrl: authUrl.toString(),
      redirectUri,
    });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
