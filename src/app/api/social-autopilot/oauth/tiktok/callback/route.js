import { NextResponse } from 'next/server';
import {
  consumeTikTokOauthState,
  exchangeCodeAndSaveTikTokAccount,
} from '@/lib/socialAutopilot';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const hostHeader = req.headers.get('x-forwarded-host') || req.headers.get('host');
  const protoHeader = req.headers.get('x-forwarded-proto') || (req.nextUrl.protocol ? req.nextUrl.protocol.replace(':', '') : 'http');
  const origin = hostHeader ? `${protoHeader}://${hostHeader}` : req.nextUrl.origin;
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
