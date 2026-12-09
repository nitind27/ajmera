import fs from 'fs';
import path from 'path';
import { query } from './db';
import { getVpsBridgeConfig, proxiedFetch } from './vpsProxy';
import { PRODUCTION_SITE_URL } from './siteUrl';

export const SOCIAL_PLATFORMS = [
  {
    key: 'instagram',
    name: 'Instagram Reels',
    shortLabel: 'Instagram',
    color: '#E1306C',
    accentBg: 'rgba(225, 48, 108, 0.14)',
    idLabel: 'IG Business User ID',
    tokenHint: 'Meta Graph Access Token (instagram_content_publish)',
    maxDurationSec: 90,
  },
  {
    key: 'facebook',
    name: 'Facebook Reels / Page',
    shortLabel: 'Facebook',
    color: '#1877F2',
    accentBg: 'rgba(24, 119, 242, 0.14)',
    idLabel: 'Facebook Page ID',
    tokenHint: 'Meta Page Access Token (pages_manage_posts, publish_video)',
    maxDurationSec: 90,
  },
  {
    key: 'youtube',
    name: 'YouTube Shorts',
    shortLabel: 'YouTube',
    color: '#FF0000',
    accentBg: 'rgba(255, 0, 0, 0.14)',
    idLabel: 'YouTube Channel ID',
    tokenHint: 'Google OAuth Access Token (youtube.upload scope)',
    maxDurationSec: 60,
  },
  {
    key: 'tiktok',
    name: 'TikTok Business',
    shortLabel: 'TikTok',
    color: '#00F2EA',
    accentBg: 'rgba(0, 242, 234, 0.12)',
    idLabel: 'TikTok Open ID / Creator ID',
    tokenHint: 'TikTok Content Posting OAuth Token (video.publish)',
    maxDurationSec: 180,
  },
];

export const VIDEO_UPLOAD_DIR = path.join(process.cwd(), '.data', 'social-videos');

const globalForAutopilot = globalThis;

export function ensureUploadDir() {
  if (!fs.existsSync(VIDEO_UPLOAD_DIR)) {
    fs.mkdirSync(VIDEO_UPLOAD_DIR, { recursive: true });
  }
  return VIDEO_UPLOAD_DIR;
}

export async function ensureSocialAutopilotTables() {
  if (globalForAutopilot.__ajmeraSocialSchemaReady) return;

  await query(`
    CREATE TABLE IF NOT EXISTS social_accounts (
      id INT AUTO_INCREMENT PRIMARY KEY,
      platform VARCHAR(32) NOT NULL UNIQUE,
      display_name VARCHAR(80) NOT NULL,
      account_handle VARCHAR(120) DEFAULT '',
      account_id VARCHAR(180) DEFAULT '',
      access_token TEXT,
      webhook_url VARCHAR(500) DEFAULT '',
      is_enabled TINYINT(1) DEFAULT 1,
      upload_mode VARCHAR(32) DEFAULT 'smart_queue',
      public_base_url VARCHAR(255) DEFAULT '',
      autopilot_enabled TINYINT(1) DEFAULT 1,
      last_verified_at DATETIME NULL,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS social_video_queue (
      id INT AUTO_INCREMENT PRIMARY KEY,
      batch_code VARCHAR(64) DEFAULT '',
      slot_order INT DEFAULT 1,
      title VARCHAR(255) NOT NULL,
      caption TEXT,
      hashtags TEXT,
      category_tag VARCHAR(80) DEFAULT 'Wholesale Reels',
      media_source VARCHAR(32) DEFAULT 'local_upload',
      file_name VARCHAR(255) DEFAULT '',
      file_path VARCHAR(500) DEFAULT '',
      media_url VARCHAR(600) NOT NULL,
      file_size_bytes BIGINT DEFAULT 0,
      target_platforms VARCHAR(255) NOT NULL DEFAULT '["instagram","facebook","youtube","tiktok"]',
      scheduled_at DATETIME NULL,
      status VARCHAR(32) NOT NULL DEFAULT 'draft',
      platform_results TEXT,
      attempts INT DEFAULT 0,
      last_error TEXT,
      published_at DATETIME NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_social_sched (status, scheduled_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS social_publish_logs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      video_id INT NOT NULL,
      video_title VARCHAR(255) NOT NULL,
      platform VARCHAR(32) NOT NULL,
      account_handle VARCHAR(120) DEFAULT '',
      dispatch_mode VARCHAR(32) DEFAULT 'smart_queue',
      status VARCHAR(32) NOT NULL,
      remote_post_id VARCHAR(180) DEFAULT '',
      message TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_social_logs_vid (video_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  // Ensure optional OAuth columns exist cleanly on existing installations
  for (const [colName, colDef] of [
    ['token_expires_at', 'DATETIME NULL'],
    ['refresh_token', 'TEXT'],
  ]) {
    const colRows = await query(
      `SELECT COLUMN_NAME FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'social_accounts' AND COLUMN_NAME = ?`,
      [colName]
    );
    if (!colRows || colRows.length === 0) {
      await query(`ALTER TABLE social_accounts ADD COLUMN ${colName} ${colDef}`);
    }
  }

  // Seed the 4 social platform configuration rows if missing
  for (const p of SOCIAL_PLATFORMS) {
    await query(
      `INSERT IGNORE INTO social_accounts (platform, display_name, account_handle, account_id, is_enabled, upload_mode, autopilot_enabled)
       VALUES (?, ?, ?, '', 1, 'smart_queue', 1)`,
      [p.key, p.name, p.key === 'instagram' ? '@ajmerafashion' : p.key === 'facebook' ? 'Ajmera Fashion Official' : p.key === 'youtube' ? '@AjmeraFashionSurat' : '@ajmerafashionglobal']
    );
  }

  globalForAutopilot.__ajmeraSocialSchemaReady = true;
}

export function maskSecret(token) {
  const s = String(token || '').trim();
  if (!s) return '';
  if (s.length <= 8) return '••••••••';
  return `${s.slice(0, 4)}••••••••${s.slice(-4)}`;
}

export function normalizeSocialAccountId(platform, rawId) {
  const raw = String(rawId || '').trim();
  if (!raw) return '';
  if (/^https?:\/\//i.test(raw)) {
    try {
      const u = new URL(raw);
      const qId = u.searchParams.get('id');
      if (qId && /^\d+$/.test(qId.trim())) return qId.trim();
      const parts = u.pathname.split('/').filter(Boolean);
      if (platform === 'youtube') {
        const chIdx = parts.findIndex((p) => p === 'channel');
        if (chIdx >= 0 && parts[chIdx + 1]) return parts[chIdx + 1];
      }
      if (parts.length > 0 && parts[0] !== 'profile.php') {
        return parts[0].replace(/^@/, '');
      }
    } catch {
      // Fallback to raw string
    }
  }
  return raw;
}

export function safeJsonParse(raw, fallback) {
  try {
    if (!raw) return fallback;
    return typeof raw === 'string' ? JSON.parse(raw) : raw;
  } catch {
    return fallback;
  }
}

export function formatSqlDateTime(input) {
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) return null;
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function buildAiCaptionForFilename(rawName, category = 'Wholesale Reels', slotNum = 1, durationSec = 0) {
  const cleaned = String(rawName || `Reel ${slotNum}`)
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const title = cleaned.length > 2 ? cleaned.charAt(0).toUpperCase() + cleaned.slice(1) : `Ajmera Drop #${slotNum}`;
  const haystack = `${title} ${category}`.toLowerCase();
  const durTag = durationSec > 0 && durationSec <= 60 ? '#Shorts #ReelsIndia' : '#TrendingVideo #FullShowcase';

  if (/(jewel|necklace|bangle|ring|gold|kundan|diamond|earring|jhumka)/.test(haystack)) {
    return {
      title,
      caption: `${title} ✨ | Latest Trending Bridal & Festive Jewellery Collection! DM or WhatsApp +91 98250 11223 for direct wholesale catalogue, bulk pricing & instant dispatch.`,
      hashtags: `#JewelleryCollection #BridalJewellery #ImitationJewellery #KundanJewellery #SuratJewellery #WholesaleJewellery ${durTag}`.trim(),
    };
  }
  if (/(lehenga|bridal|dulhan|zardozi|wedding wear)/.test(haystack)) {
    return {
      title,
      caption: `${title} 👑 | Royal Bridal & Wedding Lehenga Couture direct from Surat Factory! Up to 12% Bulk Slab Off • Live Video Selection available Worldwide.`,
      hashtags: `#BridalLehenga #DulhanLehenga #WeddingCouture #SuratLehengaFactory #DesignerLehenga #AjmeraFashion ${durTag}`.trim(),
    };
  }
  if (/(saree|silk|banarasi|patola|organza|kanjivaram|paithani)/.test(haystack)) {
    return {
      title,
      caption: `${title} 🪷 | Pure Surat Factory Silk & Wedding Saree Rates! 6% & 12% Bulk Slab Discounts on set orders + Pan-India & Export Dispatch.`,
      hashtags: `#SuratSareeWholesale #WeddingSaree #BanarasiSilk #SareeBusiness #TextileMarketSurat #AjmeraFashion ${durTag}`.trim(),
    };
  }
  if (/(kurti|suit|cord|plazo|dress|gown|ethnic|boutique)/.test(haystack)) {
    return {
      title,
      caption: `${title} ✨ | Boutique-Ready Festive Kurtis & Ethnic Sets direct from Ajmera Surat! Start your boutique business with high-margin fresh sets.`,
      hashtags: `#KurtiWholesale #SuratKurtiFactory #BoutiqueCollection #EthnicWearIndia #LadiesSuitWholesale #AjmeraFashion ${durTag}`.trim(),
    };
  }
  if (/(kid|child|baby|boy|girl|little wings)/.test(haystack)) {
    return {
      title,
      caption: `${title} 🧸 | Little Wings 0–15 Yrs Premium Kidswear Showcase! 40+ Subcategories • 35%–42% Retail Profit Margin • 0% Franchise Royalty.`,
      hashtags: `#LittleWings #KidswearWholesale #KidsEthnicWear #ZeroRoyaltyFranchise #KidswearIndia #AjmeraFashion ${durTag}`.trim(),
    };
  }
  if (/(ad|promo|offer|discount|business|shop|franchise|motivat|profit|export|surat|factory)/.test(haystack)) {
    return {
      title,
      caption: `${title} 🚀 | Direct Factory Pricing, Zero Middlemen & High Margin B2B Growth! Book your live Surat Video Selection on +91 98250 11223.`,
      hashtags: `#AjmeraFashion #BusinessGrowthIndia #SuratWholesale #DirectFactory #TextileEntrepreneur #FranchiseOpportunity ${durTag}`.trim(),
    };
  }

  return {
    title,
    caption: `${title} | Direct Surat Factory Collection • High Margin Wholesale & Global Dispatch! DM or WhatsApp +91 98250 11223 for full catalog.`,
    hashtags: `#AjmeraFashion #SuratWholesale #TrendingReels #B2BApparel #EthnicWear #WholesaleMarket ${durTag}`.trim(),
  };
}

async function fetchWithTimeout(url, options, timeoutMs = 20000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function tiktokFetch(url, options = {}, timeoutMs = 30000) {
  const vps = await getVpsBridgeConfig();
  if (vps.enabled && vps.proxyUrl) {
    return proxiedFetch(url, options, vps.proxyUrl, timeoutMs);
  }
  return fetchWithTimeout(url, options, timeoutMs);
}

export async function dispatchVideoToPlatform(video, account, globalPublicBaseUrl = '') {
  const platform = account.platform;
  const handle = account.account_handle || platform;
  const captionFull = `${video.title}\n\n${video.caption || ''}\n\n${video.hashtags || ''}`.trim();
  const token = String(account.access_token || '').trim();
  const accountId = normalizeSocialAccountId(platform, account.account_id);
  const webhookUrl = String(account.webhook_url || '').trim();
  const baseUrl = String(globalPublicBaseUrl || account.public_base_url || PRODUCTION_SITE_URL).trim().replace(/\/$/, '');
  const fullMediaUrl = /^https?:\/\//i.test(video.media_url)
    ? video.media_url
    : baseUrl
      ? `${baseUrl}${video.media_url.startsWith('/') ? '' : '/'}${video.media_url}`
      : video.media_url;

  // 1. Optional Custom Webhook Relay (Zapier / Make / n8n / Custom Social Bridge)
  if (account.upload_mode === 'webhook_relay' || (webhookUrl && /^https?:\/\//i.test(webhookUrl))) {
    if (!webhookUrl || !/^https?:\/\//i.test(webhookUrl)) {
      return {
        status: 'failed',
        mode: 'webhook_relay',
        remotePostId: '',
        message: `${handle} Webhook mode mein hai par valid Webhook URL missing hai.`,
      };
    }
    try {
      const res = await fetchWithTimeout(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'ajmera-social-autopilot',
          platform,
          accountHandle: handle,
          accountId,
          videoId: video.id,
          title: video.title,
          caption: captionFull,
          mediaUrl: fullMediaUrl,
          scheduledAt: video.scheduled_at,
        }),
      });
      const bodyText = await res.text();
      if (!res.ok) {
        return {
          status: 'failed',
          mode: 'webhook_relay',
          remotePostId: '',
          message: `Webhook HTTP ${res.status}: ${bodyText.slice(0, 180)}`,
        };
      }
      return {
        status: 'published',
        mode: 'webhook_relay',
        remotePostId: `WH-${platform.toUpperCase()}-${Date.now().toString().slice(-6)}`,
        message: `Dispatched to ${handle} via Webhook Relay (${res.status}).`,
      };
    } catch (err) {
      return {
        status: 'failed',
        mode: 'webhook_relay',
        remotePostId: '',
        message: `Webhook error: ${err.message}`,
      };
    }
  }

  // 2. Live Official Platform API Push (when OAuth / Graph Token + ID are configured)
  const hasAnyToken = Boolean(token || (platform === 'tiktok' && account.refresh_token));
  if (account.upload_mode === 'live_api') {
    if (!hasAnyToken) {
      return {
        status: 'failed',
        mode: 'live_api',
        remotePostId: '',
        message: `${handle} (${platform.toUpperCase()}) ka OAuth Token missing hai — 4 Social Channels tab mein Token connect karein (bina token real upload nahi hota).`,
      };
    }
    if (platform === 'youtube') {
      try {
        if (!video.file_path || !fs.existsSync(video.file_path)) {
          return {
            status: 'failed',
            mode: 'live_api',
            remotePostId: '',
            message: 'YouTube Data API requires a local uploaded video file on disk to stream bytes.',
          };
        }
        const fileStat = fs.statSync(video.file_path);
        const initRes = await fetchWithTimeout(
          'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json; charset=UTF-8',
              'X-Upload-Content-Length': String(fileStat.size),
              'X-Upload-Content-Type': 'video/mp4',
            },
            body: JSON.stringify({
              snippet: {
                title: `${video.title} #Shorts`.slice(0, 95),
                description: captionFull.slice(0, 4800),
                categoryId: '26',
              },
              status: { privacyStatus: 'public', selfDeclaredMadeForKids: false },
            }),
          }
        );
        if (!initRes.ok) {
          const errTxt = await initRes.text();
          return {
            status: 'failed',
            mode: 'live_api',
            remotePostId: '',
            message: `YouTube API (${initRes.status}): ${errTxt.slice(0, 200)}`,
          };
        }
        const uploadLocation = initRes.headers.get('location');
        const bytes = fs.readFileSync(video.file_path);
        const putRes = await fetchWithTimeout(
          uploadLocation,
          {
            method: 'PUT',
            headers: { 'Content-Type': 'video/mp4', 'Content-Length': String(bytes.length) },
            body: bytes,
          },
          60000
        );
        const ytJson = await putRes.json().catch(() => ({}));
        if (!putRes.ok) {
          return {
            status: 'failed',
            mode: 'live_api',
            remotePostId: '',
            message: `YouTube upload failed (${putRes.status}): ${JSON.stringify(ytJson).slice(0, 180)}`,
          };
        }
        return {
          status: 'published',
          mode: 'live_api',
          remotePostId: ytJson.id || `YT-${Date.now()}`,
          message: `Published Live to YouTube Shorts (${handle}) • Video ID: ${ytJson.id || 'OK'}`,
        };
      } catch (err) {
        return { status: 'failed', mode: 'live_api', remotePostId: '', message: `YouTube API exception: ${err.message}` };
      }
    }

    if (platform === 'instagram') {
      if (!accountId) {
        return { status: 'failed', mode: 'live_api', remotePostId: '', message: 'Missing IG Business Account ID.' };
      }
      const hasLocalVideo = Boolean(video.file_path && fs.existsSync(video.file_path));
      if (!hasLocalVideo && !/^https:\/\//i.test(fullMediaUrl)) {
        return {
          status: 'failed',
          mode: 'live_api',
          remotePostId: '',
          message: 'Upload a local .mp4 video file from PC (or enter a public HTTPS Origin) for Instagram Reels live upload.',
        };
      }
      try {
        let creationId = '';
        if (hasLocalVideo && !/^https:\/\//i.test(fullMediaUrl)) {
          // Meta Resumable Reels Upload directly from localhost PC!
          const initRes = await fetchWithTimeout(
            `https://graph.facebook.com/v21.0/${encodeURIComponent(accountId)}/media`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                media_type: 'REELS',
                upload_type: 'resumable',
                caption: captionFull.slice(0, 2200),
                access_token: token,
              }),
            }
          );
          const initData = await initRes.json().catch(() => ({}));
          if (!initRes.ok || !initData.id || !initData.uri) {
            return {
              status: 'failed',
              mode: 'live_api',
              remotePostId: '',
              message: `Instagram Resumable Init Error: ${initData?.error?.message || JSON.stringify(initData).slice(0, 180)}`,
            };
          }
          creationId = initData.id;
          const bytes = fs.readFileSync(video.file_path);
          const upRes = await fetchWithTimeout(
            initData.uri,
            {
              method: 'POST',
              headers: {
                Authorization: `OAuth ${token}`,
                offset: '0',
                file_size: String(bytes.length),
                'Content-Type': 'application/octet-stream',
              },
              body: bytes,
            },
            60000
          );
          if (!upRes.ok) {
            const uTxt = await upRes.text().catch(() => '');
            return {
              status: 'failed',
              mode: 'live_api',
              remotePostId: creationId,
              message: `Instagram Binary Upload Error (${upRes.status}): ${uTxt.slice(0, 180)}`,
            };
          }
        } else {
          const containerRes = await fetchWithTimeout(
            `https://graph.facebook.com/v21.0/${encodeURIComponent(accountId)}/media`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                media_type: 'REELS',
                video_url: fullMediaUrl,
                caption: captionFull.slice(0, 2200),
                access_token: token,
              }),
            }
          );
          const cData = await containerRes.json().catch(() => ({}));
          if (!containerRes.ok || !cData.id) {
            return {
              status: 'failed',
              mode: 'live_api',
              remotePostId: '',
              message: `Instagram Graph Error: ${cData?.error?.message || JSON.stringify(cData).slice(0, 180)}`,
            };
          }
          creationId = cData.id;
        }

        // Brief wait for Meta container processing before media_publish
        await new Promise((r) => setTimeout(r, 3500));
        const pubRes = await fetchWithTimeout(
          `https://graph.facebook.com/v21.0/${encodeURIComponent(accountId)}/media_publish`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ creation_id: creationId, access_token: token }),
          }
        );
        const pData = await pubRes.json().catch(() => ({}));
        if (!pubRes.ok) {
          return {
            status: 'failed',
            mode: 'live_api',
            remotePostId: creationId,
            message: `Instagram Container ${creationId} uploaded; publish error: ${pData?.error?.message || JSON.stringify(pData).slice(0, 180)}`,
          };
        }
        return {
          status: 'published',
          mode: 'live_api',
          remotePostId: pData.id || creationId,
          message: `Published Live Reel to Instagram (${handle}) • Media ID: ${pData.id || creationId}`,
        };
      } catch (err) {
        return { status: 'failed', mode: 'live_api', remotePostId: '', message: `Instagram exception: ${err.message}` };
      }
    }

    if (platform === 'facebook') {
      if (!accountId) {
        return { status: 'failed', mode: 'live_api', remotePostId: '', message: 'Missing Facebook Page ID.' };
      }
      const hasLocalVideo = Boolean(video.file_path && fs.existsSync(video.file_path));
      if (!hasLocalVideo && /youtube\.com|youtu\.be/i.test(fullMediaUrl)) {
        return {
          status: 'failed',
          mode: 'live_api',
          remotePostId: '',
          message: 'YouTube webpage URL cannot upload directly to Facebook — upload a local .mp4 video file from your PC instead.',
        };
      }
      if (!hasLocalVideo && !/^https:\/\//i.test(fullMediaUrl)) {
        return {
          status: 'failed',
          mode: 'live_api',
          remotePostId: '',
          message: 'Upload a local .mp4 video file from your PC (or set a public HTTPS .mp4 link) for Facebook live upload.',
        };
      }
      try {
        // Auto-resolve Page Access Token in case the saved token is a User Access Token
        let fbUploadToken = token;
        try {
          const pageTkRes = await fetchWithTimeout(
            `https://graph.facebook.com/v21.0/${encodeURIComponent(accountId)}?fields=access_token&access_token=${encodeURIComponent(token)}`,
            { method: 'GET' },
            8000
          );
          const pageTkJson = await pageTkRes.json().catch(() => ({}));
          if (pageTkRes.ok && pageTkJson?.access_token) {
            fbUploadToken = String(pageTkJson.access_token);
          }
        } catch {
          // Keep original token if already a Page Access Token
        }

        let fbRes;
        if (hasLocalVideo) {
          // Direct multipart upload to Facebook Graph Video API straight from localhost!
          const bytes = fs.readFileSync(video.file_path);
          const fd = new FormData();
          fd.append('source', new Blob([bytes], { type: 'video/mp4' }), video.file_name || 'ajmera_reel.mp4');
          fd.append('title', String(video.title || 'Ajmera Fashion Reel').slice(0, 200));
          fd.append('description', captionFull);
          fd.append('access_token', fbUploadToken);
          fbRes = await fetchWithTimeout(
            `https://graph-video.facebook.com/v21.0/${encodeURIComponent(accountId)}/videos`,
            { method: 'POST', body: fd },
            90000
          );
        } else {
          fbRes = await fetchWithTimeout(
            `https://graph-video.facebook.com/v21.0/${encodeURIComponent(accountId)}/videos`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                file_url: fullMediaUrl,
                title: video.title,
                description: captionFull,
                access_token: fbUploadToken,
              }),
            },
            60000
          );
        }
        const fbData = await fbRes.json().catch(() => ({}));
        if (!fbRes.ok || !fbData.id) {
          const rawErr = fbData?.error?.message || JSON.stringify(fbData).slice(0, 200);
          let friendly = `Facebook Graph Error: ${rawErr}`;
          if (fbData?.error?.code === 190 || /session has expired/i.test(rawErr)) {
            friendly = `Facebook Token Expired (1-hr token khatam ho gaya)! "4 Social Channels" tab mein naya fresh Token paste karein — ya Meta App ID + Secret dalkar Permanent Page Token banayein. (${rawErr})`;
          } else if (fbData?.error?.code === 100 || /not allowed for this call/i.test(rawErr)) {
            friendly = `Facebook Error (#100): "${accountId}" ek Personal Profile/Global ID hai — Meta API sirf Facebook PAGE ID par video post karta hai. "4 Social Channels" tab mein "Find Page IDs" click karke apna Facebook Page select karein (${rawErr})`;
          }
          return {
            status: 'failed',
            mode: 'live_api',
            remotePostId: '',
            message: friendly,
          };
        }
        return {
          status: 'published',
          mode: 'live_api',
          remotePostId: fbData.id,
          message: `Published LIVE on Facebook (${handle}) • Post ID: ${fbData.id} • https://facebook.com/${fbData.id}`,
        };
      } catch (err) {
        return { status: 'failed', mode: 'live_api', remotePostId: '', message: `Facebook exception: ${err.message}` };
      }
    }

    if (platform === 'tiktok') {
      const hasLocalVideo = Boolean(video.file_path && fs.existsSync(video.file_path));
      if (!hasLocalVideo && !/^https:\/\//i.test(fullMediaUrl)) {
        return {
          status: 'failed',
          mode: 'live_api',
          remotePostId: '',
          message: 'Upload a local .mp4 video file from PC (or configure HTTPS Public Origin) for TikTok live upload.',
        };
      }
      try {
        const activeToken = await refreshTikTokAccessTokenIfNeeded(account);
        const initTikTok = async (sourceInfo) => {
          for (const privacy of ['PUBLIC_TO_EVERYONE', 'SELF_ONLY']) {
            const res = await tiktokFetch(
              'https://open.tiktokapis.com/v2/post/publish/video/init/',
              {
                method: 'POST',
                headers: {
                  Authorization: `Bearer ${activeToken}`,
                  'Content-Type': 'application/json; charset=UTF-8',
                },
                body: JSON.stringify({
                  post_info: { title: captionFull.slice(0, 150), privacy_level: privacy },
                  source_info: sourceInfo,
                }),
              }
            );
            const json = await res.json().catch(() => ({}));
            const code = String(json?.error?.code || '');
            if (privacy === 'PUBLIC_TO_EVERYONE' && code === 'unaudited_client_can_only_post_to_private_accounts') {
              continue; // Retry automatically in private/draft mode for unaudited TikTok developer apps
            }
            return { res, json, privacy };
          }
          return { res: null, json: {}, privacy: 'SELF_ONLY' };
        };

        if (hasLocalVideo && !/^https:\/\//i.test(fullMediaUrl)) {
          const bytes = fs.readFileSync(video.file_path);
          const { res: initRes, json: initData, privacy } = await initTikTok({
            source: 'FILE_UPLOAD',
            video_size: bytes.length,
            chunk_size: bytes.length,
            total_chunk_count: 1,
          });
          const uploadUrl = initData?.data?.upload_url;
          const pubId = initData?.data?.publish_id || '';
          if (!initRes?.ok || !uploadUrl || (initData?.error?.code && initData.error.code !== 'ok')) {
            return {
              status: 'failed',
              mode: 'live_api',
              remotePostId: '',
              message: `TikTok Init Error: ${initData?.error?.message || JSON.stringify(initData).slice(0, 180)}`,
            };
          }
          const putRes = await tiktokFetch(
            uploadUrl,
            {
              method: 'PUT',
              headers: {
                'Content-Type': 'video/mp4',
                'Content-Length': String(bytes.length),
                'Content-Range': `bytes 0-${bytes.length - 1}/${bytes.length}`,
              },
              body: bytes,
            },
            90000
          );
          if (!putRes.ok) {
            return {
              status: 'failed',
              mode: 'live_api',
              remotePostId: pubId,
              message: `TikTok Binary PUT failed (HTTP ${putRes.status}).`,
            };
          }
          return {
            status: 'published',
            mode: 'live_api',
            remotePostId: pubId || `TT-${Date.now()}`,
            message: `Published LIVE to TikTok (${handle}, ${privacy === 'SELF_ONLY' ? 'Private/Unaudited App Mode' : 'Public'}) • ID: ${pubId || 'OK'}`,
          };
        }

        const { res: ttRes, json: ttData, privacy } = await initTikTok({ source: 'PULL_FROM_URL', video_url: fullMediaUrl });
        if (!ttRes?.ok || (ttData?.error?.code && ttData.error.code !== 'ok')) {
          return {
            status: 'failed',
            mode: 'live_api',
            remotePostId: '',
            message: `TikTok API Error: ${ttData?.error?.message || JSON.stringify(ttData).slice(0, 180)}`,
          };
        }
        const pubId = ttData?.data?.publish_id || `TT-${Date.now()}`;
        return {
          status: 'published',
          mode: 'live_api',
          remotePostId: pubId,
          message: `Published LIVE to TikTok (${handle}, ${privacy === 'SELF_ONLY' ? 'Private/Unaudited App Mode' : 'Public'}) • ID: ${pubId}`,
        };
      } catch (err) {
        return { status: 'failed', mode: 'live_api', remotePostId: '', message: `TikTok exception: ${err.message}` };
      }
    }
  }

  // 3. No live token / webhook configured — never mark fake Published!
  return {
    status: 'failed',
    mode: 'smart_queue',
    remotePostId: '',
    message: `${handle} (${platform.toUpperCase()}) par OAuth Token / Live API connect nahi hai — 4 Social Channels mein connect karein.`,
  };
}

export async function processDueSocialVideos({ forceVideoId = null, ignorePause = false } = {}) {
  await ensureSocialAutopilotTables();
  if (globalForAutopilot.__ajmeraSocialBusy) {
    return { processed: 0, busy: true };
  }
  globalForAutopilot.__ajmeraSocialBusy = true;

  try {
    const accounts = await query('SELECT * FROM social_accounts ORDER BY id ASC');
    const autopilotEnabled = accounts.some((a) => Number(a.autopilot_enabled) === 1);
    const publicBaseUrl = accounts.find((a) => a.public_base_url)?.public_base_url || '';

    if (!autopilotEnabled && !ignorePause && !forceVideoId) {
      return { processed: 0, paused: true };
    }

    const dueVideos = forceVideoId
      ? await query('SELECT * FROM social_video_queue WHERE id = ? LIMIT 1', [Number(forceVideoId)])
      : await query(
          `SELECT * FROM social_video_queue
           WHERE status = 'scheduled' AND scheduled_at IS NOT NULL AND scheduled_at <= NOW()
           ORDER BY scheduled_at ASC, slot_order ASC, id ASC
           LIMIT 5`
        );

    let processed = 0;

    for (const v of dueVideos) {
      // Atomic claim to prevent concurrent double execution
      const claim = forceVideoId
        ? await query("UPDATE social_video_queue SET status = 'uploading', attempts = attempts + 1 WHERE id = ? AND status != 'uploading'", [v.id])
        : await query("UPDATE social_video_queue SET status = 'uploading', attempts = attempts + 1 WHERE id = ? AND status = 'scheduled'", [v.id]);

      if (!claim || claim.affectedRows === 0) continue;

      const selectedPlatforms = safeJsonParse(v.target_platforms, ['instagram', 'facebook', 'youtube', 'tiktok']);
      const resultsMap = safeJsonParse(v.platform_results, {});
      let okCount = 0;
      let failCount = 0;
      const errors = [];

      for (const pKey of selectedPlatforms) {
        const acct = accounts.find((a) => a.platform === pKey);
        if (!acct || Number(acct.is_enabled) !== 1) {
          resultsMap[pKey] = {
            status: 'skipped',
            mode: 'disabled',
            message: 'Channel disabled or unconfigured in Connected IDs.',
            at: new Date().toISOString(),
          };
          continue;
        }

        const res = await dispatchVideoToPlatform(v, acct, publicBaseUrl);
        resultsMap[pKey] = {
          status: res.status,
          mode: res.mode,
          remotePostId: res.remotePostId,
          message: res.message,
          at: new Date().toISOString(),
        };

        await query(
          `INSERT INTO social_publish_logs (video_id, video_title, platform, account_handle, dispatch_mode, status, remote_post_id, message)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [v.id, v.title, pKey, acct.account_handle || '', res.mode, res.status, res.remotePostId || '', res.message]
        );

        if (res.status === 'published') okCount += 1;
        else {
          failCount += 1;
          errors.push(`${pKey}: ${res.message}`);
        }
      }

      if (okCount === 0 && failCount === 0) {
        errors.push('Koi enabled channel selected nahi hai — 4 Social Channels mein channel enable karein.');
      }

      const finalStatus =
        failCount === 0 && okCount > 0
          ? 'published'
          : okCount > 0 && failCount > 0
            ? 'partial'
            : 'failed';

      await query(
        `UPDATE social_video_queue
         SET status = ?, platform_results = ?, last_error = ?, published_at = CASE WHEN ? IN ('published', 'partial') THEN NOW() ELSE published_at END
         WHERE id = ?`,
        [finalStatus, JSON.stringify(resultsMap), errors.join(' | '), finalStatus, v.id]
      );
      processed += 1;
    }

    return { processed };
  } finally {
    globalForAutopilot.__ajmeraSocialBusy = false;
  }
}

export function ensureSocialSchedulerRunning() {
  if (!globalForAutopilot.__ajmeraSocialTimer) {
    globalForAutopilot.__ajmeraSocialTimer = setInterval(() => {
      processDueSocialVideos().catch(() => {});
    }, 5000);
    if (typeof globalForAutopilot.__ajmeraSocialTimer.unref === 'function') {
      globalForAutopilot.__ajmeraSocialTimer.unref();
    }
  }
}

export async function fetchSocialAutopilotBootstrap() {
  await ensureSocialAutopilotTables();
  ensureSocialSchedulerRunning();

  const [rawAccounts, queueRows, logRows] = await Promise.all([
    query('SELECT * FROM social_accounts ORDER BY id ASC'),
    query(
      `SELECT * FROM social_video_queue
       ORDER BY
         CASE
           WHEN status = 'uploading' THEN 0
           WHEN status = 'scheduled' THEN 1
           WHEN status = 'failed' THEN 2
           WHEN status = 'partial' THEN 3
           WHEN status = 'draft' THEN 4
           ELSE 5
         END ASC,
         CASE WHEN status IN ('scheduled', 'uploading') THEN COALESCE(scheduled_at, created_at) END ASC,
         id DESC
       LIMIT 250`
    ),
    query('SELECT * FROM social_publish_logs ORDER BY id DESC LIMIT 100'),
  ]);

  const accounts = rawAccounts.map((a) => ({
    id: a.id,
    platform: a.platform,
    display_name: a.display_name,
    account_handle: a.account_handle || '',
    account_id: a.account_id || '',
    has_token: Boolean(a.access_token && String(a.access_token).trim().length > 0),
    masked_token: maskSecret(a.access_token),
    webhook_url: a.webhook_url || '',
    is_enabled: Number(a.is_enabled) === 1,
    upload_mode: a.upload_mode || 'smart_queue',
    public_base_url: a.public_base_url || '',
    autopilot_enabled: Number(a.autopilot_enabled) === 1,
    last_verified_at: a.last_verified_at,
    token_expires_at: a.token_expires_at,
    has_refresh_token: Boolean(a.refresh_token && String(a.refresh_token).trim().length > 0),
  }));

  const queue = queueRows.map((q) => ({
    ...q,
    target_platforms: safeJsonParse(q.target_platforms, ['instagram', 'facebook', 'youtube', 'tiktok']),
    platform_results: safeJsonParse(q.platform_results, {}),
  }));

  const stats = {
    total: queue.length,
    scheduled: queue.filter((q) => q.status === 'scheduled').length,
    published: queue.filter((q) => q.status === 'published' || q.status === 'partial').length,
    draft: queue.filter((q) => q.status === 'draft' || q.status === 'paused').length,
    failed: queue.filter((q) => q.status === 'failed').length,
    uploading: queue.filter((q) => q.status === 'uploading').length,
    autopilotEnabled: accounts.some((a) => a.autopilot_enabled),
    publicBaseUrl: accounts.find((a) => a.public_base_url)?.public_base_url || PRODUCTION_SITE_URL,
  };

  const vpsRaw = await getVpsBridgeConfig();
  const vpsBridge = {
    enabled: vpsRaw.enabled,
    label: vpsRaw.label,
    maskedUrl: vpsRaw.maskedUrl,
    hasProxyUrl: vpsRaw.hasProxyUrl,
    updatedAt: vpsRaw.updatedAt,
  };

  return { accounts, queue, logs: logRows, stats, vpsBridge };
}

// ---------- Meta / Instagram 60-Day OAuth & Token Exchange Helpers ----------

export function storeMetaOauthState(state, payload) {
  if (!globalForAutopilot.__ajmeraMetaOauthStates) {
    globalForAutopilot.__ajmeraMetaOauthStates = new Map();
  }
  const now = Date.now();
  for (const [k, v] of globalForAutopilot.__ajmeraMetaOauthStates.entries()) {
    if (now - v.createdAt > 15 * 60000) {
      globalForAutopilot.__ajmeraMetaOauthStates.delete(k);
    }
  }
  globalForAutopilot.__ajmeraMetaOauthStates.set(state, { ...payload, createdAt: now });
}

export function consumeMetaOauthState(state) {
  if (!globalForAutopilot.__ajmeraMetaOauthStates) return null;
  const entry = globalForAutopilot.__ajmeraMetaOauthStates.get(state) || null;
  if (entry) globalForAutopilot.__ajmeraMetaOauthStates.delete(state);
  return entry;
}

export async function exchangeCodeForShortMetaToken({ appId, appSecret, redirectUri, code }) {
  const url = new URL('https://graph.facebook.com/v21.0/oauth/access_token');
  url.searchParams.set('client_id', appId);
  url.searchParams.set('client_secret', appSecret);
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('code', code);

  const res = await fetchWithTimeout(url.toString(), { method: 'GET' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) {
    throw new Error(data?.error?.message || `Code exchange failed (${res.status})`);
  }
  return data.access_token;
}

export async function exchangeShortToLongMetaToken({ appId, appSecret, shortToken }) {
  const cleanToken = String(shortToken || '').trim();
  if (!cleanToken) throw new Error('Access token is required');
  if (!appId || !appSecret) {
    // No App ID/Secret provided -> keep short token cleanly (approx 1-2h or whatever Meta issued)
    return { accessToken: cleanToken, expiresAtSql: null, isLongLived: false };
  }
  const url = new URL('https://graph.facebook.com/v21.0/oauth/access_token');
  url.searchParams.set('grant_type', 'fb_exchange_token');
  url.searchParams.set('client_id', appId);
  url.searchParams.set('client_secret', appSecret);
  url.searchParams.set('fb_exchange_token', cleanToken);

  const res = await fetchWithTimeout(url.toString(), { method: 'GET' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) {
    throw new Error(data?.error?.message || `Long-lived exchange failed (${res.status})`);
  }
  const expiresSec = Number(data.expires_in || 60 * 86400);
  const expiresAtSql = formatSqlDateTime(new Date(Date.now() + expiresSec * 1000));
  return { accessToken: data.access_token, expiresAtSql, isLongLived: true };
}

export async function discoverAndSaveMetaAccounts({ longLivedToken, expiresAtSql = null }) {
  await ensureSocialAutopilotTables();
  const url = new URL('https://graph.facebook.com/v21.0/me/accounts');
  url.searchParams.set('fields', 'id,name,access_token,instagram_business_account{id,username,profile_picture_url}');
  url.searchParams.set('access_token', longLivedToken);

  const res = await fetchWithTimeout(url.toString(), { method: 'GET' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error) {
    throw new Error(data?.error?.message || `Meta /me/accounts lookup failed (${res.status})`);
  }

  const pages = Array.isArray(data.data) ? data.data : [];
  if (pages.length === 0) {
    throw new Error(
      'No Facebook Page found on this account. Connect your Instagram Professional account to a Facebook Page in Meta Business Suite first.'
    );
  }

  const pageWithIg = pages.find((p) => p.instagram_business_account?.id) || pages[0];
  const fbPageId = String(pageWithIg.id || '');
  const fbPageName = String(pageWithIg.name || 'Facebook Page');
  const fbPageToken = String(pageWithIg.access_token || longLivedToken);
  const igObj = pageWithIg.instagram_business_account || null;

  await query(
    `UPDATE social_accounts
     SET account_handle = ?, account_id = ?, access_token = ?, upload_mode = 'live_api', is_enabled = 1, last_verified_at = NOW(), token_expires_at = ?
     WHERE platform = 'facebook'`,
    [fbPageName, fbPageId, fbPageToken, expiresAtSql]
  );

  if (igObj?.id) {
    const igHandle = igObj.username ? `@${igObj.username.replace(/^@/, '')}` : fbPageName;
    await query(
      `UPDATE social_accounts
       SET account_handle = ?, account_id = ?, access_token = ?, upload_mode = 'live_api', is_enabled = 1, last_verified_at = NOW(), token_expires_at = ?
       WHERE platform = 'instagram'`,
      [igHandle, String(igObj.id), longLivedToken, expiresAtSql]
    );
  }

  return {
    facebookPageId: fbPageId,
    facebookPageName: fbPageName,
    instagramAccountId: igObj?.id || null,
    instagramUsername: igObj?.username ? `@${igObj.username}` : null,
    pagesFound: pages.length,
  };
}

export async function verifyInstagramLiveToken({ platform = 'instagram' }) {
  await ensureSocialAutopilotTables();
  const rows = await query('SELECT * FROM social_accounts WHERE platform = ? LIMIT 1', [platform]);
  const acct = rows[0];
  if (!acct || !acct.access_token) {
    throw new Error('No access token saved for this channel yet.');
  }
  const targetId = String(acct.account_id || 'me').trim() || 'me';
  const fields = platform === 'instagram' ? 'id,username,followers_count,media_count' : 'id,name';
  const url = `https://graph.facebook.com/v21.0/${encodeURIComponent(targetId)}?fields=${fields}&access_token=${encodeURIComponent(acct.access_token)}`;
  const res = await fetchWithTimeout(url, { method: 'GET' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error) {
    throw new Error(data?.error?.message || `Graph verify error (${res.status})`);
  }
  await query('UPDATE social_accounts SET last_verified_at = NOW() WHERE platform = ?', [platform]);
  return data;
}

export async function inspectMetaTokenAndPages({ platform = 'facebook', overrideToken = '' } = {}) {
  await ensureSocialAutopilotTables();
  let token = String(overrideToken || '').trim();
  if (!token) {
    const rows = await query('SELECT access_token FROM social_accounts WHERE platform = ? LIMIT 1', [platform]);
    token = String(rows[0]?.access_token || '').trim();
  }
  if (!token) {
    const fallbackRows = await query(
      "SELECT access_token FROM social_accounts WHERE platform IN ('facebook','instagram') AND access_token IS NOT NULL AND access_token != '' LIMIT 1"
    );
    token = String(fallbackRows[0]?.access_token || '').trim();
  }
  if (!token) {
    throw new Error('Pehle Access Token paste & Save karein.');
  }

  const [meRes, permRes, acctRes] = await Promise.all([
    fetchWithTimeout(`https://graph.facebook.com/v21.0/me?fields=id,name,category,instagram_business_account{id,username}&access_token=${encodeURIComponent(token)}`, { method: 'GET' }),
    fetchWithTimeout(`https://graph.facebook.com/v21.0/me/permissions?access_token=${encodeURIComponent(token)}`, { method: 'GET' }),
    fetchWithTimeout(
      `https://graph.facebook.com/v21.0/me/accounts?fields=id,name,category,access_token,instagram_business_account{id,username}&access_token=${encodeURIComponent(token)}`,
      { method: 'GET' }
    ),
  ]);

  const meData = await meRes.json().catch(() => ({}));
  const permData = await permRes.json().catch(() => ({}));
  const acctData = await acctRes.json().catch(() => ({}));

  if (meData.error) {
    throw new Error(meData.error.message || 'Token invalid or expired.');
  }

  const permissions = Array.isArray(permData.data) ? permData.data : [];
  let pages = Array.isArray(acctData.data)
    ? acctData.data.map((p) => ({
        id: String(p.id),
        name: String(p.name || 'Facebook Page'),
        category: String(p.category || 'Page'),
        hasPageToken: Boolean(p.access_token),
        pageToken: p.access_token || '',
        instagramId: p.instagram_business_account?.id ? String(p.instagram_business_account.id) : '',
        instagramUsername: p.instagram_business_account?.username ? `@${p.instagram_business_account.username}` : '',
      }))
    : [];

  // If user pasted a Page Access Token directly, /me already IS the Facebook Page (and /me/accounts won't return a list)
  if (pages.length === 0 && meData.id && meData.category) {
    pages = [
      {
        id: String(meData.id),
        name: String(meData.name || 'Facebook Page'),
        category: String(meData.category),
        hasPageToken: true,
        pageToken: token,
        instagramId: meData.instagram_business_account?.id ? String(meData.instagram_business_account.id) : '',
        instagramUsername: meData.instagram_business_account?.username ? `@${meData.instagram_business_account.username}` : '',
      },
    ];
  }

  return {
    me: { id: String(meData.id || ''), name: String(meData.name || '') },
    permissions,
    pages,
    accountsError: acctData?.error?.message || '',
  };
}

export async function deleteVideoWithRemoteSync(videoId) {
  await ensureSocialAutopilotTables();
  const id = Number(videoId);
  const rows = await query('SELECT * FROM social_video_queue WHERE id = ? LIMIT 1', [id]);
  const video = rows[0];
  if (!video) return { deleted: false, remoteDeleted: [], remoteUnsupported: [], remoteWarnings: [] };

  const accounts = await query('SELECT * FROM social_accounts');
  const resultsMap = safeJsonParse(video.platform_results, {});
  const remoteDeleted = [];
  const remoteUnsupported = [];
  const remoteWarnings = [];

  for (const [pKey, res] of Object.entries(resultsMap || {})) {
    if (!res || res.status !== 'published' || res.mode !== 'live_api' || !res.remotePostId) continue;
    const acct = accounts.find((a) => a.platform === pKey);
    const token = String(acct?.access_token || '').trim();
    if (!token) continue;

    if (pKey === 'facebook') {
      try {
        let fbToken = token;
        const acctId = normalizeSocialAccountId('facebook', acct.account_id);
        if (acctId) {
          const pRes = await fetchWithTimeout(
            `https://graph.facebook.com/v21.0/${encodeURIComponent(acctId)}?fields=access_token&access_token=${encodeURIComponent(token)}`,
            { method: 'GET' },
            6000
          ).catch(() => null);
          const pJson = pRes ? await pRes.json().catch(() => ({})) : {};
          if (pJson?.access_token) fbToken = String(pJson.access_token);
        }
        const delRes = await fetchWithTimeout(
          `https://graph.facebook.com/v21.0/${encodeURIComponent(res.remotePostId)}?access_token=${encodeURIComponent(fbToken)}`,
          { method: 'DELETE' },
          12000
        );
        const delJson = await delRes.json().catch(() => ({}));
        if (delRes.ok && (delJson.success === true || !delJson.error)) {
          remoteDeleted.push(`Facebook (${res.remotePostId})`);
        } else {
          remoteWarnings.push(`Facebook delete: ${delJson?.error?.message || `HTTP ${delRes.status}`}`);
        }
      } catch (err) {
        remoteWarnings.push(`Facebook delete error: ${err.message}`);
      }
    } else if (pKey === 'youtube') {
      try {
        const ytRes = await fetchWithTimeout(
          `https://www.googleapis.com/youtube/v3/videos?id=${encodeURIComponent(res.remotePostId)}`,
          { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } },
          12000
        );
        if (ytRes.ok || ytRes.status === 204) {
          remoteDeleted.push(`YouTube (${res.remotePostId})`);
        } else {
          const yErr = await ytRes.text().catch(() => '');
          remoteWarnings.push(`YouTube delete (${ytRes.status}): ${yErr.slice(0, 120)}`);
        }
      } catch (err) {
        remoteWarnings.push(`YouTube delete error: ${err.message}`);
      }
    } else if (pKey === 'instagram' || pKey === 'tiktok') {
      remoteUnsupported.push(pKey.toUpperCase());
    }
  }

  if (video.file_path && fs.existsSync(video.file_path)) {
    try {
      fs.unlinkSync(video.file_path);
    } catch {
      // Ignore disk unlink error
    }
  }

  await query('DELETE FROM social_publish_logs WHERE video_id = ?', [id]);
  await query('DELETE FROM social_video_queue WHERE id = ?', [id]);
  return { deleted: true, remoteDeleted, remoteUnsupported, remoteWarnings };
}

// ---------- TikTok v2 OAuth Token & Open ID Helpers ----------

export function storeTikTokOauthState(state, payload) {
  if (!globalForAutopilot.__ajmeraTikTokOauthStates) {
    globalForAutopilot.__ajmeraTikTokOauthStates = new Map();
  }
  const now = Date.now();
  for (const [k, v] of globalForAutopilot.__ajmeraTikTokOauthStates.entries()) {
    if (now - v.createdAt > 15 * 60000) {
      globalForAutopilot.__ajmeraTikTokOauthStates.delete(k);
    }
  }
  globalForAutopilot.__ajmeraTikTokOauthStates.set(state, { ...payload, createdAt: now });
}

export function consumeTikTokOauthState(state) {
  if (!globalForAutopilot.__ajmeraTikTokOauthStates) return null;
  const entry = globalForAutopilot.__ajmeraTikTokOauthStates.get(state) || null;
  if (entry) globalForAutopilot.__ajmeraTikTokOauthStates.delete(state);
  return entry;
}

async function saveTikTokTokenPayload(tokData, fallbackHandle = '@ajmerafashionglobal') {
  const accessToken = String(tokData.access_token || '').trim();
  const refreshToken = String(tokData.refresh_token || '').trim();
  const openId = String(tokData.open_id || '').trim();
  const expiresSec = Number(tokData.expires_in || 86400);
  const expiresAtSql = formatSqlDateTime(new Date(Date.now() + expiresSec * 1000));

  let handle = fallbackHandle || '@ajmerafashionglobal';
  try {
    const uRes = await tiktokFetch(
      'https://open.tiktokapis.com/v2/user/info/?fields=open_id,display_name,username',
      { method: 'GET', headers: { Authorization: `Bearer ${accessToken}` } },
      10000
    );
    const uData = await uRes.json().catch(() => ({}));
    const u = uData?.data?.user;
    if (u?.username) handle = `@${String(u.username).replace(/^@/, '')}`;
    else if (u?.display_name) handle = String(u.display_name);
  } catch {
    // Keep fallback handle if user.info.basic omitted
  }

  await query(
    `UPDATE social_accounts
     SET account_handle = ?,
         account_id = CASE WHEN ? != '' THEN ? ELSE account_id END,
         access_token = ?,
         refresh_token = CASE WHEN ? != '' THEN ? ELSE refresh_token END,
         upload_mode = 'live_api',
         is_enabled = 1,
         last_verified_at = NOW(),
         token_expires_at = ?
     WHERE platform = 'tiktok'`,
    [handle, openId, openId, accessToken, refreshToken, refreshToken, expiresAtSql]
  );

  return { accessToken, openId, handle, expiresAtSql, hasRefreshToken: Boolean(refreshToken) };
}

export async function refreshTikTokAccessTokenIfNeeded(account) {
  const currentToken = String(account?.access_token || '').trim();
  const refreshToken = String(account?.refresh_token || '').trim();
  const expMs = account?.token_expires_at ? new Date(account.token_expires_at).getTime() : 0;
  const needsRefresh = !currentToken || (expMs > 0 && expMs - Date.now() < 10 * 60000);
  if (!needsRefresh || !refreshToken) return currentToken;

  const clientKey = String(process.env.TIKTOK_CLIENT_KEY || '').trim();
  const clientSecret = String(process.env.TIKTOK_CLIENT_SECRET || '').trim();
  if (!clientKey || !clientSecret) return currentToken;

  try {
    const res = await tiktokFetch('https://open.tiktokapis.com/v2/oauth/token/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_key: clientKey,
        client_secret: clientSecret,
        grant_type: 'refresh_token',
        refresh_token: refreshToken,
      }).toString(),
    });
    const tokData = await res.json().catch(() => ({}));
    if (res.ok && tokData.access_token) {
      const saved = await saveTikTokTokenPayload(tokData, account?.account_handle || '@ajmerafashionglobal');
      return saved.accessToken;
    }
  } catch {
    // Fall back to existing token if transient refresh error occurs
  }
  return currentToken;
}

export async function exchangeCodeAndSaveTikTokAccount({ clientKey, clientSecret, redirectUri, code }) {
  await ensureSocialAutopilotTables();
  const body = new URLSearchParams({
    client_key: clientKey,
    client_secret: clientSecret,
    code,
    grant_type: 'authorization_code',
    redirect_uri: redirectUri,
  });

  const tokRes = await tiktokFetch('https://open.tiktokapis.com/v2/oauth/token/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });
  const tokData = await tokRes.json().catch(() => ({}));
  if (!tokRes.ok || !tokData.access_token) {
    throw new Error(tokData?.error_description || tokData?.error || `TikTok token exchange failed (${tokRes.status})`);
  }

  return saveTikTokTokenPayload(tokData, '@ajmerafashionglobal');
}
