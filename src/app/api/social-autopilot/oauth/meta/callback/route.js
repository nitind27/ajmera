import { NextResponse } from 'next/server';
import {
  consumeMetaOauthState,
  discoverAndSaveMetaAccounts,
  exchangeCodeForShortMetaToken,
  exchangeShortToLongMetaToken,
} from '@/lib/socialAutopilot';
import { resolveRequestOrigin } from '@/lib/siteUrl';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const origin = resolveRequestOrigin(req);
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
