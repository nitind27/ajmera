import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import {
  buildAiCaptionForFilename,
  deleteVideoWithRemoteSync,
  discoverAndSaveMetaAccounts,
  ensureSocialAutopilotTables,
  exchangeCodeAndSaveTikTokAccount,
  exchangeShortToLongMetaToken,
  fetchSocialAutopilotBootstrap,
  formatSqlDateTime,
  inspectMetaTokenAndPages,
  normalizeSocialAccountId,
  processDueSocialVideos,
  verifyInstagramLiveToken,
} from '@/lib/socialAutopilot';
import { diagnoseTikTokNetwork, launchIsolatedVpsBrowser, saveVpsBridgeConfig } from '@/lib/vpsProxy';
import { resolveRequestOrigin } from '@/lib/siteUrl';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await ensureSocialAutopilotTables();
    await processDueSocialVideos();
    const data = await fetchSocialAutopilotBootstrap();
    return NextResponse.json({
      ok: true,
      serverNow: new Date().toISOString(),
      ...data,
    });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    await ensureSocialAutopilotTables();
    const body = await req.json();
    const action = String(body?.action || '').trim();

    if (action === 'save_account') {
      const platform = String(body.platform || '').trim();
      if (!['instagram', 'facebook', 'youtube', 'tiktok'].includes(platform)) {
        return NextResponse.json({ ok: false, error: 'Unsupported platform' }, { status: 400 });
      }
      const handle = String(body.account_handle || '').trim();
      const accountId = normalizeSocialAccountId(platform, body.account_id);
      const webhookUrl = String(body.webhook_url || '').trim();
      let uploadMode = ['live_api', 'webhook_relay', 'smart_queue'].includes(body.upload_mode)
        ? body.upload_mode
        : 'smart_queue';
      const isEnabled = body.is_enabled === false || body.is_enabled === 0 ? 0 : 1;
      const newToken = typeof body.access_token === 'string' ? body.access_token.trim() : '';

      // Automatically promote to Live Official API when pasting a real OAuth token unless webhook_relay is selected
      if (newToken && !newToken.includes('••••') && uploadMode === 'smart_queue') {
        uploadMode = 'live_api';
      }
      if (webhookUrl && /^https?:\/\//i.test(webhookUrl) && uploadMode === 'smart_queue') {
        uploadMode = 'webhook_relay';
      }

      if (newToken && !newToken.includes('••••')) {
        await query(
          `UPDATE social_accounts
           SET account_handle = ?, account_id = ?, access_token = ?, webhook_url = ?, upload_mode = ?, is_enabled = ?, last_verified_at = NOW()
           WHERE platform = ?`,
          [handle, accountId, newToken, webhookUrl, uploadMode, isEnabled, platform]
        );
      } else if (body.clear_token === true) {
        await query(
          `UPDATE social_accounts
           SET account_handle = ?, account_id = ?, access_token = '', webhook_url = ?, upload_mode = ?, is_enabled = ?
           WHERE platform = ?`,
          [handle, accountId, webhookUrl, uploadMode, isEnabled, platform]
        );
      } else {
        await query(
          `UPDATE social_accounts
           SET account_handle = ?, account_id = ?, webhook_url = ?, upload_mode = ?, is_enabled = ?, last_verified_at = NOW()
           WHERE platform = ?`,
          [handle, accountId, webhookUrl, uploadMode, isEnabled, platform]
        );
      }

      const data = await fetchSocialAutopilotBootstrap();
      return NextResponse.json({ ok: true, message: `Saved ${platform} credentials.`, ...data });
    }

    if (action === 'update_global_settings') {
      const enabled = body.autopilot_enabled ? 1 : 0;
      const publicBaseUrl = String(body.public_base_url || '').trim().replace(/\/$/, '');
      await query('UPDATE social_accounts SET autopilot_enabled = ?, public_base_url = ?', [enabled, publicBaseUrl]);
      const data = await fetchSocialAutopilotBootstrap();
      return NextResponse.json({
        ok: true,
        message: enabled ? 'Autopilot Agent ACTIVE' : 'Autopilot Agent PAUSED',
        ...data,
      });
    }

    if (action === 'batch_schedule') {
      const scope = body.scope === 'all_pending' ? 'all_pending' : 'draft_only';
      const intervalMinutes = Math.max(1, Number(body.intervalMinutes || 120));
      const startDateRaw = body.startAt ? new Date(body.startAt) : new Date(Date.now() + 2 * 60000);
      let cursor = Number.isNaN(startDateRaw.getTime()) ? new Date(Date.now() + 2 * 60000) : startDateRaw;
      const startHour = Number(body.activeWindowStartHour ?? 0);
      const endHour = Number(body.activeWindowEndHour ?? 23);
      const targetPlatforms = Array.isArray(body.targetPlatforms) && body.targetPlatforms.length > 0
        ? JSON.stringify(body.targetPlatforms)
        : null;

      const rows = await query(
        scope === 'all_pending'
          ? "SELECT id FROM social_video_queue WHERE status IN ('draft', 'scheduled', 'paused', 'failed') ORDER BY slot_order ASC, id ASC"
          : "SELECT id FROM social_video_queue WHERE status = 'draft' ORDER BY slot_order ASC, id ASC"
      );

      let slot = 1;
      for (const r of rows) {
        // Respect daily publishing window (e.g. 09:00 to 22:00) if narrowed from 0..23
        if (startHour > 0 || endHour < 23) {
          let guard = 0;
          while ((cursor.getHours() < startHour || cursor.getHours() > endHour) && guard < 48) {
            cursor = new Date(cursor.getTime() + 30 * 60000);
            guard += 1;
          }
        }
        const sqlDt = formatSqlDateTime(cursor);
        if (targetPlatforms) {
          await query(
            "UPDATE social_video_queue SET scheduled_at = ?, slot_order = ?, target_platforms = ?, status = 'scheduled' WHERE id = ?",
            [sqlDt, slot, targetPlatforms, r.id]
          );
        } else {
          await query(
            "UPDATE social_video_queue SET scheduled_at = ?, slot_order = ?, status = 'scheduled' WHERE id = ?",
            [sqlDt, slot, r.id]
          );
        }
        slot += 1;
        cursor = new Date(cursor.getTime() + intervalMinutes * 60000);
      }

      const data = await fetchSocialAutopilotBootstrap();
      return NextResponse.json({
        ok: true,
        scheduledCount: rows.length,
        message: `Auto-scheduled ${rows.length} videos across systematic time slots!`,
        ...data,
      });
    }

    if (action === 'update_video') {
      const id = Number(body.id);
      if (!id) return NextResponse.json({ ok: false, error: 'Missing video id' }, { status: 400 });
      const title = String(body.title || '').trim();
      const caption = String(body.caption || '').trim();
      const hashtags = String(body.hashtags || '').trim();
      const categoryTag = String(body.category_tag || 'Wholesale Reels').trim();
      const status = ['draft', 'scheduled', 'paused', 'published', 'failed'].includes(body.status)
        ? body.status
        : 'scheduled';
      const targetPlatforms = JSON.stringify(
        Array.isArray(body.target_platforms) && body.target_platforms.length > 0
          ? body.target_platforms
          : ['instagram', 'facebook', 'youtube', 'tiktok']
      );
      const scheduledSql = body.scheduled_at ? formatSqlDateTime(body.scheduled_at) : null;

      await query(
        `UPDATE social_video_queue
         SET title = ?, caption = ?, hashtags = ?, category_tag = ?, target_platforms = ?, scheduled_at = ?, status = ?
         WHERE id = ?`,
        [title, caption, hashtags, categoryTag, targetPlatforms, scheduledSql, status, id]
      );

      const data = await fetchSocialAutopilotBootstrap();
      return NextResponse.json({ ok: true, message: 'Video slot updated.', ...data });
    }

    if (action === 'add_url_videos') {
      const items = Array.isArray(body.items) ? body.items : [];
      if (items.length === 0) {
        return NextResponse.json({ ok: false, error: 'Provide at least 1 video URL item' }, { status: 400 });
      }
      const maxRow = await query('SELECT COALESCE(MAX(slot_order), 0) AS max_slot FROM social_video_queue');
      let nextSlot = Number(maxRow[0]?.max_slot || 0) + 1;
      const batchCode = `URL-${Date.now().toString().slice(-6)}`;

      for (const item of items.slice(0, 100)) {
        const mediaUrl = String(item.media_url || '').trim();
        if (!mediaUrl) continue;
        const title = String(item.title || `Ajmera Reel #${nextSlot}`).trim();
        const caption = String(item.caption || `${title} | Direct Surat Factory Wholesale Rates.`).trim();
        const hashtags = String(item.hashtags || '#AjmeraFashion #SuratWholesale #SareeReels #B2BApparel').trim();
        const categoryTag = String(item.category_tag || 'Wholesale Reels').trim();
        const platforms = JSON.stringify(
          Array.isArray(item.target_platforms) && item.target_platforms.length > 0
            ? item.target_platforms
            : ['instagram', 'facebook', 'youtube', 'tiktok']
        );
        const schedSql = item.scheduled_at ? formatSqlDateTime(item.scheduled_at) : null;
        const status = schedSql ? 'scheduled' : 'draft';

        await query(
          `INSERT INTO social_video_queue
           (batch_code, slot_order, title, caption, hashtags, category_tag, media_source, file_name, file_path, media_url, file_size_bytes, target_platforms, scheduled_at, status)
           VALUES (?, ?, ?, ?, ?, ?, 'remote_url', ?, '', ?, 0, ?, ?, ?)`,
          [batchCode, nextSlot, title, caption, hashtags, categoryTag, title, mediaUrl, platforms, schedSql, status]
        );
        nextSlot += 1;
      }

      const data = await fetchSocialAutopilotBootstrap();
      return NextResponse.json({ ok: true, message: `Added ${items.length} video item(s) to queue.`, ...data });
    }

    if (action === 'upload_now') {
      const id = Number(body.id);
      if (!id) return NextResponse.json({ ok: false, error: 'Missing video id' }, { status: 400 });
      if (Array.isArray(body.targetPlatforms) && body.targetPlatforms.length > 0) {
        await query('UPDATE social_video_queue SET target_platforms = ? WHERE id = ?', [
          JSON.stringify(body.targetPlatforms),
          id,
        ]);
      }
      const res = await processDueSocialVideos({ forceVideoId: id, ignorePause: true });
      const data = await fetchSocialAutopilotBootstrap();
      const updatedItem = (data.queue || []).find((q) => q.id === id);
      const hasError = !updatedItem || updatedItem.status !== 'published' || Boolean(updatedItem.last_error);
      const msg = hasError
        ? updatedItem?.last_error || `Upload failed (${updatedItem?.status || 'failed'})`
        : `Uploaded LIVE "${updatedItem?.title || 'Video'}"!`;
      return NextResponse.json({
        ok: true,
        hasError,
        itemStatus: updatedItem?.status || '',
        message: msg,
        ...res,
        ...data,
      });
    }

    if (action === 'toggle_video_platform') {
      const id = Number(body.id);
      const platform = String(body.platform || '').trim();
      if (!id || !['instagram', 'facebook', 'youtube', 'tiktok'].includes(platform)) {
        return NextResponse.json({ ok: false, error: 'Invalid video or platform' }, { status: 400 });
      }
      const rows = await query('SELECT target_platforms FROM social_video_queue WHERE id = ? LIMIT 1', [id]);
      if (!rows[0]) return NextResponse.json({ ok: false, error: 'Video not found' }, { status: 404 });
      let list = [];
      try {
        list = JSON.parse(rows[0].target_platforms || '[]');
      } catch {
        list = [];
      }
      if (!Array.isArray(list)) list = [];
      if (list.includes(platform)) {
        if (list.length > 1) list = list.filter((p) => p !== platform);
      } else {
        list.push(platform);
      }
      await query('UPDATE social_video_queue SET target_platforms = ? WHERE id = ?', [JSON.stringify(list), id]);
      const data = await fetchSocialAutopilotBootstrap();
      return NextResponse.json({ ok: true, message: `Updated channels for Slot (#${id}).`, ...data });
    }

    if (action === 'apply_platforms') {
      const platforms = Array.isArray(body.targetPlatforms) && body.targetPlatforms.length > 0
        ? body.targetPlatforms.filter((p) => ['instagram', 'facebook', 'youtube', 'tiktok'].includes(p))
        : [];
      if (platforms.length === 0) {
        return NextResponse.json({ ok: false, error: 'Select at least 1 platform.' }, { status: 400 });
      }
      await query(
        "UPDATE social_video_queue SET target_platforms = ? WHERE status IN ('draft', 'scheduled', 'paused', 'failed', 'partial')",
        [JSON.stringify(platforms)]
      );
      const data = await fetchSocialAutopilotBootstrap();
      return NextResponse.json({
        ok: true,
        message: `Applied (${platforms.map((p) => p.toUpperCase()).join(', ')}) to queued videos!`,
        ...data,
      });
    }

    if (action === 'tick') {
      const res = await processDueSocialVideos({ ignorePause: Boolean(body.ignorePause) });
      const data = await fetchSocialAutopilotBootstrap();
      return NextResponse.json({ ok: true, ...res, serverNow: new Date().toISOString(), ...data });
    }

    if (action === 'retry_failed') {
      await query(
        "UPDATE social_video_queue SET status = 'scheduled', scheduled_at = NOW(), last_error = '' WHERE status IN ('failed', 'partial')"
      );
      const res = await processDueSocialVideos({ ignorePause: true });
      const data = await fetchSocialAutopilotBootstrap();
      return NextResponse.json({ ok: true, ...res, ...data });
    }

    if (action === 'delete_video') {
      const id = Number(body.id);
      const outcome = await deleteVideoWithRemoteSync(id);
      const data = await fetchSocialAutopilotBootstrap();
      const parts = ['Deleted from queue'];
      if (outcome.remoteDeleted.length) parts.push(`& removed from ${outcome.remoteDeleted.join(', ')}`);
      if (outcome.remoteUnsupported.length) parts.push(`(Note: ${outcome.remoteUnsupported.join('/')} API requires manual delete in app)`);
      if (outcome.remoteWarnings.length) parts.push(`[${outcome.remoteWarnings.join('; ')}]`);
      return NextResponse.json({
        ok: true,
        remoteOutcome: outcome,
        message: parts.join(' '),
        ...data,
      });
    }

    if (action === 'regenerate_tags') {
      const id = Number(body.id);
      const rows = await query('SELECT * FROM social_video_queue WHERE id = ? LIMIT 1', [id]);
      const item = rows[0];
      if (!item) return NextResponse.json({ ok: false, error: 'Video not found' }, { status: 404 });
      const ai = buildAiCaptionForFilename(
        body.title || item.title || item.file_name,
        body.category_tag || item.category_tag || 'Wholesale Reels',
        item.slot_order || 1,
        Number(body.duration_sec || 0)
      );
      await query(
        'UPDATE social_video_queue SET title = ?, caption = ?, hashtags = ? WHERE id = ?',
        [ai.title, ai.caption, ai.hashtags, id]
      );
      const data = await fetchSocialAutopilotBootstrap();
      return NextResponse.json({ ok: true, generated: ai, message: `Generated AI caption & tags for "${ai.title}"!`, ...data });
    }

    if (action === 'clear_published') {
      const pubRows = await query("SELECT id FROM social_video_queue WHERE status = 'published'");
      for (const r of pubRows) {
        await deleteVideoWithRemoteSync(r.id);
      }
      const data = await fetchSocialAutopilotBootstrap();
      return NextResponse.json({ ok: true, message: `Cleared ${pubRows.length} published video(s) (local + remote sync).`, ...data });
    }

    if (action === 'clear_all') {
      const allRows = await query('SELECT id FROM social_video_queue');
      for (const r of allRows) {
        await deleteVideoWithRemoteSync(r.id);
      }
      const data = await fetchSocialAutopilotBootstrap();
      return NextResponse.json({ ok: true, message: 'Cleared entire queue cleanly (local + Facebook/YouTube synced).', ...data });
    }

    if (action === 'bulk_action') {
      const subAction = String(body.subAction || '').trim();
      const ids = Array.isArray(body.ids) ? body.ids.map(Number).filter((n) => n > 0) : [];
      if (ids.length === 0) {
        return NextResponse.json({ ok: false, error: 'Select at least 1 video first.' }, { status: 400 });
      }
      const placeholders = ids.map(() => '?').join(',');

      if (subAction === 'delete') {
        const remoteDeletedAll = [];
        for (const vid of ids) {
          const out = await deleteVideoWithRemoteSync(vid);
          remoteDeletedAll.push(...out.remoteDeleted);
        }
        const data = await fetchSocialAutopilotBootstrap();
        const extra = remoteDeletedAll.length ? ` + removed from ${remoteDeletedAll.join(', ')}` : '';
        return NextResponse.json({ ok: true, message: `Deleted ${ids.length} selected video(s)${extra}.`, ...data });
      }

      if (subAction === 'pause') {
        await query(`UPDATE social_video_queue SET status = 'paused' WHERE id IN (${placeholders})`, ids);
        const data = await fetchSocialAutopilotBootstrap();
        return NextResponse.json({ ok: true, message: `Paused ${ids.length} selected video(s).`, ...data });
      }

      if (subAction === 'schedule') {
        const intervalMinutes = Math.max(1, Number(body.intervalMinutes || 120));
        const startDateRaw = body.startAt ? new Date(body.startAt) : new Date(Date.now() + 2 * 60000);
        let cursor = Number.isNaN(startDateRaw.getTime()) ? new Date(Date.now() + 2 * 60000) : startDateRaw;
        const platformsJson = Array.isArray(body.targetPlatforms) && body.targetPlatforms.length > 0
          ? JSON.stringify(body.targetPlatforms)
          : null;

        let slot = 1;
        for (const vid of ids) {
          const sqlDt = formatSqlDateTime(cursor);
          if (platformsJson) {
            await query(
              "UPDATE social_video_queue SET scheduled_at = ?, target_platforms = ?, status = 'scheduled' WHERE id = ?",
              [sqlDt, platformsJson, vid]
            );
          } else {
            await query(
              "UPDATE social_video_queue SET scheduled_at = ?, status = 'scheduled' WHERE id = ?",
              [sqlDt, vid]
            );
          }
          slot += 1;
          cursor = new Date(cursor.getTime() + intervalMinutes * 60000);
        }
        const data = await fetchSocialAutopilotBootstrap();
        return NextResponse.json({ ok: true, message: `Scheduled ${ids.length} selected video(s) (${slot - 1} slots).`, ...data });
      }

      if (subAction === 'upload_now') {
        let executed = 0;
        for (const vid of ids) {
          const r = await processDueSocialVideos({ forceVideoId: vid, ignorePause: true });
          executed += r.processed || 0;
        }
        const data = await fetchSocialAutopilotBootstrap();
        const checked = (data.queue || []).filter((q) => ids.includes(q.id));
        const liveOk = checked.filter((q) => q.status === 'published').length;
        const failRows = checked.filter((q) => q.status !== 'published');
        const hasError = failRows.length > 0;
        const msg = hasError
          ? `${liveOk} uploaded, ${failRows.length} failed: ${failRows[0]?.last_error || 'Connect OAuth Token in 4 Social Channels.'}`
          : `Uploaded LIVE ${executed} selected video(s) across active channels!`;
        return NextResponse.json({ ok: true, hasError, message: msg, ...data });
      }

      return NextResponse.json({ ok: false, error: 'Unsupported bulk subAction' }, { status: 400 });
    }

    if (action === 'exchange_meta_token') {
      const shortToken = String(body.shortToken || '').trim();
      const appId = String(body.appId || process.env.META_APP_ID || '').trim();
      const appSecret = String(body.appSecret || process.env.META_APP_SECRET || '').trim();
      if (!shortToken) {
        return NextResponse.json({ ok: false, error: 'Paste your Meta/Graph Explorer token first.' }, { status: 400 });
      }
      const { accessToken, expiresAtSql, isLongLived } = await exchangeShortToLongMetaToken({
        appId,
        appSecret,
        shortToken,
      });
      const summary = await discoverAndSaveMetaAccounts({
        longLivedToken: accessToken,
        expiresAtSql,
      });
      const data = await fetchSocialAutopilotBootstrap();
      return NextResponse.json({
        ok: true,
        isLongLived,
        summary,
        message: `${isLongLived ? '60-Day Long-Lived Token generated' : 'Token saved'} & linked ${summary.instagramUsername || summary.facebookPageName}!`,
        ...data,
      });
    }

    if (action === 'verify_meta_token') {
      const platform = body.platform === 'facebook' ? 'facebook' : 'instagram';
      const profile = await verifyInstagramLiveToken({ platform });
      const data = await fetchSocialAutopilotBootstrap();
      const label = profile.username ? `@${profile.username}` : profile.name || profile.id;
      const statsLabel = profile.followers_count !== undefined ? ` • ${profile.followers_count} followers` : '';
      return NextResponse.json({
        ok: true,
        profile,
        message: `Live Graph API Verified: ${label}${statsLabel}`,
        ...data,
      });
    }

    if (action === 'inspect_meta_token') {
      const platform = body.platform === 'instagram' ? 'instagram' : 'facebook';
      const inspect = await inspectMetaTokenAndPages({ platform });
      return NextResponse.json({
        ok: true,
        inspect: {
          me: inspect.me,
          permissions: inspect.permissions,
          accountsError: inspect.accountsError,
          pages: inspect.pages.map((p) => ({
            id: p.id,
            name: p.name,
            category: p.category,
            hasPageToken: p.hasPageToken,
            instagramId: p.instagramId,
            instagramUsername: p.instagramUsername,
          })),
        },
        message: inspect.pages.length
          ? `Found ${inspect.pages.length} uploadable Facebook Page(s)!`
          : '0 Facebook Pages found on this token — check permissions or select a Page token.',
      });
    }

    if (action === 'select_meta_page') {
      const targetPageId = String(body.pageId || '').trim();
      if (!targetPageId) {
        return NextResponse.json({ ok: false, error: 'Missing Page ID' }, { status: 400 });
      }
      const inspect = await inspectMetaTokenAndPages({ platform: 'facebook' });
      const chosen = inspect.pages.find((p) => p.id === targetPageId);
      if (!chosen) {
        return NextResponse.json({ ok: false, error: 'Selected Page not found in your Meta account.' }, { status: 404 });
      }
      await query(
        `UPDATE social_accounts
         SET account_handle = ?, account_id = ?, access_token = CASE WHEN ? != '' THEN ? ELSE access_token END,
             upload_mode = 'live_api', is_enabled = 1, last_verified_at = NOW()
         WHERE platform = 'facebook'`,
        [chosen.name, chosen.id, chosen.pageToken, chosen.pageToken]
      );
      if (chosen.instagramId) {
        await query(
          `UPDATE social_accounts
           SET account_handle = ?, account_id = ?, upload_mode = 'live_api', is_enabled = 1, last_verified_at = NOW()
           WHERE platform = 'instagram'`,
          [chosen.instagramUsername || chosen.name, chosen.instagramId]
        );
      }
      const data = await fetchSocialAutopilotBootstrap();
      return NextResponse.json({
        ok: true,
        message: `Connected Facebook Page "${chosen.name}" (ID: ${chosen.id})${chosen.instagramId ? ` & Instagram ${chosen.instagramUsername}` : ''}!`,
        ...data,
      });
    }

    if (action === 'save_vps_bridge') {
      const saved = await saveVpsBridgeConfig({
        proxyUrl: body.vps_proxy_url,
        enabled: body.vps_proxy_enabled,
        label: body.vps_label,
        clearProxy: body.clear_proxy === true,
      });
      const data = await fetchSocialAutopilotBootstrap();
      return NextResponse.json({
        ok: true,
        message: saved.enabled
          ? `VPS Tunnel ACTIVE (${saved.label}) — TikTok API & uploads ab VPS se route honge!`
          : saved.hasProxyUrl
            ? 'VPS Proxy saved (currently Paused / Direct mode).'
            : 'VPS Proxy cleared.',
        ...data,
      });
    }

    if (action === 'test_vps_bridge') {
      const result = await diagnoseTikTokNetwork(String(body.vps_proxy_url || '').trim());
      const vpsOk = result.vps?.tiktokApiReachable && result.vps?.tiktokWebReachable;
      const directBothOk = result.direct?.tiktokApiReachable && result.direct?.tiktokWebReachable;
      return NextResponse.json({
        ok: true,
        diagnostic: result,
        message: vpsOk
          ? `VPS Connected! Exit IP: ${result.vps.ip || 'OK'} (${result.vps.country || 'Global'}) — TikTok API & Web Reachable!`
          : directBothOk
            ? 'Direct internet se TikTok API & Web dono reachable hain!'
            : result.direct?.tiktokApiReachable
              ? 'open.tiktokapis.com reachable hai, par www.tiktok.com India ISP par BLOCKED hai — Login/Upload ke liye Singapore/UAE VPS jodein.'
              : 'TikTok direct ISP se blocked hai — Singapore / UAE VPS Proxy jodein.',
      });
    }

    if (action === 'launch_vps_browser') {
      const fallbackUrl = `${resolveRequestOrigin(req)}/social-autopilot?tab=accounts`;
      const target = String(body.targetUrl || fallbackUrl).trim();
      const safeTarget = /^https?:\/\//i.test(target) ? target : fallbackUrl;
      const launched = await launchIsolatedVpsBrowser({ targetUrl: safeTarget });
      return NextResponse.json({ ok: true, ...launched });
    }

    if (action === 'exchange_tiktok_code') {
      const raw = String(body.codeOrUrl || '').trim();
      if (!raw) {
        return NextResponse.json({ ok: false, error: 'Redirect URL ya ?code= paste karein.' }, { status: 400 });
      }
      let code = raw;
      let parsedRedirectUri = '';
      if (/^https?:\/\//i.test(raw) || raw.includes('code=')) {
        try {
          const parsed = new URL(raw.startsWith('http') ? raw : `http://localhost/?${raw.replace(/^\?/, '')}`);
          code = String(parsed.searchParams.get('code') || '').trim();
          if (raw.startsWith('http') && parsed.pathname.includes('/api/social-autopilot/oauth/tiktok/callback')) {
            parsedRedirectUri = `${parsed.origin}${parsed.pathname}`;
          }
        } catch {
          const m = raw.match(/[?&]code=([^&]+)/);
          code = m ? decodeURIComponent(m[1]) : raw;
        }
      }
      if (!code) {
        return NextResponse.json({ ok: false, error: 'URL mein code= parameter nahi mila.' }, { status: 400 });
      }
      const clientKey = String(process.env.TIKTOK_CLIENT_KEY || '').trim();
      const clientSecret = String(process.env.TIKTOK_CLIENT_SECRET || '').trim();
      const origin = String(body.origin || resolveRequestOrigin(req)).replace(/\/$/, '');
      const redirectUri = parsedRedirectUri || `${origin}/api/social-autopilot/oauth/tiktok/callback`;
      const saved = await exchangeCodeAndSaveTikTokAccount({ clientKey, clientSecret, redirectUri, code });
      const data = await fetchSocialAutopilotBootstrap();
      return NextResponse.json({
        ok: true,
        message: `Connected TikTok ${saved.handle} (Open ID: ${saved.openId})${saved.hasRefreshToken ? ' • 365-Day Auto-Refresh Saved!' : ''}`,
        ...data,
      });
    }

    return NextResponse.json({ ok: false, error: 'Unknown action' }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
