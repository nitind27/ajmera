import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { logAdminAction, requireAdmin } from '@/lib/adminAuth';

const VALID_SECTIONS = [
  'saree_range',
  'suit_range',
  'kurti_range',
  'latest_arrivals',
  'kids_collection',
  'palmera_edit',
  'catalog',
];

const VALID_STOCK = ['Ready Stock', 'Made to Order', 'Export Ready'];

export async function POST(request) {
  const { session, errorResponse } = await requireAdmin(['super_admin', 'catalog_manager']);
  if (errorResponse) return errorResponse;
  try {
    const body = await request.json();
    const title = (body.title || '').trim();
    const sku = (body.sku || '').trim().toUpperCase();
    const categorySlug = (body.category_slug || 'saree').trim();
    const sectionGroup = VALID_SECTIONS.includes(body.section_group) ? body.section_group : 'catalog';
    const stockStatus = VALID_STOCK.includes(body.stock_status) ? body.stock_status : 'Ready Stock';
    const unitPrice = Math.max(50, Number(body.unit_price_inr) || 495);
    const moqPieces = Math.max(1, Number(body.moq_pieces) || 4);
    const mrp = Math.max(unitPrice + 50, Number(body.suggested_mrp_inr) || Math.round(unitPrice * 1.8));

    if (!title || !sku) {
      return NextResponse.json({ error: 'Product title and SKU code are required.' }, { status: 400 });
    }

    const slug = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${Date.now().toString().slice(-4)}`;
    const imageUrl = (body.image_url || '/images/products/palmera-adhira-276.png').trim();
    const priceRange = `₹${unitPrice.toLocaleString('en-IN')} / Pc`;
    const moqLabel = `1 Set (${moqPieces} Pcs)`;
    const isFeatured = body.is_featured === 0 || body.is_featured === false ? 0 : 1;

    const result = await query(
      `INSERT INTO products
        (sku, title, slug, category_slug, fabric, color_name, occasion, unit_price_inr, suggested_mrp_inr, moq_pieces, price_range, moq, short_description, image_url, badge, section_group, stock_status, is_featured)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
        (body.short_description || 'Factory-direct wholesale catalog published from Surat hub.').trim(),
        imageUrl,
        (body.badge || 'New Launch').trim(),
        sectionGroup,
        stockStatus,
        isFeatured,
      ]
    );

    const [created] = await query('SELECT * FROM products WHERE id = ?', [result.insertId]);
    return NextResponse.json({ ok: true, product: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  const { session, errorResponse } = await requireAdmin(['super_admin', 'catalog_manager']);
  if (errorResponse) return errorResponse;
  try {
    const body = await request.json();
    const id = Number(body.id);
    if (!id) return NextResponse.json({ error: 'Product ID is required.' }, { status: 400 });

    const unitPrice = Math.max(50, Number(body.unit_price_inr) || 495);
    const moqPieces = Math.max(1, Number(body.moq_pieces) || 4);
    const mrp = Math.max(unitPrice + 20, Number(body.suggested_mrp_inr) || Math.round(unitPrice * 1.8));
    const sectionGroup = VALID_SECTIONS.includes(body.section_group) ? body.section_group : 'catalog';
    const stockStatus = VALID_STOCK.includes(body.stock_status) ? body.stock_status : 'Ready Stock';
    const isFeatured = body.is_featured === 0 || body.is_featured === false ? 0 : 1;

    await query(
      `UPDATE products
       SET sku = ?, title = ?, category_slug = ?, fabric = ?, color_name = ?, occasion = ?,
           unit_price_inr = ?, suggested_mrp_inr = ?, moq_pieces = ?, price_range = ?, moq = ?,
           short_description = ?, image_url = ?, badge = ?, section_group = ?, stock_status = ?, is_featured = ?
       WHERE id = ?`,
      [
        String(body.sku || '').trim().toUpperCase(),
        String(body.title || '').trim(),
        String(body.category_slug || 'saree').trim(),
        String(body.fabric || 'Silk Blend').trim(),
        String(body.color_name || 'Assorted Set').trim(),
        String(body.occasion || 'Festive & Retail').trim(),
        unitPrice,
        mrp,
        moqPieces,
        `₹${unitPrice.toLocaleString('en-IN')} / Pc`,
        `1 Set (${moqPieces} Pcs)`,
        String(body.short_description || '').trim(),
        String(body.image_url || '/images/products/palmera-adhira-276.png').trim(),
        String(body.badge || '').trim(),
        sectionGroup,
        stockStatus,
        isFeatured,
        id,
      ]
    );

    const [updated] = await query('SELECT * FROM products WHERE id = ?', [id]);
    return NextResponse.json({ ok: true, product: updated });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  const { session, errorResponse } = await requireAdmin(['super_admin', 'catalog_manager']);
  if (errorResponse) return errorResponse;
  try {
    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get('id'));
    if (!id) return NextResponse.json({ error: 'Product ID required.' }, { status: 400 });
    await query('DELETE FROM products WHERE id = ?', [id]);
    await logAdminAction(session, 'Deleted SKU', `Product #${id}`);
    return NextResponse.json({ ok: true, deletedId: id });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
