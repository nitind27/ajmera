import { query } from './db';

export async function fetchHrBootstrap(requestedBranch = '', payMonth = '', attDate = '') {
  const branches = await query('SELECT * FROM erp_branches WHERE is_active = 1 ORDER BY id ASC');
  const activeBranch =
    branches.find((b) => b.branch_code === String(requestedBranch || '').trim()) ||
    branches[0] ||
    null;
  const branchCode = activeBranch?.branch_code || 'SURAT-HQ';
  const month = payMonth || new Date().toISOString().slice(0, 7);
  const date = attDate || new Date().toISOString().slice(0, 10);

  const [
    employees,
    dayAttendance,
    monthAttendance,
    advances,
    payrollRuns,
    tallyVouchers,
    leaveRequests,
    holidays,
    reimbursements,
  ] = await Promise.all([
    query('SELECT * FROM hr_employees WHERE branch_code = ? ORDER BY department_category ASC, id ASC', [branchCode]),
    query('SELECT * FROM hr_attendance WHERE branch_code = ? AND att_date = ?', [branchCode, date]),
    query('SELECT * FROM hr_attendance WHERE branch_code = ? AND DATE_FORMAT(att_date, "%Y-%m") = ?', [branchCode, month]),
    query('SELECT * FROM hr_advances_loans WHERE branch_code = ? ORDER BY id DESC LIMIT 60', [branchCode]),
    query('SELECT * FROM hr_payroll_runs WHERE branch_code = ? AND pay_month = ? ORDER BY id ASC', [branchCode, month]),
    query('SELECT * FROM hr_tally_ledgers WHERE branch_code = ? ORDER BY id DESC LIMIT 80', [branchCode]),
    query('SELECT * FROM hr_leave_requests WHERE branch_code = ? ORDER BY id DESC LIMIT 50', [branchCode]),
    query("SELECT * FROM hr_holidays WHERE branch_code IN ('ALL', ?) ORDER BY holiday_date ASC", [branchCode]),
    query('SELECT * FROM hr_reimbursements WHERE branch_code = ? ORDER BY id DESC LIMIT 50', [branchCode]),
  ]);

  const attMap = {};
  for (const a of monthAttendance) {
    if (!attMap[a.employee_id]) {
      attMap[a.employee_id] = { present: 0, halfDay: 0, absent: 0, paidLeave: 0, weekOff: 0, otHours: 0, pieces: 0 };
    }
    const st = attMap[a.employee_id];
    if (a.status === 'Present') st.present += 1;
    else if (a.status === 'Half Day') st.halfDay += 1;
    else if (a.status === 'Absent') st.absent += 1;
    else if (a.status === 'Paid Leave') st.paidLeave += 1;
    else if (a.status === 'Week Off') st.weekOff += 1;
    st.otHours += Number(a.overtime_hours || 0);
    st.pieces += Number(a.pieces_completed || 0);
  }

  const advMap = {};
  for (const ad of advances) {
    if (ad.status === 'Open' && ad.txn_type !== 'Salary Deduction') {
      advMap[ad.employee_id] = (advMap[ad.employee_id] || 0) + Number(ad.amount_inr || 0);
    }
  }

  const enrichedEmployees = employees.map((emp) => ({
    ...emp,
    pending_advance_inr: advMap[emp.id] || 0,
    monthStats: attMap[emp.id] || { present: 0, halfDay: 0, absent: 0, paidLeave: 0, weekOff: 0, otHours: 0, pieces: 0 },
  }));

  return {
    branches,
    activeBranch,
    payMonth: month,
    attDate: date,
    employees: enrichedEmployees,
    dayAttendance,
    monthAttendance,
    advances,
    payrollRuns,
    tallyVouchers,
    leaveRequests,
    holidays,
    reimbursements,
  };
}
