import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function POST(request) {
  try {
    const body = await request.json();
    const employeeId = Number(body.employee_id);
    const branchCode = String(body.branch_code || 'SURAT-HQ').trim();
    const amountInr = Math.max(1, Number(body.amount_inr) || 0);
    const txnType = ['Advance / Upaad', 'Festival Loan', 'Salary Deduction'].includes(body.txn_type)
      ? body.txn_type
      : 'Advance / Upaad';
    const paymentMode = String(body.payment_mode || 'Cash').trim();
    const txnDate = body.txn_date || new Date().toISOString().slice(0, 10);

    if (!employeeId || !amountInr) {
      return NextResponse.json({ error: 'Employee and positive amount are required.' }, { status: 400 });
    }

    const [emp] = await query('SELECT full_name FROM hr_employees WHERE id = ? LIMIT 1', [employeeId]);
    if (!emp) return NextResponse.json({ error: 'Employee not found.' }, { status: 404 });

    const res = await query(
      `INSERT INTO hr_advances_loans (employee_id, branch_code, txn_type, amount_inr, payment_mode, reason, txn_date, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        employeeId,
        branchCode,
        txnType,
        amountInr,
        paymentMode,
        String(body.reason || 'Staff Upaad').trim(),
        txnDate,
        txnType === 'Salary Deduction' ? 'Recovered' : 'Open',
      ]
    );

    if (txnType !== 'Salary Deduction') {
      const vchNo = `VCH-HR-${Math.floor(1000 + Math.random() * 9000)}`;
      await query(
        `INSERT INTO hr_tally_ledgers (voucher_no, branch_code, voucher_type, debit_ledger, credit_ledger, amount_inr, narration, voucher_date)
         VALUES (?, ?, 'Advance Given', ?, ?, ?, ?, ?)`,
        [
          vchNo,
          branchCode,
          `Staff Advance - ${emp.full_name}`,
          paymentMode === 'Cash' ? 'Cash Counter A/c' : 'HDFC Bank A/c',
          amountInr,
          `${txnType}: ${body.reason || 'Salary Advance'}`,
          txnDate,
        ]
      );
    }

    const [advance] = await query('SELECT * FROM hr_advances_loans WHERE id = ?', [res.insertId]);
    return NextResponse.json({ ok: true, advance }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
