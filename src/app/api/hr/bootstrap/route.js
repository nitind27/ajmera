import { NextResponse } from 'next/server';
import { fetchHrBootstrap } from '@/lib/hrData';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const data = await fetchHrBootstrap(
      searchParams.get('branch') || '',
      searchParams.get('month') || '',
      searchParams.get('date') || ''
    );
    return NextResponse.json({ ok: true, ...data });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
