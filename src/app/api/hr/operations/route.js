import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function POST(request) {
  try {
    const body = await request.json();
    const { action } = body;
    const branchCode = String(body.branch_code || 'SURAT-HQ').trim();

    if (action === 'kiosk_punch') {
      const empCode = String(body.emp_code || '').trim().toUpperCase();
      const mode = body.mode === 'OUT' ? 'OUT' : 'IN';
      if (!empCode) return NextResponse.json({ error: 'Enter Employee Code (e.g. EMP-103).' }, { status: 400 });

      const [emp] = await query(
        'SELECT id, emp_code, full_name, department_category FROM hr_employees WHERE emp_code = ? AND branch_code = ? AND is_active = 1 LIMIT 1',
        [empCode, branchCode]
      );
      if (!emp) return NextResponse.json({ error: `Staff ${empCode} not active in ${branchCode}.` }, { status: 404 });

      const now = new Date();
      const hhmm = now.toTimeString().slice(0, 5);
      const today = now.toISOString().slice(0, 10);

      if (mode === 'IN') {
        await query(
          `INSERT INTO hr_attendance (employee_id, branch_code, att_date, status, check_in_time, remarks)
           VALUES (?, ?, ?, 'Present', ?, 'QR / Kiosk Punch-In')
           ON DUPLICATE KEY UPDATE status = 'Present', check_in_time = VALUES(check_in_time), remarks = 'QR / Kiosk Punch-In'`,
          [emp.id, branchCode, today, hhmm]
        );
      } else {
        await query(
          `INSERT INTO hr_attendance (employee_id, branch_code, att_date, status, check_out_time, remarks)
           VALUES (?, ?, ?, 'Present', ?, 'QR / Kiosk Punch-Out')
           ON DUPLICATE KEY UPDATE check_out_time = VALUES(check_out_time), remarks = 'QR / Kiosk Punch-Out'`,
          [emp.id, branchCode, today, hhmm]
        );
      }

      return NextResponse.json({
        ok: true,
        punch: { emp_code: emp.emp_code, full_name: emp.full_name, mode, time: hhmm, date: today },
      });
    }

    if (action === 'create_leave') {
      const empId = Number(body.employee_id);
      if (!empId || !body.from_date || !body.to_date) {
        return NextResponse.json({ error: 'Employee & dates are required.' }, { status: 400 });
      }
      const d1 = new Date(body.from_date);
      const d2 = new Date(body.to_date);
      const days = Math.max(1, Math.round((d2 - d1) / (1000 * 60 * 60 * 24)) + 1);

      const res = await query(
        `INSERT INTO hr_leave_requests (employee_id, branch_code, leave_type, from_date, to_date, days_count, reason, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending')`,
        [empId, branchCode, body.leave_type || 'Casual Leave', body.from_date, body.to_date, days, String(body.reason || 'Personal Leave').trim()]
      );
      const [leave] = await query('SELECT * FROM hr_leave_requests WHERE id = ?', [res.insertId]);
      return NextResponse.json({ ok: true, leave }, { status: 201 });
    }

    if (action === 'create_holiday') {
      if (!body.holiday_date || !body.title) {
        return NextResponse.json({ error: 'Holiday date and title required.' }, { status: 400 });
      }
      const res = await query(
        `INSERT INTO hr_holidays (branch_code, holiday_date, title, holiday_type) VALUES (?, ?, ?, ?)`,
        [body.all_branches ? 'ALL' : branchCode, body.holiday_date, String(body.title).trim(), body.holiday_type || 'Regional Festival']
      );
      const [holiday] = await query('SELECT * FROM hr_holidays WHERE id = ?', [res.insertId]);
      return NextResponse.json({ ok: true, holiday }, { status: 201 });
    }

    if (action === 'create_reimbursement') {
      const empId = Number(body.employee_id);
      const amt = Math.max(1, Number(body.amount_inr) || 0);
      if (!empId || !amt) return NextResponse.json({ error: 'Employee and amount required.' }, { status: 400 });

      const res = await query(
        `INSERT INTO hr_reimbursements (employee_id, branch_code, claim_type, amount_inr, claim_date, description, status)
         VALUES (?, ?, ?, ?, ?, ?, 'Pending')`,
        [empId, branchCode, body.claim_type || 'Market Travel / TA', amt, body.claim_date || new Date().toISOString().slice(0, 10), String(body.description || '').trim()]
      );
      const [claim] = await query('SELECT * FROM hr_reimbursements WHERE id = ?', [res.insertId]);
      return NextResponse.json({ ok: true, claim }, { status: 201 });
    }

    if (action === 'post_pf_challan') {
      const amt = Math.max(1, Number(body.amount_inr) || 0);
      const month = String(body.pay_month || new Date().toISOString().slice(0, 7));
      const vchNo = `PF-CHALLAN-${branchCode}-${month.replace('-', '')}`;
      await query(
        `INSERT INTO hr_tally_ledgers (voucher_no, branch_code, voucher_type, debit_ledger, credit_ledger, amount_inr, narration, voucher_date)
         VALUES (?, ?, 'PF/ESIC Challan', 'PF, ESIC & PT Statutory Payable A/c', 'HDFC Bank A/c', ?, ?, CURDATE())
         ON DUPLICATE KEY UPDATE amount_inr = VALUES(amount_inr)`,
        [vchNo, branchCode, amt, `Monthly EPF + ESIC + PT Statutory Deposit for ${month}`]
      );
      const [voucher] = await query('SELECT * FROM hr_tally_ledgers WHERE voucher_no = ?', [vchNo]);
      return NextResponse.json({ ok: true, voucher }, { status: 201 });
    }

    return NextResponse.json({ error: 'Unknown HR operation.' }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json();
    const { action } = body;

    if (action === 'update_leave_status') {
      const id = Number(body.id);
      const status = ['Pending', 'Approved', 'Rejected'].includes(body.status) ? body.status : 'Approved';
      await query('UPDATE hr_leave_requests SET status = ? WHERE id = ?', [status, id]);
      const [leave] = await query('SELECT * FROM hr_leave_requests WHERE id = ?', [id]);
      if (status === 'Approved' && leave && leave.leave_type !== 'Unpaid / LWP') {
        const dStr = String(leave.from_date).slice(0, 10);
        await query(
          `INSERT INTO hr_attendance (employee_id, branch_code, att_date, status, remarks)
           VALUES (?, ?, ?, 'Paid Leave', ?)
           ON DUPLICATE KEY UPDATE status = 'Paid Leave', remarks = VALUES(remarks)`,
          [leave.employee_id, leave.branch_code, dStr, `${leave.leave_type} Approved`]
        );
      }
      return NextResponse.json({ ok: true, leave });
    }

    if (action === 'update_reimbursement') {
      const id = Number(body.id);
      const status = body.status === 'Rejected' ? 'Rejected' : 'Approved & Paid';
      await query('UPDATE hr_reimbursements SET status = ? WHERE id = ?', [status, id]);
      const [claim] = await query('SELECT * FROM hr_reimbursements WHERE id = ?', [id]);
      if (status === 'Approved & Paid' && claim) {
        const [emp] = await query('SELECT full_name FROM hr_employees WHERE id = ?', [claim.employee_id]);
        const vchNo = `EXP-HR-${claim.id}`;
        await query(
          `INSERT IGNORE INTO hr_tally_ledgers (voucher_no, branch_code, voucher_type, debit_ledger, credit_ledger, amount_inr, narration, voucher_date)
           VALUES (?, ?, 'Staff Reimbursement', 'Staff Conveyance & Welfare Expenses A/c', 'Cash / UPI Imprest A/c', ?, ?, CURDATE())`,
          [vchNo, claim.branch_code, claim.amount_inr, `${claim.claim_type} reimbursed to ${emp?.full_name || 'Staff'}`]
        );
      }
      return NextResponse.json({ ok: true, claim });
    }

    if (action === 'update_target_incentive') {
      const empId = Number(body.employee_id);
      const target = Math.max(0, Number(body.sales_target_inr) || 0);
      const achieved = Math.max(0, Number(body.sales_achieved_inr) || 0);
      const incentive = Math.max(0, Number(body.incentive_inr) || 0);
      await query(
        'UPDATE hr_employees SET sales_target_inr = ?, sales_achieved_inr = ?, incentive_inr = ? WHERE id = ?',
        [target, achieved, incentive, empId]
      );
      const [emp] = await query('SELECT * FROM hr_employees WHERE id = ?', [empId]);
      return NextResponse.json({ ok: true, employee: emp });
    }

    if (action === 'update_shift_kyc') {
      const empId = Number(body.employee_id);
      await query(
        `UPDATE hr_employees
         SET shift_timing = ?, weekly_off_day = ?, kyc_aadhaar = ?, kyc_pan = ?, kyc_bank = ?, assets_issued = ?
         WHERE id = ?`,
        [
          String(body.shift_timing || '09:30 AM - 07:30 PM'),
          String(body.weekly_off_day || 'Wednesday'),
          body.kyc_aadhaar ? 1 : 0,
          body.kyc_pan ? 1 : 0,
          body.kyc_bank ? 1 : 0,
          String(body.assets_issued || ''),
          empId,
        ]
      );
      const [emp] = await query('SELECT * FROM hr_employees WHERE id = ?', [empId]);
      return NextResponse.json({ ok: true, employee: emp });
    }

    return NextResponse.json({ error: 'Unknown HR patch action.' }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
