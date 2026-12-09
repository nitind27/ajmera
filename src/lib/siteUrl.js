export const PRODUCTION_SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://ajmera.codeatinfotech.com'
).replace(/\/$/, '');

/**
 * Resolves the active public origin for API routes and OAuth callbacks
 * across both localhost development and proxied production hosting.
 */
export function resolveRequestOrigin(req) {
  const rawHost = (req?.headers?.get('x-forwarded-host') || req?.headers?.get('host') || '')
    .split(',')[0]
    .trim();
  const rawProto = (req?.headers?.get('x-forwarded-proto') || '').split(',')[0].trim();

  if (rawHost && !/^127\.0\.0\.1(?::\d+)?$|^0\.0\.0\.0(?::\d+)?$/i.test(rawHost)) {
    const proto = rawProto || (/^localhost(?::\d+)?$/i.test(rawHost) ? 'http' : 'https');
    return `${proto}://${rawHost}`.replace(/\/$/, '');
  }

  const nextOrigin = req?.nextUrl?.origin || '';
  if (nextOrigin && !/^https?:\/\/(127\.0\.0\.1|0\.0\.0\.0)/i.test(nextOrigin)) {
    return nextOrigin.replace(/\/$/, '');
  }

  return PRODUCTION_SITE_URL;
}

export function getClientOrigin() {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return PRODUCTION_SITE_URL;
}
