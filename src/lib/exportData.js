import { query } from './db';
export { INCOTERMS_GUIDE, HSN_TEXTILE_GUIDE } from './exportConstants';

export async function fetchExportBootstrap() {
  const [
    profileRows,
    fxRates,
    buyers,
    rawShipments,
    cartons,
    remittances,
    incentives,
    tallyVouchers,
    skus,
  ] = await Promise.all([
    query('SELECT * FROM exp_compliance_profile WHERE id = 1 LIMIT 1'),
    query('SELECT * FROM exp_fx_rates ORDER BY currency_code ASC'),
    query('SELECT * FROM exp_buyers ORDER BY id DESC'),
    query('SELECT * FROM exp_shipments ORDER BY id DESC LIMIT 80'),
    query('SELECT * FROM exp_cartons ORDER BY shipment_id DESC, id ASC'),
    query('SELECT * FROM exp_remittances ORDER BY id DESC LIMIT 60'),
    query('SELECT * FROM exp_incentives ORDER BY id DESC LIMIT 60'),
    query('SELECT * FROM exp_tally_ledgers ORDER BY id DESC LIMIT 100'),
    query(
      "SELECT sku, title, hsn_code, category_name, selling_price_inr, image_url FROM erp_inventory WHERE branch_code = 'SURAT-HQ' ORDER BY id ASC LIMIT 50"
    ),
  ]);

  const cartonsByShipment = {};
  for (const c of cartons) {
    if (!cartonsByShipment[c.shipment_id]) cartonsByShipment[c.shipment_id] = [];
    cartonsByShipment[c.shipment_id].push(c);
  }

  const shipments = rawShipments.map((s) => {
    let lineItems = [];
    try {
      lineItems = JSON.parse(s.line_items_json || '[]');
    } catch {
      lineItems = [];
    }
    return {
      ...s,
      line_items: lineItems,
      cartons: cartonsByShipment[s.id] || [],
    };
  });

  return {
    compliance: profileRows[0] || null,
    fxRates,
    buyers,
    shipments,
    cartons,
    remittances,
    incentives,
    tallyVouchers,
    skus,
  };
}
