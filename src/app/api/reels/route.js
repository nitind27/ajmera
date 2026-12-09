import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAdmin } from '@/lib/adminAuth';

export const dynamic = 'force-dynamic';

function parseReelUrl(rawUrl) {
  const url = String(rawUrl || '').trim();
  const igMatch = url.match(/instagram\.com\/(?:reel|reels|p|tv)\/([A-Za-z0-9_-]+)/i);
  if (igMatch) {
    return {
      platform: 'instagram',
      embedCode: igMatch[1],
      normalizedUrl: `https://www.instagram.com/reel/${igMatch[1]}/`,
    };
  }
  const ytMatch = url.match(/(?:youtube\.com\/(?:shorts\/|watch\?v=|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,20})/i);
  if (ytMatch) {
    return { platform: 'youtube', embedCode: ytMatch[1], normalizedUrl: url };
  }
  return null;
}

/** Strip raw emoji glyphs / variation selectors cleanly while keeping Hindi, Latin & symbols intact. */
function cleanReelTitle(raw) {
  return String(raw || '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0E\uFE0F]/gu, '')
    .replace(/\s*\|\s*$/, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 210);
}

/** Classify each synced reel into the best matching catalog category & wholesale rate. */
function inferReelMeta(title) {
  if (/lehenga|bridal|दुल्हन|लहंगा/i.test(title)) {
    return {
      category: 'Bridal Lehenga',
      slug: 'adhira-276-viscose-saree',
      productTitle: 'Designer Bridal Lehenga & Heavy Saree Set',
      priceLabel: '₹1,450 / Pc',
    };
  }
  if (/saree|साड़|सारी|silk|banarasi|patola|paithani|organza|bandhani/i.test(title)) {
    return {
      category: 'Sarees',
      slug: 'adhira-276-viscose-saree',
      productTitle: 'Surat Wholesale Designer Saree Catalog',
      priceLabel: '₹495 / Pc',
    };
  }
  if (/suit|kurti|dupatta|plazzo|सूट|कुर्ती/i.test(title)) {
    return {
      category: 'Suits & Kurtis',
      slug: 'adhira-276-viscose-saree',
      productTitle: 'Unstitched Ladies Suit & Kurti 4-Pc Set',
      priceLabel: '₹545 / Pc',
    };
  }
  if (/kids|बच्चों|baby|boys|girls|child/i.test(title)) {
    return {
      category: 'Kids & Ethnic',
      slug: 'adhira-276-viscose-saree',
      productTitle: 'Little Wings Kids & Ethnic Factory Lot',
      priceLabel: '₹265 / Pc',
    };
  }
  if (/factory|tour|surat|market|dispatch|wholesale|godown|manufacturer/i.test(title)) {
    return {
      category: 'Factory Tour',
      slug: 'adhira-276-viscose-saree',
      productTitle: 'Ajmera Surat Factory Direct Catalog',
      priceLabel: '₹395 / Pc',
    };
  }
  return {
    category: 'Business Guide',
    slug: 'adhira-276-viscose-saree',
    productTitle: 'Textile Retail & B2B Startup Starter Lot',
    priceLabel: '₹315 / Pc',
  };
}

/** Pull up to 5 pages (~125 reels) from Meta Instagram Graph API when token is set. */
async function syncIgGraphAll(igToken) {
  let nextUrl = `https://graph.instagram.com/me/media?fields=id,caption,media_type,thumbnail_url,media_url,permalink,timestamp&limit=25&access_token=${encodeURIComponent(igToken)}`;
  let syncedCount = 0;
  let pages = 0;

  while (nextUrl && pages < 5) {
    pages += 1;
    const igRes = await fetch(nextUrl, { signal: AbortSignal.timeout(9000) });
    if (!igRes.ok) {
      const errJson = await igRes.json().catch(() => ({}));
      throw new Error(
        errJson?.error?.message || `Instagram Graph API returned HTTP ${igRes.status}. Verify your IG token.`
      );
    }
    const igData = await igRes.json();
    for (const m of igData.data || []) {
      if (m.media_type !== 'VIDEO' && m.media_type !== 'REELS') continue;
      const parsed = parseReelUrl(m.permalink);
      const code = parsed?.embedCode || m.id;
      const title = cleanReelTitle(String(m.caption || 'Ajmera Fashion Instagram Reel').split('\n')[0]) || 'Ajmera Fashion Instagram Reel';
      const meta = inferReelMeta(title);
      const r = await query(
        `INSERT INTO insta_reels (
          title, category_tag, platform, reel_url, embed_code, poster_image, views_label, duration,
          product_slug, product_title, price_label, is_featured, display_order
        ) VALUES (?, ?, 'instagram', ?, ?, ?, 'IG Official', '0:45', ?, ?, ?, 1, 2)
        ON DUPLICATE KEY UPDATE
          title = VALUES(title),
          poster_image = COALESCE(NULLIF(VALUES(poster_image), ''), poster_image)`,
        [
          title,
          meta.category,
          m.permalink || `https://www.instagram.com/reel/${code}/`,
          code,
          m.thumbnail_url || '/images/products/af-saree-1.jpg',
          meta.slug,
          meta.productTitle,
          meta.priceLabel,
        ]
      );
      if (r.affectedRows > 0) syncedCount += 1;
    }
    nextUrl = igData?.paging?.next || '';
  }

  return syncedCount;
}

/** Pull all vertical Shorts (45+) directly from official Ajmera channel /shorts feed + RSS fallback. */
async function syncOfficialShortsAll(ytId) {
  const items = new Map();

  try {
    const htmlRes = await fetch(`https://www.youtube.com/channel/${encodeURIComponent(ytId)}/shorts`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      signal: AbortSignal.timeout(9000),
    });
    if (htmlRes.ok) {
      const html = await htmlRes.text();
      const match = html.match(/var ytInitialData = (\{[\s\S]*?\});<\/script>/);
      if (match) {
        const data = JSON.parse(match[1]);
        const walk = (node) => {
          if (!node || typeof node !== 'object') return;
          if (node.shortsLockupViewModel) {
            const s = node.shortsLockupViewModel;
            const vid = s?.onTap?.innertubeCommand?.reelWatchEndpoint?.videoId;
            const rawTitle = s?.overlayMetadata?.primaryText?.content;
            const viewsRaw = s?.overlayMetadata?.secondaryText?.content || '';
            if (vid && rawTitle && !items.has(vid)) {
              items.set(vid, {
                vid,
                title: cleanReelTitle(rawTitle) || 'Ajmera Fashion Official Reel',
                views: viewsRaw.replace(/\bviews\b/i, 'Views').trim() || 'Live Short',
              });
            }
          }
          for (const v of Object.values(node)) walk(v);
        };
        walk(data?.contents?.twoColumnBrowseResultsRenderer?.tabs || []);
      }
    }
  } catch {
    // Fall back gracefully to XML RSS below
  }

  try {
    const rssRes = await fetch(
      `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(ytId)}`,
      { signal: AbortSignal.timeout(8000) }
    );
    if (rssRes.ok) {
      const xml = await rssRes.text();
      const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map((m) => m[1]);
      for (const entry of entries) {
        const vidMatch = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/);
        const titleMatch = entry.match(/<media:title>([^<]+)<\/media:title>/);
        if (!vidMatch || !titleMatch) continue;
        const vid = vidMatch[1].trim();
        if (!items.has(vid)) {
          items.set(vid, {
            vid,
            title: cleanReelTitle(titleMatch[1].replace(/&amp;/g, '&')) || 'Ajmera Fashion Official Reel',
            views: 'Live Channel',
          });
        }
      }
    }
  } catch {
    // Ignore transient RSS errors if /shorts already succeeded
  }

  let syncedCount = 0;
  let order = 5;
  for (const item of items.values()) {
    const meta = inferReelMeta(item.title);
    const r = await query(
      `INSERT INTO insta_reels (
        title, category_tag, platform, reel_url, embed_code, poster_image, views_label, duration,
        product_slug, product_title, price_label, is_featured, display_order
      ) VALUES (?, ?, 'youtube', ?, ?, ?, ?, '0:52', ?, ?, ?, 1, ?)
      ON DUPLICATE KEY UPDATE
        views_label = IF(views_label IN ('New Reel', 'Live Channel', ''), VALUES(views_label), views_label),
        poster_image = COALESCE(NULLIF(poster_image, ''), VALUES(poster_image))`,
      [
        item.title,
        meta.category,
        `https://www.youtube.com/shorts/${item.vid}`,
        item.vid,
        `https://i.ytimg.com/vi/${item.vid}/hqdefault.jpg`,
        item.views,
        meta.slug,
        meta.productTitle,
        meta.priceLabel,
        order++,
      ]
    );
    if (r.affectedRows === 1) syncedCount += 1;
  }

  return syncedCount;
}

export async function GET() {
  try {
    const [reels, settingsRows] = await Promise.all([
      query('SELECT * FROM insta_reels ORDER BY is_featured DESC, display_order ASC, id DESC'),
      query("SELECT setting_key, setting_value FROM site_settings WHERE setting_group = 'social'"),
    ]);
    const map = {};
    for (const r of settingsRows) map[r.setting_key] = r.setting_value;
    return NextResponse.json({
      reels,
      total: reels.length,
      igHandle: map.ig_handle || '@ajmerafashion',
      igProfileUrl: map.ig_profile_url || 'https://www.instagram.com/ajmerafashion/',
      igTokenConfigured: Boolean(map.ig_access_token && map.ig_access_token.trim().length > 10),
      ytChannelId: map.yt_channel_id || 'UCX05ggNIYFyMKonA1JvGqxQ',
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;

    const body = await request.json();
    const { action } = body;

    if (action === 'add_reel') {
      const title = cleanReelTitle(body.title);
      const parsed = parseReelUrl(body.reel_url);
      if (!title || !parsed) {
        return NextResponse.json(
          { error: 'Provide a Reel Title and valid Instagram Reel URL (instagram.com/reel/...) or YouTube Shorts URL.' },
          { status: 400 }
        );
      }

      const defaultPoster =
        parsed.platform === 'youtube'
          ? `https://i.ytimg.com/vi/${parsed.embedCode}/hqdefault.jpg`
          : '/images/products/af-saree-1.jpg';

      await query(
        `INSERT INTO insta_reels (
          title, category_tag, platform, reel_url, embed_code, poster_image, views_label, duration,
          product_slug, product_title, price_label, is_featured, display_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1)
        ON DUPLICATE KEY UPDATE title = VALUES(title), category_tag = VALUES(category_tag), poster_image = VALUES(poster_image), product_slug = VALUES(product_slug), product_title = VALUES(product_title), price_label = VALUES(price_label)`,
        [
          title,
          String(body.category_tag || 'Sarees').trim(),
          parsed.platform,
          parsed.normalizedUrl,
          parsed.embedCode,
          String(body.poster_image || '').trim() || defaultPoster,
          String(body.views_label || 'New Reel').trim(),
          String(body.duration || '0:45').trim(),
          String(body.product_slug || 'adhira-276-viscose-saree').trim(),
          String(body.product_title || 'Ajmera Wholesale Saree Set').trim(),
          String(body.price_label || '₹395 / Pc').trim(),
        ]
      );

      const [reel] = await query('SELECT * FROM insta_reels WHERE embed_code = ? LIMIT 1', [parsed.embedCode]);
      return NextResponse.json({ ok: true, reel }, { status: 201 });
    }

    if (action === 'auto_sync') {
      if (typeof body.ig_access_token === 'string') {
        await query(
          "INSERT INTO site_settings (setting_key, setting_group, setting_value) VALUES ('ig_access_token', 'social', ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)",
          [body.ig_access_token.trim()]
        );
      }
      const settingsRows = await query("SELECT setting_key, setting_value FROM site_settings WHERE setting_group = 'social'");
      const map = {};
      for (const r of settingsRows) map[r.setting_key] = r.setting_value;

      const igToken = (body.ig_access_token ?? map.ig_access_token ?? '').trim();
      const ytId = map.yt_channel_id || 'UCX05ggNIYFyMKonA1JvGqxQ';
      let syncedCount = 0;
      let sourceUsed = '';

      if (igToken.length > 10) {
        try {
          syncedCount = await syncIgGraphAll(igToken);
          sourceUsed = 'Instagram Graph API (@ajmerafashion — Full Multi-Page Sync)';
        } catch (err) {
          return NextResponse.json({ error: err.message }, { status: 400 });
        }
      } else {
        syncedCount = await syncOfficialShortsAll(ytId);
        sourceUsed = 'Ajmera Official Live Vertical Feed (All Channel Shorts + RSS)';
      }

      const reels = await query('SELECT * FROM insta_reels ORDER BY is_featured DESC, display_order ASC, id DESC');
      return NextResponse.json({ ok: true, syncedCount, sourceUsed, total: reels.length, reels });
    }

    return NextResponse.json({ error: 'Unknown reels action.' }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get('id'));
    if (!id) return NextResponse.json({ error: 'Reel id required.' }, { status: 400 });
    await query('DELETE FROM insta_reels WHERE id = ?', [id]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
