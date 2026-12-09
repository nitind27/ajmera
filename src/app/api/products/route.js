import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = (searchParams.get('q') || '').trim();
    const category = (searchParams.get('category') || '').trim();
    const limit = Math.min(60, Math.max(1, Number(searchParams.get('limit') || 40)));

    let sql = 'SELECT * FROM products WHERE 1=1';
    const params = [];

    if (category) {
      sql += ' AND category_slug = ?';
      params.push(category);
    }
    if (q) {
      const term = `%${q}%`;
      sql += ' AND (title LIKE ? OR sku LIKE ? OR fabric LIKE ? OR category_slug LIKE ? OR short_description LIKE ?)';
      params.push(term, term, term, term, term);
    }
    sql += ` ORDER BY id DESC LIMIT ${limit}`;

    const products = await query(sql, params);
    return NextResponse.json({ products });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const title = (body.title || '').trim();
    const sku = (body.sku || '').trim().toUpperCase();
    const categorySlug = (body.category_slug || 'saree').trim();
    const unitPrice = Math.max(50, Number(body.unit_price_inr) || 495);
    const moqPieces = Math.max(1, Number(body.moq_pieces) || 4);
    const mrp = Math.max(unitPrice + 100, Number(body.suggested_mrp_inr) || Math.round(unitPrice * 1.8));

    if (!title || !sku) {
      return NextResponse.json({ error: 'Product title and SKU are required.' }, { status: 400 });
    }

    const slug = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${Date.now().toString().slice(-4)}`;
    const imageUrl = (body.image_url || '/images/products/palmera-adhira-276.png').trim();
    const priceRange = `₹${unitPrice.toLocaleString('en-IN')} / Pc`;
    const moqLabel = `1 Set (${moqPieces} Pcs)`;

    const result = await query(
      `INSERT INTO products
        (sku, title, slug, category_slug, fabric, color_name, occasion, unit_price_inr, suggested_mrp_inr, moq_pieces, price_range, moq, short_description, image_url, badge, section_group, stock_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'catalog', 'Ready Stock')`,
      [
        sku,
        title,
        slug,
        categorySlug,
        (body.fabric || 'Designer Silk Blend').trim(),
        (body.color_name || 'Assorted Festive').trim(),
        (body.occasion || 'Festive & Retail').trim(),
        unitPrice,
        mrp,
        moqPieces,
        priceRange,
        moqLabel,
        (body.short_description || 'Factory-direct wholesale catalog newly published from Surat hub.').trim(),
        imageUrl,
        (body.badge || 'New Launch').trim(),
      ]
    );

    return NextResponse.json({ ok: true, id: result.insertId, slug }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
