import { NextResponse } from 'next/server';
import { query, testConnection } from '@/lib/db';

export async function GET() {
  const status = await testConnection();
  if (!status.connected) {
    return NextResponse.json(status, { status: 500 });
  }
  const [cats, prods, enq, fran] = await Promise.all([
    query('SELECT COUNT(*) AS count FROM categories'),
    query('SELECT COUNT(*) AS count FROM products'),
    query('SELECT COUNT(*) AS count FROM enquiries'),
    query('SELECT COUNT(*) AS count FROM franchise_applications'),
  ]);
  return NextResponse.json({
    ...status,
    counts: {
      categories: cats[0].count,
      products: prods[0].count,
      enquiries: enq[0].count,
      franchise_applications: fran[0].count,
    },
  });
}
