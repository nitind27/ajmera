import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

const ALLOWED_STATUS = ['Present', 'Half Day', 'Absent', 'Paid Leave', 'Week Off'];

export async function POST(request) {
  try {
    const body = await request.json();
    const records = Array.isArray(body.records) ? body.records : [body];

    for (const r of records) {
      const empId = Number(r.employee_id);
      const branchCode = String(r.branch_code || 'SURAT-HQ').trim();
      const attDate = String(r.att_date || new Date().toISOString().slice(0, 10)).slice(0, 10);
      const status = ALLOWED_STATUS.includes(r.status) ? r.status : 'Present';
      if (!empId) continue;

      await query(
        `INSERT INTO hr_attendance
          (employee_id, branch_code, att_date, status, check_in_time, check_out_time, overtime_hours, pieces_completed, remarks)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           status = VALUES(status),
           check_in_time = VALUES(check_in_time),
           check_out_time = VALUES(check_out_time),
           overtime_hours = VALUES(overtime_hours),
           pieces_completed = VALUES(pieces_completed),
           remarks = VALUES(remarks)`,
        [
          empId,
          branchCode,
          attDate,
          status,
          String(r.check_in_time || '09:30'),
          String(r.check_out_time || '19:30'),
          Math.max(0, Number(r.overtime_hours) || 0),
          Math.max(0, Number(r.pieces_completed) || 0),
          String(r.remarks || '').trim() || null,
        ]
      );
    }

    return NextResponse.json({ ok: true, count: records.length });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
