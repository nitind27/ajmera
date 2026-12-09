import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { query } from '@/lib/db';
import {
  buildAiCaptionForFilename,
  ensureSocialAutopilotTables,
  ensureUploadDir,
  fetchSocialAutopilotBootstrap,
  formatSqlDateTime,
} from '@/lib/socialAutopilot';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    await ensureSocialAutopilotTables();
    const uploadDir = ensureUploadDir();

    const formData = await req.formData();
    const files = formData.getAll('videos');
    if (!files || files.length === 0) {
      return NextResponse.json({ ok: false, error: 'No video files received in form field "videos".' }, { status: 400 });
    }

    const categoryTag = String(formData.get('categoryTag') || 'Wholesale Reels').trim();
    const batchCode = String(formData.get('batchCode') || `BATCH-${Date.now().toString().slice(-6)}`).trim();
    const autoSchedule = formData.get('autoSchedule') === '1';
    const intervalMinutes = Math.max(1, Number(formData.get('intervalMinutes') || 120));
    const slotOffset = Math.max(0, Number(formData.get('slotOffset') || 0));
    const startAtStr = String(formData.get('startAt') || '').trim();
    const platformsRaw = String(formData.get('targetPlatforms') || '["instagram","facebook","youtube","tiktok"]');

    let startCursor = startAtStr ? new Date(startAtStr) : new Date(Date.now() + 2 * 60000);
    if (Number.isNaN(startCursor.getTime())) startCursor = new Date(Date.now() + 2 * 60000);

    const maxRow = await query('SELECT COALESCE(MAX(slot_order), 0) AS max_slot FROM social_video_queue');
    let nextSlot = Number(maxRow[0]?.max_slot || 0) + 1;

    const insertedIds = [];

    for (let i = 0; i < files.length; i += 1) {
      const f = files[i];
      if (!f || typeof f.arrayBuffer !== 'function') continue;

      const origName = String(f.name || `ajmera_reel_${nextSlot}.mp4`);
      const extMatch = origName.match(/\.[a-z0-9]+$/i);
      const ext = extMatch ? extMatch[0].toLowerCase() : '.mp4';
      const safeStem = origName
        .replace(/\.[a-z0-9]+$/i, '')
        .replace(/[^a-zA-Z0-9_-]+/g, '_')
        .slice(0, 48);
      const diskName = `${Date.now()}_${nextSlot}_${safeStem || 'video'}${ext}`;
      const diskPath = path.join(uploadDir, diskName);

      const buf = Buffer.from(await f.arrayBuffer());
      fs.writeFileSync(diskPath, buf);

      let customMetaArr = [];
      try {
        const rawMeta = formData.get('customMeta');
        if (rawMeta) customMetaArr = JSON.parse(String(rawMeta));
      } catch {
        customMetaArr = [];
      }
      const customItem = Array.isArray(customMetaArr) ? customMetaArr[i] || {} : {};
      const aiMeta = buildAiCaptionForFilename(
        customItem.title || origName,
        categoryTag,
        nextSlot,
        Number(customItem.durationSec || 0)
      );
      const customCaption = String(formData.get('customCaptionPrefix') || '').trim();
      const chosenTitle = String(customItem.title || '').trim() || aiMeta.title;
      const chosenCaption = String(customItem.caption || '').trim() || (customCaption ? `${customCaption} — ${aiMeta.caption}` : aiMeta.caption);
      const chosenTags = String(customItem.hashtags || '').trim() || String(formData.get('customHashtags') || '').trim() || aiMeta.hashtags;

      let scheduledSql = null;
      let status = 'draft';
      if (autoSchedule) {
        const slotDate = new Date(startCursor.getTime() + (slotOffset + i) * intervalMinutes * 60000);
        scheduledSql = formatSqlDateTime(slotDate);
        status = 'scheduled';
      }

      const mediaUrl = `/api/social-autopilot/media/${encodeURIComponent(diskName)}`;

      const res = await query(
        `INSERT INTO social_video_queue
         (batch_code, slot_order, title, caption, hashtags, category_tag, media_source, file_name, file_path, media_url, file_size_bytes, target_platforms, scheduled_at, status)
         VALUES (?, ?, ?, ?, ?, ?, 'local_upload', ?, ?, ?, ?, ?, ?, ?)`,
        [
          batchCode,
          nextSlot,
          chosenTitle,
          chosenCaption,
          chosenTags,
          categoryTag,
          diskName,
          diskPath,
          mediaUrl,
          buf.length,
          platformsRaw,
          scheduledSql,
          status,
        ]
      );

      insertedIds.push(res.insertId);
      nextSlot += 1;
    }

    const data = await fetchSocialAutopilotBootstrap();
    return NextResponse.json({
      ok: true,
      uploadedCount: insertedIds.length,
      insertedIds,
      ...data,
    });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
