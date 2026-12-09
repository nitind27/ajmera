import { query } from './db';

export async function fetchErpBootstrap(requestedBranch = '') {
  const branches = await query('SELECT * FROM erp_branches WHERE is_active = 1 ORDER BY id ASC');
  const activeBranch =
    branches.find((b) => b.branch_code === String(requestedBranch || '').trim()) ||
    branches[0] ||
    null;
  const branchCode = activeBranch?.branch_code || 'SURAT-HQ';

  const [
    customers,
    inventory,
    invoices,
    payments,
    purchases,
    jobwork,
    expenses,
    agents,
    transfers,
    eodClosings,
    rawMaterials,
    salesOrders,
    staffRoles,
  ] = await Promise.all([
    query('SELECT * FROM erp_customers WHERE branch_code = ? ORDER BY id DESC', [branchCode]),
    query('SELECT * FROM erp_inventory WHERE branch_code = ? ORDER BY id DESC', [branchCode]),
    query('SELECT * FROM erp_invoices WHERE branch_code = ? ORDER BY id DESC LIMIT 80', [branchCode]),
    query('SELECT * FROM erp_payments WHERE branch_code = ? ORDER BY id DESC LIMIT 50', [branchCode]),
    query('SELECT * FROM erp_purchase_inwards WHERE branch_code = ? ORDER BY id DESC LIMIT 40', [branchCode]),
    query('SELECT * FROM erp_jobwork_slips WHERE branch_code = ? ORDER BY id DESC LIMIT 40', [branchCode]),
    query('SELECT * FROM erp_expenses WHERE branch_code = ? ORDER BY id DESC LIMIT 40', [branchCode]),
    query('SELECT * FROM erp_agents WHERE branch_code = ? ORDER BY id ASC', [branchCode]),
    query(
      'SELECT * FROM erp_stock_transfers WHERE from_branch = ? OR to_branch = ? ORDER BY id DESC LIMIT 40',
      [branchCode, branchCode]
    ),
    query('SELECT * FROM erp_eod_closings WHERE branch_code = ? ORDER BY id DESC LIMIT 20', [branchCode]),
    query('SELECT * FROM erp_raw_materials WHERE branch_code = ? ORDER BY id ASC', [branchCode]),
    query('SELECT * FROM erp_sales_orders WHERE branch_code = ? ORDER BY id DESC LIMIT 50', [branchCode]),
    query('SELECT * FROM erp_staff_roles WHERE branch_code = ? ORDER BY id ASC', [branchCode]),
  ]);

  const invoiceIds = invoices.map((i) => i.id);
  let itemsMap = {};
  if (invoiceIds.length > 0) {
    const placeholders = invoiceIds.map(() => '?').join(',');
    const allItems = await query(
      `SELECT * FROM erp_invoice_items WHERE invoice_id IN (${placeholders})`,
      invoiceIds
    );
    for (const item of allItems) {
      if (!itemsMap[item.invoice_id]) itemsMap[item.invoice_id] = [];
      itemsMap[item.invoice_id].push(item);
    }
  }

  return {
    branches,
    activeBranch,
    customers,
    inventory,
    invoices: invoices.map((inv) => ({ ...inv, items: itemsMap[inv.id] || [] })),
    payments,
    purchases,
    jobwork,
    expenses,
    agents,
    transfers,
    eodClosings,
    rawMaterials,
    salesOrders,
    staffRoles,
  };
}
