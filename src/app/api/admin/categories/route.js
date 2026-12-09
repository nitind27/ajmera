import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAdmin } from '@/lib/adminAuth';

export async function POST(request) {
  const { errorResponse } = await requireAdmin(['super_admin', 'catalog_manager']);
  if (errorResponse) return errorResponse;
  try {
    const body = await request.json();
    const name = (body.name || '').trim();
    const slug = (body.slug || name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    if (!name || !slug) {
      return NextResponse.json({ error: 'Category name is required.' }, { status: 400 });
    }

    const result = await query(
      `INSERT INTO categories (name, slug, tagline, description, image_url, subcategory_count, display_order, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        slug,
        (body.tagline || '').trim(),
        (body.description || '').trim(),
        (body.image_url || '/images/products/af-saree-1.jpg').trim(),
        Math.max(0, Number(body.subcategory_count) || 1),
        Math.max(1, Number(body.display_order) || 15),
        body.is_active === 0 || body.is_active === false ? 0 : 1,
      ]
    );

    const [category] = await query('SELECT * FROM categories WHERE id = ?', [result.insertId]);
    return NextResponse.json({ ok: true, category }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  const { errorResponse } = await requireAdmin(['super_admin', 'catalog_manager']);
  if (errorResponse) return errorResponse;
  try {
    const body = await request.json();
    const id = Number(body.id);
    if (!id) return NextResponse.json({ error: 'Category ID is required.' }, { status: 400 });

    await query(
      `UPDATE categories
       SET name = ?, tagline = ?, description = ?, image_url = ?, subcategory_count = ?, display_order = ?, is_active = ?
       WHERE id = ?`,
      [
        String(body.name || '').trim(),
        String(body.tagline || '').trim(),
        String(body.description || '').trim(),
        String(body.image_url || '/images/products/af-saree-1.jpg').trim(),
        Math.max(0, Number(body.subcategory_count) || 0),
        Math.max(1, Number(body.display_order) || 1),
        body.is_active === 0 || body.is_active === false ? 0 : 1,
        id,
      ]
    );

    const [category] = await query('SELECT * FROM categories WHERE id = ?', [id]);
    return NextResponse.json({ ok: true, category });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  const { errorResponse } = await requireAdmin(['super_admin', 'catalog_manager']);
  if (errorResponse) return errorResponse;
  try {
    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get('id'));
    if (!id) return NextResponse.json({ error: 'Category ID is required.' }, { status: 400 });
    await query('DELETE FROM categories WHERE id = ?', [id]);
    return NextResponse.json({ ok: true, deletedId: id });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
