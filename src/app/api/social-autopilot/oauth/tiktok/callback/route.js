import { NextResponse } from 'next/server';
import {
  consumeTikTokOauthState,
  exchangeCodeAndSaveTikTokAccount,
} from '@/lib/socialAutopilot';
import { resolveRequestOrigin } from '@/lib/siteUrl';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const origin = resolveRequestOrigin(req);
  const backBase = `${origin}/social-autopilot`;

  try {
    const { searchParams } = req.nextUrl;
    const errParam = searchParams.get('error_description') || searchParams.get('error');
    if (errParam) {
      return NextResponse.redirect(`${backBase}?tab=accounts&tiktok_oauth=error&msg=${encodeURIComponent(errParam)}`);
    }

    const code = searchParams.get('code');
    const state = searchParams.get('state');
    if (!code || !state) {
      return NextResponse.redirect(
        `${backBase}?tab=accounts&tiktok_oauth=error&msg=${encodeURIComponent('Missing OAuth code or state from TikTok.')}`
      );
    }

    const pending = consumeTikTokOauthState(state);
    if (!pending) {
      return NextResponse.redirect(
        `${backBase}?tab=accounts&tiktok_oauth=error&msg=${encodeURIComponent('TikTok OAuth session expired. Click Authorize TikTok again.')}`
      );
    }

    const saved = await exchangeCodeAndSaveTikTokAccount({
      clientKey: pending.clientKey,
      clientSecret: pending.clientSecret,
      redirectUri: pending.redirectUri,
      code,
    });

    return NextResponse.redirect(
      `${backBase}?tab=accounts&tiktok_oauth=success&tt=${encodeURIComponent(`${saved.handle} (${saved.openId})`)}`
    );
  } catch (err) {
    return NextResponse.redirect(`${backBase}?tab=accounts&tiktok_oauth=error&msg=${encodeURIComponent(err.message)}`);
  }
}
