import { NextResponse } from 'next/server';
import { fetchExportBootstrap } from '@/lib/exportData';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const data = await fetchExportBootstrap();
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
