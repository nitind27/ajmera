import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function POST(request) {
  try {
    const body = await request.json();
    const { action } = body;

    if (action === 'add_carton') {
      const shipmentId = Number(body.shipment_id);
      if (!shipmentId || !body.carton_no || !body.contents_summary) {
        return NextResponse.json({ error: 'Shipment, Carton No & Contents are required.' }, { status: 400 });
      }
      const dims = String(body.box_dimensions_cm || '60x40x40').trim();
      const parts = dims.split('x').map((n) => Math.max(1, Number(n) || 40));
      const cbm = parts.length === 3 ? Number(((parts[0] * parts[1] * parts[2]) / 1000000).toFixed(4)) : Number(body.cbm || 0.096);

      const res = await query(
        `INSERT INTO exp_cartons (
          shipment_id, carton_no, box_dimensions_cm, cbm, net_wt_kg, gross_wt_kg, pieces_count, contents_summary, barcode_sscc, moisture_qc_ok
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          shipmentId,
          String(body.carton_no).trim().toUpperCase(),
          dims,
          cbm,
          Number(body.net_wt_kg) || 20,
          Number(body.gross_wt_kg) || 22.5,
          Number(body.pieces_count) || 40,
          String(body.contents_summary).trim(),
          String(body.barcode_sscc || `SSCC-${Date.now().toString().slice(-8)}`).trim(),
          body.moisture_qc_ok === false ? 0 : 1,
        ]
      );
      const [carton] = await query('SELECT * FROM exp_cartons WHERE id = ?', [res.insertId]);
      return NextResponse.json({ ok: true, carton }, { status: 201 });
    }

    if (action === 'record_remittance') {
      const shipmentId = Number(body.shipment_id);
      const receivedFx = Math.max(0.01, Number(body.received_fx) || 0);
      const realizedRate = Math.max(0.1, Number(body.realized_fx_rate) || 0);
      if (!shipmentId || !receivedFx || !realizedRate) {
        return NextResponse.json({ error: 'Shipment, Received FX Amount & Bank Credit Rate are required.' }, { status: 400 });
      }

      const [ship] = await query('SELECT * FROM exp_shipments WHERE id = ? LIMIT 1', [shipmentId]);
      if (!ship) return NextResponse.json({ error: 'Shipment not found.' }, { status: 404 });

      const invoicedRate = Number(ship.fx_rate_locked || realizedRate);
      const realizedInr = Number((receivedFx * realizedRate).toFixed(2));
      const invoicedInrEquiv = Number((receivedFx * invoicedRate).toFixed(2));
      const fxGainLossInr = Number((realizedInr - invoicedInrEquiv).toFixed(2));
      const rDate = body.receipt_date || new Date().toISOString().slice(0, 10);
      const uetr = String(body.bank_ref_uetr || `HDFC-UETR-${Date.now().toString().slice(-7)}`).trim();
      const firc = String(body.firc_ebrc_no || `FIRC/2026/SUR/${Date.now().toString().slice(-5)}`).trim();

      const res = await query(
        `INSERT INTO exp_remittances (
          shipment_id, shipment_no, buyer_name, remittance_type, bank_ref_uetr, firc_ebrc_no,
          currency_code, received_fx, invoiced_fx_rate, realized_fx_rate, realized_inr,
          bank_charges_fx, forex_gain_loss_inr, ebrc_status, receipt_date
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          ship.id,
          ship.shipment_no,
          ship.buyer_name,
          body.remittance_type || '100% TT Advance',
          uetr,
          firc,
          ship.currency_code,
          receivedFx,
          invoicedRate,
          realizedRate,
          realizedInr,
          Number(body.bank_charges_fx ?? 25),
          fxGainLossInr,
          body.ebrc_status || 'FIRC Issued (Pending e-BRC)',
          rDate,
        ]
      );

      // Post Tally Forex Receipt Voucher
      const suf = Date.now().toString().slice(-5);
      await query(
        `INSERT INTO exp_tally_ledgers (
          voucher_no, shipment_no, voucher_type, debit_ledger, credit_ledger, amount_inr, narration, voucher_date
        ) VALUES (?, ?, 'Forex Receipt', 'HDFC Bank EEFC / Trade Desk A/c', ?, ?, ?, ?)`,
        [
          `EXP-FXR-${suf}`,
          ship.shipment_no,
          `${ship.buyer_name} (${ship.destination_country} Debtors)`,
          realizedInr,
          `Inward Remittance ${ship.currency_code} ${receivedFx} @ Rs ${realizedRate} (${firc})`,
          rDate,
        ]
      );

      // Post Forex Gain/Loss Tally Voucher if non-zero
      if (Math.abs(fxGainLossInr) >= 1) {
        const isGain = fxGainLossInr > 0;
        await query(
          `INSERT INTO exp_tally_ledgers (
            voucher_no, shipment_no, voucher_type, debit_ledger, credit_ledger, amount_inr, narration, voucher_date
          ) VALUES (?, ?, 'Forex Gain/Loss', ?, ?, ?, ?, ?)`,
          [
            `EXP-FXG-${suf}`,
            ship.shipment_no,
            isGain ? 'HDFC Bank EEFC / Trade Desk A/c' : 'Foreign Exchange Fluctuation Loss A/c',
            isGain ? 'Foreign Exchange Fluctuation Gain A/c' : 'HDFC Bank EEFC / Trade Desk A/c',
            Math.abs(fxGainLossInr),
            `FEMA FX ${isGain ? 'Gain' : 'Loss'}: Bank @ ${realizedRate} vs Inv @ ${invoicedRate}`,
            rDate,
          ]
        );
      }

      const [remittance] = await query('SELECT * FROM exp_remittances WHERE id = ?', [res.insertId]);
      return NextResponse.json({ ok: true, remittance }, { status: 201 });
    }

    return NextResponse.json({ error: 'Unknown export operation.' }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json();
    const { action } = body;

    if (action === 'update_ebrc') {
      const id = Number(body.id);
      const status = body.ebrc_status || 'DGFT e-BRC Realized';
      const ebrcNo = body.firc_ebrc_no ? String(body.firc_ebrc_no).trim() : null;
      await query(
        'UPDATE exp_remittances SET ebrc_status = ?, firc_ebrc_no = COALESCE(?, firc_ebrc_no) WHERE id = ?',
        [status, ebrcNo, id]
      );
      const [remittance] = await query('SELECT * FROM exp_remittances WHERE id = ?', [id]);
      if (status === 'DGFT e-BRC Realized' && remittance) {
        await query("UPDATE exp_shipments SET stage = 'Delivered & e-BRC Closed' WHERE id = ?", [remittance.shipment_id]);
      }
      return NextResponse.json({ ok: true, remittance });
    }

    if (action === 'update_incentive') {
      const id = Number(body.id);
      const status = body.claim_status || 'Credited to ICEGATE/Bank';
      const scrollNo = body.scroll_no ? String(body.scroll_no).trim() : `ICEGATE-SCR-${Date.now().toString().slice(-6)}`;
      await query('UPDATE exp_incentives SET claim_status = ?, scroll_no = ? WHERE id = ?', [status, scrollNo, id]);
      const [incentive] = await query('SELECT * FROM exp_incentives WHERE id = ?', [id]);

      if (status === 'Credited to ICEGATE/Bank' && incentive) {
        const totalBenefit = Number((Number(incentive.rodtep_inr) + Number(incentive.dbk_inr)).toFixed(2));
        await query(
          `INSERT INTO exp_tally_ledgers (
            voucher_no, shipment_no, voucher_type, debit_ledger, credit_ledger, amount_inr, narration, voucher_date
          ) VALUES (?, ?, 'RoDTEP/DBK Incentive', 'DGFT RoDTEP e-Scrip & Customs DBK A/c', 'Export Incentives Income A/c', ?, ?, CURDATE())
          ON DUPLICATE KEY UPDATE amount_inr = VALUES(amount_inr)`,
          [
            `EXP-INC-${incentive.id}`,
            incentive.shipment_no,
            totalBenefit,
            `RoDTEP Rs ${incentive.rodtep_inr} + DBK Rs ${incentive.dbk_inr} (${scrollNo})`,
          ]
        );
      }

      return NextResponse.json({ ok: true, incentive });
    }

    if (action === 'update_fx_rate') {
      const code = String(body.currency_code || '').toUpperCase();
      await query(
        'UPDATE exp_fx_rates SET rbi_rate = ?, bank_buy_rate = ?, forward_hedge_rate = ? WHERE currency_code = ?',
        [Number(body.rbi_rate), Number(body.bank_buy_rate), Number(body.forward_hedge_rate), code]
      );
      const [rate] = await query('SELECT * FROM exp_fx_rates WHERE currency_code = ?', [code]);
      return NextResponse.json({ ok: true, rate });
    }

    if (action === 'update_compliance') {
      await query(
        `UPDATE exp_compliance_profile SET
          iec_code = ?, ad_code = ?, lut_arn = ?, lut_fy = ?, gstin = ?, rcmc_texprocil = ?,
          bank_name = ?, bank_swift = ?, bank_account = ?, bank_ifsc = ?, default_port_loading = ?
         WHERE id = 1`,
        [
          String(body.iec_code || '').trim(),
          String(body.ad_code || '').trim(),
          String(body.lut_arn || '').trim(),
          String(body.lut_fy || '2026-27').trim(),
          String(body.gstin || '').trim(),
          String(body.rcmc_texprocil || '').trim(),
          String(body.bank_name || '').trim(),
          String(body.bank_swift || '').trim(),
          String(body.bank_account || '').trim(),
          String(body.bank_ifsc || '').trim(),
          String(body.default_port_loading || '').trim(),
        ]
      );
      const [compliance] = await query('SELECT * FROM exp_compliance_profile WHERE id = 1');
      return NextResponse.json({ ok: true, compliance });
    }

    return NextResponse.json({ error: 'Unknown export patch action.' }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
