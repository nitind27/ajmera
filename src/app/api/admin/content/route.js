import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAdmin } from '@/lib/adminAuth';

const ALLOWED_DOC_TYPES = [
  'Annual Reports',
  'Financial Results',
  'Corporate Governance',
  'Trade & Export Compliance',
  'Policies',
];

export async function POST(request) {
  const { errorResponse } = await requireAdmin(['super_admin', 'catalog_manager']);
  if (errorResponse) return errorResponse;
  try {
    const body = await request.json();
    const { entity } = body;

    if (entity === 'blogs') {
      const title = (body.title || '').trim();
      if (!title) return NextResponse.json({ error: 'Blog title is required.' }, { status: 400 });
      const slug =
        (body.slug || title)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') + `-${Date.now().toString().slice(-3)}`;
      const result = await query(
        `INSERT INTO blogs (title, slug, excerpt, content, image_url, category_label, published_date)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          title,
          slug,
          (body.excerpt || title).trim(),
          (body.content || body.excerpt || title).trim(),
          (body.image_url || '/images/blogs/surat-kurti-manufacturer.png').trim(),
          (body.category_label || 'Wholesale Guide').trim(),
          body.published_date || new Date().toISOString().slice(0, 10),
        ]
      );
      const [row] = await query('SELECT * FROM blogs WHERE id = ?', [result.insertId]);
      return NextResponse.json({ ok: true, row }, { status: 201 });
    }

    if (entity === 'testimonials') {
      const customerName = (body.customer_name || '').trim();
      if (!customerName) return NextResponse.json({ error: 'Customer name is required.' }, { status: 400 });
      const result = await query(
        `INSERT INTO testimonials (customer_name, location, rating, quote, photo_url, display_order)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          customerName,
          (body.location || 'Surat, Gujarat').trim(),
          Math.min(5, Math.max(1, Number(body.rating) || 5)),
          (body.quote || '').trim(),
          (body.photo_url || '/images/brand/company-story.webp').trim(),
          Math.max(1, Number(body.display_order) || 1),
        ]
      );
      const [row] = await query('SELECT * FROM testimonials WHERE id = ?', [result.insertId]);
      return NextResponse.json({ ok: true, row }, { status: 201 });
    }

    if (entity === 'leadership') {
      const name = (body.name || '').trim();
      if (!name) return NextResponse.json({ error: 'Leader name is required.' }, { status: 400 });
      const result = await query(
        `INSERT INTO leadership (name, role, bio, photo_url, display_order)
         VALUES (?, ?, ?, ?, ?)`,
        [
          name,
          (body.role || 'Executive Director').trim(),
          (body.bio || '').trim(),
          (body.photo_url || '/images/founder/portrait-about.jpg').trim(),
          Math.max(1, Number(body.display_order) || 1),
        ]
      );
      const [row] = await query('SELECT * FROM leadership WHERE id = ?', [result.insertId]);
      return NextResponse.json({ ok: true, row }, { status: 201 });
    }

    if (entity === 'investor_documents') {
      const title = (body.title || '').trim();
      if (!title) return NextResponse.json({ error: 'Document title is required.' }, { status: 400 });
      const docType = ALLOWED_DOC_TYPES.includes(body.doc_type) ? body.doc_type : 'Corporate Governance';
      const result = await query(
        `INSERT INTO investor_documents (title, doc_type, fiscal_year, summary, file_url, published_date)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          title,
          docType,
          (body.fiscal_year || 'FY 2025-26').trim(),
          (body.summary || '').trim(),
          (body.file_url || '/docs/brochure.pdf').trim(),
          body.published_date || new Date().toISOString().slice(0, 10),
        ]
      );
      const [row] = await query('SELECT * FROM investor_documents WHERE id = ?', [result.insertId]);
      return NextResponse.json({ ok: true, row }, { status: 201 });
    }

    return NextResponse.json({ error: 'Unsupported CMS entity.' }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  const { errorResponse } = await requireAdmin(['super_admin', 'catalog_manager']);
  if (errorResponse) return errorResponse;
  try {
    const body = await request.json();
    const { entity } = body;
    const id = Number(body.id);
    if (!id) return NextResponse.json({ error: 'Record ID required.' }, { status: 400 });

    if (entity === 'promo_codes') {
      const isActive = body.is_active ? 1 : 0;
      await query('UPDATE promo_codes SET is_active = ? WHERE id = ?', [isActive, id]);
      const [row] = await query('SELECT * FROM promo_codes WHERE id = ?', [id]);
      return NextResponse.json({ ok: true, row });
    }

    if (entity === 'blogs') {
      await query(
        'UPDATE blogs SET title = ?, excerpt = ?, content = ?, image_url = ?, category_label = ? WHERE id = ?',
        [
          String(body.title || '').trim(),
          String(body.excerpt || '').trim(),
          String(body.content || body.excerpt || '').trim(),
          String(body.image_url || '/images/blogs/surat-kurti-manufacturer.png').trim(),
          String(body.category_label || 'Wholesale Guide').trim(),
          id,
        ]
      );
      const [row] = await query('SELECT * FROM blogs WHERE id = ?', [id]);
      return NextResponse.json({ ok: true, row });
    }

    if (entity === 'testimonials') {
      await query(
        'UPDATE testimonials SET customer_name = ?, location = ?, rating = ?, quote = ?, photo_url = ?, display_order = ? WHERE id = ?',
        [
          String(body.customer_name || '').trim(),
          String(body.location || '').trim(),
          Math.min(5, Math.max(1, Number(body.rating) || 5)),
          String(body.quote || '').trim(),
          String(body.photo_url || '/images/brand/company-story.webp').trim(),
          Math.max(1, Number(body.display_order) || 1),
          id,
        ]
      );
      const [row] = await query('SELECT * FROM testimonials WHERE id = ?', [id]);
      return NextResponse.json({ ok: true, row });
    }

    if (entity === 'leadership') {
      await query(
        'UPDATE leadership SET name = ?, role = ?, bio = ?, photo_url = ?, display_order = ? WHERE id = ?',
        [
          String(body.name || '').trim(),
          String(body.role || '').trim(),
          String(body.bio || '').trim(),
          String(body.photo_url || '/images/founder/portrait-about.jpg').trim(),
          Math.max(1, Number(body.display_order) || 1),
          id,
        ]
      );
      const [row] = await query('SELECT * FROM leadership WHERE id = ?', [id]);
      return NextResponse.json({ ok: true, row });
    }

    return NextResponse.json({ error: 'Unsupported CMS update entity.' }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  const { errorResponse } = await requireAdmin(['super_admin', 'catalog_manager']);
  if (errorResponse) return errorResponse;
  try {
    const { searchParams } = new URL(request.url);
    const entity = searchParams.get('entity');
    const id = Number(searchParams.get('id'));
    const ALLOWED = ['blogs', 'testimonials', 'leadership', 'investor_documents', 'promo_codes'];
    if (!ALLOWED.includes(entity) || !id) {
      return NextResponse.json({ error: 'Invalid entity or ID.' }, { status: 400 });
    }
    await query(`DELETE FROM ${entity} WHERE id = ?`, [id]);
    return NextResponse.json({ ok: true, entity, deletedId: id });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
