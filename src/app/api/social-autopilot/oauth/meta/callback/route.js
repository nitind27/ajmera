import { NextResponse } from 'next/server';
import {
  consumeMetaOauthState,
  discoverAndSaveMetaAccounts,
  exchangeCodeForShortMetaToken,
  exchangeShortToLongMetaToken,
} from '@/lib/socialAutopilot';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const hostHeader = req.headers.get('x-forwarded-host') || req.headers.get('host');
  const protoHeader = req.headers.get('x-forwarded-proto') || (req.nextUrl.protocol ? req.nextUrl.protocol.replace(':', '') : 'http');
  const origin = hostHeader ? `${protoHeader}://${hostHeader}` : req.nextUrl.origin;
  const backBase = `${origin}/social-autopilot`;

  try {
    const { searchParams } = req.nextUrl;
    const errorDesc = searchParams.get('error_description') || searchParams.get('error_message') || searchParams.get('error');
    if (errorDesc) {
      return NextResponse.redirect(`${backBase}?tab=accounts&oauth=error&msg=${encodeURIComponent(errorDesc)}`);
    }

    const code = searchParams.get('code');
    const state = searchParams.get('state');
    if (!code || !state) {
      return NextResponse.redirect(`${backBase}?tab=accounts&oauth=error&msg=${encodeURIComponent('Missing OAuth code or state from Meta callback.')}`);
    }

    const pending = consumeMetaOauthState(state);
    if (!pending) {
      return NextResponse.redirect(`${backBase}?tab=accounts&oauth=error&msg=${encodeURIComponent('OAuth session expired or invalid. Please retry Authorize Instagram.')}`);
    }

    const shortToken = await exchangeCodeForShortMetaToken({
      appId: pending.appId,
      appSecret: pending.appSecret,
      redirectUri: pending.redirectUri,
      code,
    });

    const { accessToken, expiresAtSql } = await exchangeShortToLongMetaToken({
      appId: pending.appId,
      appSecret: pending.appSecret,
      shortToken,
    });

    const summary = await discoverAndSaveMetaAccounts({
      longLivedToken: accessToken,
      expiresAtSql,
    });

    return NextResponse.redirect(
      `${backBase}?tab=accounts&oauth=success&ig=${encodeURIComponent(summary.instagramUsername || '')}&fb=${encodeURIComponent(summary.facebookPageName || '')}`
    );
  } catch (err) {
    return NextResponse.redirect(`${backBase}?tab=accounts&oauth=error&msg=${encodeURIComponent(err.message)}`);
  }
}
