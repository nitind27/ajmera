import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { storeTikTokOauthState } from '@/lib/socialAutopilot';
import { resolveRequestOrigin } from '@/lib/siteUrl';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const clientKey = String(body.clientKey || process.env.TIKTOK_CLIENT_KEY || '').trim();
    const clientSecret = String(body.clientSecret || process.env.TIKTOK_CLIENT_SECRET || '').trim();

    if (!clientKey || !clientSecret) {
      return NextResponse.json(
        { ok: false, error: 'TikTok Client Key & Client Secret are required.' },
        { status: 400 }
      );
    }

    const origin = resolveRequestOrigin(req);
    const redirectUri = `${origin}/api/social-autopilot/oauth/tiktok/callback`;

    const state = crypto.randomUUID();
    storeTikTokOauthState(state, { clientKey, clientSecret, redirectUri });

    const authUrl = new URL('https://www.tiktok.com/v2/auth/authorize/');
    authUrl.searchParams.set('client_key', clientKey);
    authUrl.searchParams.set('scope', 'user.info.basic,video.publish');
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('redirect_uri', redirectUri);
    authUrl.searchParams.set('state', state);

    return NextResponse.json({
      ok: true,
      authUrl: authUrl.toString(),
      redirectUri,
      clientKeyUsed: clientKey,
    });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
