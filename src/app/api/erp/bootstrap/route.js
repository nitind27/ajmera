import { NextResponse } from 'next/server';
import { fetchErpBootstrap } from '@/lib/erpData';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const data = await fetchErpBootstrap(searchParams.get('branch') || '');
    return NextResponse.json({ ok: true, ...data });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
