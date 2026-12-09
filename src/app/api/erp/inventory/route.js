import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function POST(request) {
  try {
    const body = await request.json();
    const branchCode = String(body.branch_code || 'SURAT-HQ').trim();
    const sku = String(body.sku || '').trim().toUpperCase();
    const title = String(body.title || '').trim();
    const barcode = String(body.barcode || `890${Date.now().toString().slice(-7)}`).trim();
    const sellPrice = Math.max(20, Number(body.selling_price_inr) || 695);
    const mrp = Math.max(sellPrice, Number(body.mrp_inr) || sellPrice);

    if (!sku || !title) {
      return NextResponse.json({ error: 'SKU and Item Title are required.' }, { status: 400 });
    }

    const res = await query(
      `INSERT INTO erp_inventory
        (branch_code, sku, barcode, title, variant_size, color_shade, hsn_code, category_name, cost_price_inr, selling_price_inr, mrp_inr, gst_pct, stock_qty, min_alert_qty, location_rack, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        branchCode,
        sku,
        barcode,
        title,
        String(body.variant_size || 'Free Size').trim(),
        String(body.color_shade || 'Assorted').trim(),
        String(body.hsn_code || '5407').trim(),
        String(body.category_name || 'Saree').trim(),
        Math.max(10, Number(body.cost_price_inr) || 350),
        sellPrice,
        mrp,
        Math.min(28, Math.max(0, Number(body.gst_pct) || 5)),
        Math.max(0, Number(body.stock_qty) || 20),
        Math.max(1, Number(body.min_alert_qty) || 5),
        String(body.location_rack || 'RACK-A1').trim(),
        String(body.image_url || '/images/products/palmera-adhira-276.png').trim(),
      ]
    );

    const [item] = await query('SELECT * FROM erp_inventory WHERE id = ?', [res.insertId]);
    return NextResponse.json({ ok: true, item }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json();
    const id = Number(body.id);
    if (!id) return NextResponse.json({ error: 'Inventory ID required.' }, { status: 400 });

    if (body.delta !== undefined) {
      const delta = Number(body.delta) || 0;
      await query('UPDATE erp_inventory SET stock_qty = GREATEST(0, stock_qty + ?) WHERE id = ?', [delta, id]);
    } else {
      await query(
        'UPDATE erp_inventory SET selling_price_inr = ?, mrp_inr = ?, stock_qty = ?, min_alert_qty = ?, variant_size = ?, color_shade = ?, location_rack = ? WHERE id = ?',
        [
          Math.max(10, Number(body.selling_price_inr) || 500),
          Math.max(10, Number(body.mrp_inr) || Number(body.selling_price_inr) || 500),
          Math.max(0, Number(body.stock_qty) || 0),
          Math.max(1, Number(body.min_alert_qty) || 5),
          String(body.variant_size || 'Free Size'),
          String(body.color_shade || 'Assorted'),
          String(body.location_rack || 'RACK-A1'),
          id,
        ]
      );
    }

    const [item] = await query('SELECT * FROM erp_inventory WHERE id = ?', [id]);
    return NextResponse.json({ ok: true, item });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
