import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { VIDEO_UPLOAD_DIR } from '@/lib/socialAutopilot';

export const dynamic = 'force-dynamic';

const MIME_MAP = {
  '.mp4': 'video/mp4',
  '.mov': 'video/quicktime',
  '.webm': 'video/webm',
  '.m4v': 'video/x-m4v',
  '.mkv': 'video/x-matroska',
};

export async function GET(req, { params }) {
  try {
    const resolved = await params;
    const rawName = decodeURIComponent(String(resolved?.filename || ''));
    const safeName = path.basename(rawName);
    const fullPath = path.join(VIDEO_UPLOAD_DIR, safeName);

    if (!safeName || !fs.existsSync(fullPath)) {
      return NextResponse.json({ ok: false, error: 'Video not found' }, { status: 404 });
    }

    const stat = fs.statSync(fullPath);
    const ext = path.extname(safeName).toLowerCase();
    const contentType = MIME_MAP[ext] || 'video/mp4';
    const range = req.headers.get('range');

    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : Math.min(start + 2 * 1024 * 1024 - 1, stat.size - 1);
      const chunkSize = end - start + 1;
      const stream = fs.createReadStream(fullPath, { start, end });
      return new Response(stream, {
        status: 206,
        headers: {
          'Content-Range': `bytes ${start}-${end}/${stat.size}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': String(chunkSize),
          'Content-Type': contentType,
          'Cache-Control': 'public, max-age=3600',
        },
      });
    }

    const stream = fs.createReadStream(fullPath);
    return new Response(stream, {
      status: 200,
      headers: {
        'Content-Length': String(stat.size),
        'Accept-Ranges': 'bytes',
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=3600',
      },
    });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
