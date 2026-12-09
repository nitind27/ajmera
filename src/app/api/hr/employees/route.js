import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

const ALLOWED_CATS = [
  'Management & Office',
  'Sales & Counter',
  'Accounts & Billing',
  'Master & Karigar',
  'Packing & Dispatch',
  'Godown & Security',
];

export async function POST(request) {
  try {
    const body = await request.json();
    const branchCode = String(body.branch_code || 'SURAT-HQ').trim();
    const fullName = String(body.full_name || '').trim();
    const phone = String(body.phone || '').trim();
    const category = ALLOWED_CATS.includes(body.department_category) ? body.department_category : 'Sales & Counter';

    if (!fullName || !phone) {
      return NextResponse.json({ error: 'Employee full name and phone are required.' }, { status: 400 });
    }

    const empCode =
      String(body.emp_code || '').trim().toUpperCase() || `EMP-${Math.floor(400 + Math.random() * 599)}`;

    const res = await query(
      `INSERT INTO hr_employees
        (emp_code, branch_code, full_name, phone, department_category, designation, shift_timing, pay_type, basic_salary_inr, hra_inr, conveyance_inr, incentive_inr, ot_hourly_rate_inr, piece_rate_inr, pf_applicable, esic_applicable, bank_account_no, ifsc_code, upi_id, pan_no, joining_date, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        empCode,
        branchCode,
        fullName,
        phone,
        category,
        String(body.designation || 'Staff Executive').trim(),
        String(body.shift_timing || '09:30 AM - 07:30 PM').trim(),
        ['Monthly Fixed', 'Daily Wage', 'Piece Rate / Karigar'].includes(body.pay_type)
          ? body.pay_type
          : 'Monthly Fixed',
        Math.max(0, Number(body.basic_salary_inr) || 0),
        Math.max(0, Number(body.hra_inr) || 0),
        Math.max(0, Number(body.conveyance_inr) || 0),
        Math.max(0, Number(body.incentive_inr) || 0),
        Math.max(0, Number(body.ot_hourly_rate_inr) || 0),
        Math.max(0, Number(body.piece_rate_inr) || 0),
        body.pf_applicable ? 1 : 0,
        body.esic_applicable ? 1 : 0,
        String(body.bank_account_no || '').trim() || null,
        String(body.ifsc_code || '').trim().toUpperCase() || null,
        String(body.upi_id || '').trim() || null,
        String(body.pan_no || '').trim().toUpperCase() || null,
        body.joining_date || new Date().toISOString().slice(0, 10),
      ]
    );

    const [employee] = await query('SELECT * FROM hr_employees WHERE id = ?', [res.insertId]);
    return NextResponse.json(
      {
        ok: true,
        employee: {
          ...employee,
          pending_advance_inr: 0,
          monthStats: { present: 0, halfDay: 0, absent: 0, paidLeave: 0, weekOff: 0, otHours: 0, pieces: 0 },
        },
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json();
    const id = Number(body.id);
    if (!id) return NextResponse.json({ error: 'Employee ID required.' }, { status: 400 });

    if (body.toggle_active !== undefined) {
      await query('UPDATE hr_employees SET is_active = ? WHERE id = ?', [body.toggle_active ? 1 : 0, id]);
    } else {
      await query(
        `UPDATE hr_employees
         SET full_name = ?, phone = ?, department_category = ?, designation = ?, pay_type = ?,
             basic_salary_inr = ?, hra_inr = ?, conveyance_inr = ?, incentive_inr = ?, ot_hourly_rate_inr = ?, piece_rate_inr = ?,
             pf_applicable = ?, esic_applicable = ?, bank_account_no = ?, ifsc_code = ?
         WHERE id = ?`,
        [
          String(body.full_name || '').trim(),
          String(body.phone || '').trim(),
          ALLOWED_CATS.includes(body.department_category) ? body.department_category : 'Sales & Counter',
          String(body.designation || '').trim(),
          body.pay_type || 'Monthly Fixed',
          Math.max(0, Number(body.basic_salary_inr) || 0),
          Math.max(0, Number(body.hra_inr) || 0),
          Math.max(0, Number(body.conveyance_inr) || 0),
          Math.max(0, Number(body.incentive_inr) || 0),
          Math.max(0, Number(body.ot_hourly_rate_inr) || 0),
          Math.max(0, Number(body.piece_rate_inr) || 0),
          body.pf_applicable ? 1 : 0,
          body.esic_applicable ? 1 : 0,
          String(body.bank_account_no || '').trim() || null,
          String(body.ifsc_code || '').trim().toUpperCase() || null,
          id,
        ]
      );
    }

    const [employee] = await query('SELECT * FROM hr_employees WHERE id = ?', [id]);
    return NextResponse.json({ ok: true, employee });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
