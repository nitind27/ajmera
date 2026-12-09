import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function POST(request) {
  try {
    const body = await request.json();
    const { action } = body;

    if (action === 'create_branch') {
      const branchCode = String(body.branch_code || '')
        .toUpperCase()
        .replace(/[^A-Z0-9-]+/g, '-')
        .slice(0, 30);
      const branchName = String(body.branch_name || '').trim();
      const brandType = ['Ajmera HQ', 'Ajmera Trends', 'Little Wings'].includes(body.brand_type)
        ? body.brand_type
        : 'Ajmera Trends';

      if (!branchCode || !branchName) {
        return NextResponse.json({ error: 'Branch code and store name are required.' }, { status: 400 });
      }

      await query(
        `INSERT INTO erp_branches (branch_code, branch_name, brand_type, owner_name, gstin, city, state, phone, address, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [
          branchCode,
          branchName,
          brandType,
          String(body.owner_name || 'Franchise Partner').trim(),
          String(body.gstin || '').trim().toUpperCase() || null,
          String(body.city || 'Surat').trim(),
          String(body.state || 'Gujarat').trim(),
          String(body.phone || '+91-63521-77288').trim(),
          String(body.address || 'High Street Franchise Showroom').trim(),
        ]
      );

      await query(
        `INSERT INTO erp_customers (branch_code, name, phone, party_type, city, state)
         VALUES (?, 'Walk-In Retail Customer', '9000000000', 'Walk-in Retail', ?, ?)`,
        [branchCode, String(body.city || 'Surat'), String(body.state || 'Gujarat')]
      );

      await query(
        `INSERT INTO erp_agents (branch_code, agent_name, phone, city, commission_pct)
         VALUES (?, 'Direct Counter', '0000000000', ?, 0.00)`,
        [branchCode, String(body.city || 'Surat')]
      );

      const filterSql =
        brandType === 'Little Wings'
          ? "WHERE category_slug = 'kids-wear' OR section_group = 'kids_collection' LIMIT 12"
          : 'ORDER BY id ASC LIMIT 12';
      await query(
        `INSERT IGNORE INTO erp_inventory (branch_code, sku, barcode, title, variant_size, color_shade, hsn_code, category_name, cost_price_inr, selling_price_inr, mrp_inr, gst_pct, stock_qty, min_alert_qty, location_rack, image_url)
         SELECT ?, sku, CONCAT('890', LPAD(FLOOR(100000 + RAND() * 899999), 6, '0')), title, 'Free Size', color_name,
           CASE WHEN category_slug IN ('saree','lehenga','suit') THEN '5407' ELSE '6204' END,
           category_slug, unit_price_inr, suggested_mrp_inr, suggested_mrp_inr, 5, 30, 8, 'RACK-OPENING', image_url
         FROM products ${filterSql}`,
        [branchCode]
      );

      const [branch] = await query('SELECT * FROM erp_branches WHERE branch_code = ?', [branchCode]);
      return NextResponse.json({ ok: true, branch }, { status: 201 });
    }

    if (action === 'create_customer') {
      const branchCode = String(body.branch_code || 'SURAT-HQ');
      const name = String(body.name || '').trim();
      const phone = String(body.phone || '').trim();
      if (!name || !phone) return NextResponse.json({ error: 'Name and phone required.' }, { status: 400 });

      const res = await query(
        `INSERT INTO erp_customers (branch_code, name, phone, gstin, party_type, city, state, outstanding_balance_inr)
         VALUES (?, ?, ?, ?, ?, ?, ?, 0)`,
        [
          branchCode,
          name,
          phone,
          String(body.gstin || '').trim().toUpperCase() || null,
          body.party_type || 'Walk-in Retail',
          String(body.city || 'Surat'),
          String(body.state || 'Gujarat'),
        ]
      );
      const [customer] = await query('SELECT * FROM erp_customers WHERE id = ?', [res.insertId]);
      return NextResponse.json({ ok: true, customer }, { status: 201 });
    }

    if (action === 'create_agent') {
      const branchCode = String(body.branch_code || 'SURAT-HQ');
      const agentName = String(body.agent_name || '').trim();
      if (!agentName) return NextResponse.json({ error: 'Agent name required.' }, { status: 400 });
      const res = await query(
        `INSERT INTO erp_agents (branch_code, agent_name, phone, city, commission_pct) VALUES (?, ?, ?, ?, ?)`,
        [
          branchCode,
          agentName,
          String(body.phone || '').trim() || null,
          String(body.city || 'Surat').trim(),
          Math.max(0, Math.min(25, Number(body.commission_pct) || 1.5)),
        ]
      );
      const [agent] = await query('SELECT * FROM erp_agents WHERE id = ?', [res.insertId]);
      return NextResponse.json({ ok: true, agent }, { status: 201 });
    }

    if (action === 'create_transfer') {
      const fromBranch = String(body.from_branch || body.branch_code || 'SURAT-HQ');
      const toBranch = String(body.to_branch || '').trim();
      const sku = String(body.sku || '').trim().toUpperCase();
      const qty = Math.max(1, Number(body.qty) || 10);
      if (!toBranch || toBranch === fromBranch || !sku) {
        return NextResponse.json({ error: 'Select distinct destination branch & valid SKU.' }, { status: 400 });
      }
      const [srcItem] = await query(
        'SELECT * FROM erp_inventory WHERE branch_code = ? AND sku = ? LIMIT 1',
        [fromBranch, sku]
      );
      if (!srcItem) return NextResponse.json({ error: 'SKU not found in source branch.' }, { status: 404 });

      await query(
        'UPDATE erp_inventory SET stock_qty = GREATEST(0, stock_qty - ?) WHERE branch_code = ? AND sku = ?',
        [qty, fromBranch, sku]
      );

      const trfNo = `TRF-2026-${Math.floor(100 + Math.random() * 900)}`;
      const res = await query(
        `INSERT INTO erp_stock_transfers (transfer_no, from_branch, to_branch, sku, title, qty, status)
         VALUES (?, ?, ?, ?, ?, ?, 'In Transit')`,
        [trfNo, fromBranch, toBranch, sku, srcItem.title, qty]
      );
      const [transfer] = await query('SELECT * FROM erp_stock_transfers WHERE id = ?', [res.insertId]);
      return NextResponse.json({ ok: true, transfer }, { status: 201 });
    }

    if (action === 'close_day') {
      const branchCode = String(body.branch_code || 'SURAT-HQ');
      const opening = Math.max(0, Number(body.opening_cash_inr) || 0);
      const cashSales = Math.max(0, Number(body.cash_sales_inr) || 0);
      const digitalSales = Math.max(0, Number(body.digital_sales_inr) || 0);
      const creditSales = Math.max(0, Number(body.credit_sales_inr) || 0);
      const expenses = Math.max(0, Number(body.expenses_inr) || 0);
      const actualCash = Math.max(0, Number(body.actual_cash_inr) || 0);
      const expectedCash = opening + cashSales - expenses;
      const variance = actualCash - expectedCash;

      const res = await query(
        `INSERT INTO erp_eod_closings (branch_code, closing_date, opening_cash_inr, cash_sales_inr, digital_sales_inr, credit_sales_inr, expenses_inr, expected_cash_inr, actual_cash_inr, variance_inr, closed_by, notes)
         VALUES (?, CURDATE(), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          branchCode,
          opening,
          cashSales,
          digitalSales,
          creditSales,
          expenses,
          expectedCash,
          actualCash,
          variance,
          String(body.closed_by || 'Store Cashier').trim(),
          String(body.notes || '').trim() || null,
        ]
      );
      const [closing] = await query('SELECT * FROM erp_eod_closings WHERE id = ?', [res.insertId]);
      return NextResponse.json({ ok: true, closing }, { status: 201 });
    }

    if (action === 'create_purchase') {
      const poNo = `PO-2026-${Math.floor(100 + Math.random() * 900)}`;
      const res = await query(
        `INSERT INTO erp_purchase_inwards (po_number, branch_code, supplier_name, supplier_gstin, total_pcs, total_inr, inward_status, notes)
         VALUES (?, ?, ?, ?, ?, ?, 'Ordered', ?)`,
        [
          poNo,
          String(body.branch_code || 'SURAT-HQ'),
          String(body.supplier_name || 'Ajmera Fashion Central Depot').trim(),
          String(body.supplier_gstin || '').trim().toUpperCase() || null,
          Math.max(1, Number(body.total_pcs) || 50),
          Math.max(100, Number(body.total_inr) || 25000),
          String(body.notes || '').trim() || null,
        ]
      );
      const [purchase] = await query('SELECT * FROM erp_purchase_inwards WHERE id = ?', [res.insertId]);
      return NextResponse.json({ ok: true, purchase }, { status: 201 });
    }

    if (action === 'create_jobwork') {
      const slipNo = `JOB-2026-${Math.floor(100 + Math.random() * 900)}`;
      const issued = Math.max(1, Number(body.issued_pcs) || 20);
      const rate = Math.max(1, Number(body.rate_per_pc) || 50);
      const branchCode = String(body.branch_code || 'SURAT-HQ');
      const rawCode = String(body.raw_material_code || '').trim().toUpperCase() || null;
      const rawQty = Math.max(0, Number(body.raw_qty_issued) || 0);
      const stage = ['Cutting', 'Dyeing', 'Embroidery', 'Stitching', 'Finishing'].includes(body.current_stage)
        ? body.current_stage
        : 'Cutting';

      if (rawCode && rawQty > 0) {
        await query(
          'UPDATE erp_raw_materials SET stock_qty = GREATEST(0, stock_qty - ?) WHERE branch_code = ? AND material_code = ?',
          [rawQty, branchCode, rawCode]
        );
      }

      const res = await query(
        `INSERT INTO erp_jobwork_slips (job_slip_no, branch_code, karigar_name, karigar_phone, process_type, sku_ref, raw_material_code, raw_qty_issued, current_stage, issued_pcs, received_pcs, rate_per_pc, total_job_cost, due_date, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, CURDATE() + INTERVAL 4 DAY, 'In Progress')`,
        [
          slipNo,
          branchCode,
          String(body.karigar_name || '').trim(),
          String(body.karigar_phone || '').trim() || null,
          body.process_type || 'Zari Embroidery',
          String(body.sku_ref || 'PAL-ADH-276').trim().toUpperCase(),
          rawCode,
          rawQty,
          stage,
          issued,
          rate,
          issued * rate,
        ]
      );
      const [job] = await query('SELECT * FROM erp_jobwork_slips WHERE id = ?', [res.insertId]);
      return NextResponse.json({ ok: true, job }, { status: 201 });
    }

    if (action === 'create_raw_material') {
      const branchCode = String(body.branch_code || 'SURAT-HQ');
      const code = String(body.material_code || '').trim().toUpperCase();
      const name = String(body.name || '').trim();
      if (!code || !name) return NextResponse.json({ error: 'Material code and name required.' }, { status: 400 });
      const res = await query(
        `INSERT INTO erp_raw_materials (branch_code, material_code, name, unit, stock_qty, min_alert_qty, rate_per_unit_inr, supplier_name)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          branchCode,
          code,
          name,
          body.unit || 'Meters',
          Math.max(0, Number(body.stock_qty) || 200),
          Math.max(1, Number(body.min_alert_qty) || 50),
          Math.max(1, Number(body.rate_per_unit_inr) || 85),
          String(body.supplier_name || 'Surat Grey Mill').trim(),
        ]
      );
      const [material] = await query('SELECT * FROM erp_raw_materials WHERE id = ?', [res.insertId]);
      return NextResponse.json({ ok: true, material }, { status: 201 });
    }

    if (action === 'create_staff') {
      const branchCode = String(body.branch_code || 'SURAT-HQ');
      const staffName = String(body.staff_name || '').trim();
      if (!staffName) return NextResponse.json({ error: 'Staff name required.' }, { status: 400 });
      const permMap = {
        'Store Owner': 'Full Modules, Multi-Branch, P&L & Staff Approvals',
        Accountant: 'GST Billing, Tally XML, GSTR-1, Expenses & EOD Close',
        'Cashier / POS': 'Fast POS Counter, Hold Bills, Print & Stock View',
        'Production Manager': 'Raw Materials, BoM Job Slips & Karigar Stages',
        'Dispatch / Godown': 'Sales Orders, QR Verification & Delivery Challans',
      };
      const roleTitle = permMap[body.role_title] ? body.role_title : 'Cashier / POS';
      const res = await query(
        `INSERT INTO erp_staff_roles (branch_code, staff_name, role_title, phone, permissions_summary, is_active)
         VALUES (?, ?, ?, ?, ?, 1)`,
        [branchCode, staffName, roleTitle, String(body.phone || '').trim() || null, permMap[roleTitle]]
      );
      const [staff] = await query('SELECT * FROM erp_staff_roles WHERE id = ?', [res.insertId]);
      return NextResponse.json({ ok: true, staff }, { status: 201 });
    }

    if (action === 'create_expense') {
      const res = await query(
        `INSERT INTO erp_expenses (branch_code, expense_head, amount_inr, notes, expense_date)
         VALUES (?, ?, ?, ?, ?)`,
        [
          String(body.branch_code || 'SURAT-HQ'),
          body.expense_head || 'Transport / Freight',
          Math.max(1, Number(body.amount_inr) || 500),
          String(body.notes || '').trim() || null,
          body.expense_date || new Date().toISOString().slice(0, 10),
        ]
      );
      const [expense] = await query('SELECT * FROM erp_expenses WHERE id = ?', [res.insertId]);
      return NextResponse.json({ ok: true, expense }, { status: 201 });
    }

    return NextResponse.json({ error: 'Unknown ERP action.' }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json();
    const { action, id } = body;
    if (!id) return NextResponse.json({ error: 'Record ID required.' }, { status: 400 });

    if (action === 'receive_purchase') {
      await query("UPDATE erp_purchase_inwards SET inward_status = 'Inward Received' WHERE id = ?", [id]);
      const [purchase] = await query('SELECT * FROM erp_purchase_inwards WHERE id = ?', [id]);
      return NextResponse.json({ ok: true, purchase });
    }

    if (action === 'complete_jobwork') {
      await query(
        "UPDATE erp_jobwork_slips SET status = 'Completed', current_stage = 'Completed', received_pcs = issued_pcs WHERE id = ?",
        [id]
      );
      const [job] = await query('SELECT * FROM erp_jobwork_slips WHERE id = ?', [id]);
      return NextResponse.json({ ok: true, job });
    }

    if (action === 'advance_job_stage') {
      const stages = ['Cutting', 'Dyeing', 'Embroidery', 'Stitching', 'Finishing', 'Completed'];
      const [curr] = await query('SELECT current_stage, issued_pcs FROM erp_jobwork_slips WHERE id = ? LIMIT 1', [id]);
      if (!curr) return NextResponse.json({ error: 'Job slip not found.' }, { status: 404 });
      const idx = stages.indexOf(curr.current_stage);
      const nextStage = stages[Math.min(stages.length - 1, idx + 1)] || 'Completed';
      const nextStatus = nextStage === 'Completed' ? 'Completed' : 'In Progress';
      await query(
        'UPDATE erp_jobwork_slips SET current_stage = ?, status = ?, received_pcs = CASE WHEN ? = "Completed" THEN issued_pcs ELSE received_pcs END WHERE id = ?',
        [nextStage, nextStatus, nextStage, id]
      );
      const [job] = await query('SELECT * FROM erp_jobwork_slips WHERE id = ?', [id]);
      return NextResponse.json({ ok: true, job });
    }

    if (action === 'adjust_raw_material') {
      const delta = Number(body.delta) || 0;
      await query('UPDATE erp_raw_materials SET stock_qty = GREATEST(0, stock_qty + ?) WHERE id = ?', [delta, id]);
      const [material] = await query('SELECT * FROM erp_raw_materials WHERE id = ?', [id]);
      return NextResponse.json({ ok: true, material });
    }

    if (action === 'toggle_staff') {
      const nextActive = body.is_active ? 1 : 0;
      await query('UPDATE erp_staff_roles SET is_active = ? WHERE id = ?', [nextActive, id]);
      const [staff] = await query('SELECT * FROM erp_staff_roles WHERE id = ?', [id]);
      return NextResponse.json({ ok: true, staff });
    }

    if (action === 'receive_transfer') {
      const [trf] = await query('SELECT * FROM erp_stock_transfers WHERE id = ? LIMIT 1', [id]);
      if (!trf || trf.status === 'Received') {
        return NextResponse.json({ error: 'Transfer already received or missing.' }, { status: 400 });
      }
      const [srcItem] = await query(
        'SELECT * FROM erp_inventory WHERE branch_code = ? AND sku = ? LIMIT 1',
        [trf.from_branch, trf.sku]
      );
      const [destExisting] = await query(
        'SELECT id FROM erp_inventory WHERE branch_code = ? AND sku = ? LIMIT 1',
        [trf.to_branch, trf.sku]
      );
      if (destExisting) {
        await query('UPDATE erp_inventory SET stock_qty = stock_qty + ? WHERE id = ?', [trf.qty, destExisting.id]);
      } else if (srcItem) {
        await query(
          `INSERT INTO erp_inventory (branch_code, sku, barcode, title, variant_size, color_shade, hsn_code, category_name, cost_price_inr, selling_price_inr, mrp_inr, gst_pct, stock_qty, min_alert_qty, location_rack, image_url)
           VALUES (?, ?, CONCAT('890', LPAD(FLOOR(100000 + RAND() * 899999), 6, '0')), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'TRF-INWARD', ?)`,
          [
            trf.to_branch,
            srcItem.sku,
            srcItem.title,
            srcItem.variant_size,
            srcItem.color_shade,
            srcItem.hsn_code,
            srcItem.category_name,
            srcItem.cost_price_inr,
            srcItem.selling_price_inr,
            srcItem.mrp_inr,
            srcItem.gst_pct,
            trf.qty,
            srcItem.min_alert_qty,
            srcItem.image_url,
          ]
        );
      }
      await query("UPDATE erp_stock_transfers SET status = 'Received' WHERE id = ?", [id]);
      const [transfer] = await query('SELECT * FROM erp_stock_transfers WHERE id = ?', [id]);
      return NextResponse.json({ ok: true, transfer });
    }

    return NextResponse.json({ error: 'Unknown patch action.' }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
