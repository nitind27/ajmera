'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Users,
  CalendarCheck,
  Wallet,
  IndianRupee,
  FileSpreadsheet,
  Plus,
  Printer,
  CheckCircle2,
  Download,
  ExternalLink,
  Menu,
  X,
  MessageCircle,
  Pencil,
  Clock,
  Receipt,
  CalendarDays,
  Target,
  Award,
  FileCheck2,
  LogOut,
} from 'lucide-react';
import { formatMoney } from '@/lib/siteData';
import StaffPayslipPrint, { StaffAppointmentLetterPrint } from './StaffPayslipPrint';
import {
  HrMusterRollAndKiosk,
  HrLeavesAndHolidaysTab,
  HrTargetsKycRosterTab,
  HrReimbursementsTab,
} from './StaffAdvancedModules';

const STAFF_CATEGORIES = [
  'Management & Office',
  'Sales & Counter',
  'Accounts & Billing',
  'Master & Karigar',
  'Packing & Dispatch',
  'Godown & Security',
];

const ATT_STATUSES = ['Present', 'Half Day', 'Absent', 'Paid Leave', 'Week Off'];

function downloadCsv(filename, rows) {
  if (!rows || rows.length === 0) return;
  const keys = Object.keys(rows[0]);
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = [keys.join(','), ...rows.map((r) => keys.map((k) => esc(r[k])).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function StaffHrErpClient({ initialData, currentUser }) {
  const [tab, setTab] = useState('overview');

  const handleLogout = async () => {
    await fetch('/api/admin/auth', { method: 'DELETE' });
    window.location.reload();
  };
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [loading, setLoading] = useState(false);

  const [branches] = useState(initialData.branches || []);
  const [activeBranch, setActiveBranch] = useState(initialData.activeBranch || initialData.branches?.[0]);
  const [payMonth, setPayMonth] = useState(initialData.payMonth || new Date().toISOString().slice(0, 7));
  const [attDate, setAttDate] = useState(initialData.attDate || new Date().toISOString().slice(0, 10));

  const [employees, setEmployees] = useState(initialData.employees || []);
  const [monthAttendance, setMonthAttendance] = useState(initialData.monthAttendance || []);
  const [advances, setAdvances] = useState(initialData.advances || []);
  const [payrollRuns, setPayrollRuns] = useState(initialData.payrollRuns || []);
  const [tallyVouchers, setTallyVouchers] = useState(initialData.tallyVouchers || []);
  const [leaveRequests, setLeaveRequests] = useState(initialData.leaveRequests || []);
  const [holidays, setHolidays] = useState(initialData.holidays || []);
  const [reimbursements, setReimbursements] = useState(initialData.reimbursements || []);

  // Category filter
  const [catFilter, setCatFilter] = useState('All');

  // Attendance register editable map keyed by employee_id
  const [attDraft, setAttDraft] = useState(() => {
    const map = {};
    for (const emp of initialData.employees || []) {
      const rec = (initialData.dayAttendance || []).find((a) => a.employee_id === emp.id);
      map[emp.id] = {
        status: rec?.status || 'Present',
        check_in_time: rec?.check_in_time || '09:30',
        check_out_time: rec?.check_out_time || '19:30',
        overtime_hours: rec?.overtime_hours ?? 0,
        pieces_completed: rec?.pieces_completed ?? 0,
      };
    }
    return map;
  });

  // Modals & Print Engine
  const [empModalOpen, setEmpModalOpen] = useState(false);
  const [empForm, setEmpForm] = useState({
    id: null,
    emp_code: '',
    full_name: '',
    phone: '',
    department_category: 'Sales & Counter',
    designation: 'Showroom Sales Advisor',
    shift_timing: '09:30 AM - 07:30 PM',
    pay_type: 'Monthly Fixed',
    basic_salary_inr: 15000,
    hra_inr: 3000,
    conveyance_inr: 1500,
    incentive_inr: 1000,
    ot_hourly_rate_inr: 120,
    piece_rate_inr: 0,
    pf_applicable: 1,
    esic_applicable: 1,
    bank_account_no: '',
    ifsc_code: '',
  });
  const [advForm, setAdvForm] = useState({
    employee_id: initialData.employees?.[0]?.id || '',
    txn_type: 'Advance / Upaad',
    amount_inr: 2000,
    payment_mode: 'Cash',
    reason: 'Personal Upaad / Kharchi',
  });
  const [previewSlip, setPreviewSlip] = useState(null);
  const [printSlipJob, setPrintSlipJob] = useState(null);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const reloadBootstrap = async (branchCode, nextMonth = payMonth, nextDate = attDate) => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/hr/bootstrap?branch=${encodeURIComponent(branchCode)}&month=${encodeURIComponent(
          nextMonth
        )}&date=${encodeURIComponent(nextDate)}`
      );
      const d = await res.json();
      if (!res.ok) return notify(d.error || 'Refresh failed.');
      setActiveBranch(d.activeBranch);
      setEmployees(d.employees || []);
      setMonthAttendance(d.monthAttendance || []);
      setAdvances(d.advances || []);
      setPayrollRuns(d.payrollRuns || []);
      setTallyVouchers(d.tallyVouchers || []);
      setLeaveRequests(d.leaveRequests || []);
      setHolidays(d.holidays || []);
      setReimbursements(d.reimbursements || []);
      const nextDraft = {};
      for (const emp of d.employees || []) {
        const rec = (d.dayAttendance || []).find((a) => a.employee_id === emp.id);
        nextDraft[emp.id] = {
          status: rec?.status || 'Present',
          check_in_time: rec?.check_in_time || '09:30',
          check_out_time: rec?.check_out_time || '19:30',
          overtime_hours: rec?.overtime_hours ?? 0,
          pieces_completed: rec?.pieces_completed ?? 0,
        };
      }
      setAttDraft(nextDraft);
      setAdvForm((p) => ({ ...p, employee_id: d.employees?.[0]?.id || '' }));
    } finally {
      setLoading(false);
    }
  };

  const filteredEmployees = useMemo(
    () => (catFilter === 'All' ? employees : employees.filter((e) => e.department_category === catFilter)),
    [employees, catFilter]
  );

  const categorySummary = useMemo(() => {
    return STAFF_CATEGORIES.map((cat) => {
      const list = employees.filter((e) => e.department_category === cat && e.is_active);
      const monthlyBudget = list.reduce(
        (s, e) =>
          s +
          (e.pay_type === 'Piece Rate / Karigar'
            ? Number(e.piece_rate_inr || 75) * 180
            : Number(e.basic_salary_inr) + Number(e.hra_inr) + Number(e.conveyance_inr) + Number(e.incentive_inr)),
        0
      );
      return { category: cat, count: list.length, budget: monthlyBudget };
    });
  }, [employees]);

  const hrKpis = useMemo(() => {
    const activeStaff = employees.filter((e) => e.is_active);
    const presentToday = activeStaff.filter((e) => ['Present', 'Half Day'].includes(attDraft[e.id]?.status)).length;
    const totalPendingAdv = employees.reduce((s, e) => s + Number(e.pending_advance_inr || 0), 0);
    const totalGrossPayroll = payrollRuns.reduce((s, p) => s + Number(p.gross_salary_inr || 0), 0);
    const totalNetPaid = payrollRuns
      .filter((p) => p.payment_status === 'Paid')
      .reduce((s, p) => s + Number(p.net_payable_inr || 0), 0);
    const totalStatutory = payrollRuns.reduce(
      (s, p) => s + Number(p.pf_deduction_inr || 0) + Number(p.esic_deduction_inr || 0) + Number(p.pt_deduction_inr || 0),
      0
    );
    return { activeCount: activeStaff.length, presentToday, totalPendingAdv, totalGrossPayroll, totalNetPaid, totalStatutory };
  }, [employees, attDraft, payrollRuns]);

  const handleSaveEmployee = async (e) => {
    e.preventDefault();
    const isEdit = Boolean(empForm.id);
    const res = await fetch('/api/hr/employees', {
      method: isEdit ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...empForm, branch_code: activeBranch?.branch_code }),
    });
    const d = await res.json();
    if (!res.ok) return notify(d.error || 'Could not save employee.');
    setEmpModalOpen(false);
    await reloadBootstrap(activeBranch?.branch_code);
    notify(isEdit ? `Updated ${d.employee.full_name}!` : `Onboarded ${d.employee.full_name} in ${d.employee.department_category}!`);
  };

  const handleSaveAttendance = async () => {
    const records = employees.map((emp) => {
      const d = attDraft[emp.id] || {};
      return {
        employee_id: emp.id,
        branch_code: activeBranch?.branch_code,
        att_date: attDate,
        status: d.status || 'Present',
        check_in_time: d.check_in_time || '09:30',
        check_out_time: d.check_out_time || '19:30',
        overtime_hours: Number(d.overtime_hours || 0),
        pieces_completed: Number(d.pieces_completed || 0),
      };
    });
    const res = await fetch('/api/hr/attendance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ records }),
    });
    const data = await res.json();
    if (!res.ok) return notify(data.error || 'Attendance save failed.');
    await reloadBootstrap(activeBranch?.branch_code, payMonth, attDate);
    notify(`Saved attendance sheet for ${records.length} staff on ${attDate}!`);
  };

  const handleIssueAdvance = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/hr/advances', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...advForm, branch_code: activeBranch?.branch_code }),
    });
    const d = await res.json();
    if (!res.ok) return notify(d.error || 'Advance failed.');
    await reloadBootstrap(activeBranch?.branch_code);
    notify(`Recorded ₹${advForm.amount_inr} ${advForm.txn_type} & synced Tally Voucher!`);
  };

  const handleGeneratePayroll = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/hr/payroll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ branch_code: activeBranch?.branch_code, pay_month: payMonth, recover_advance: true }),
      });
      const d = await res.json();
      if (!res.ok) return notify(d.error || 'Payroll generation failed.');
      await reloadBootstrap(activeBranch?.branch_code);
      notify(`Generated ${d.generatedCount} Salary Slips & Tally Salary Journal for ${payMonth}!`);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkPaid = async (slip, mode = 'Bank NEFT') => {
    const res = await fetch('/api/hr/payroll', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: slip.id, payment_mode: mode }),
    });
    const d = await res.json();
    if (!res.ok) return notify(d.error || 'Payment failed.');
    await reloadBootstrap(activeBranch?.branch_code);
    notify(`Paid ${slip.slip_no} (${formatMoney(slip.net_payable_inr, 'INR')}) & logged Tally Payment Voucher!`);
  };

  const firePrintPayslip = (slip) => {
    const emp = employees.find((e) => e.id === slip.employee_id);
    if (!emp) return;
    setPrintSlipJob({ type: 'payslip', slip, emp });
    setTimeout(() => window.print(), 140);
  };

  const firePrintLetter = (emp) => {
    if (!emp) return;
    setPrintSlipJob({ type: 'letter', emp });
    setTimeout(() => window.print(), 140);
  };

  const handlePostPfChallan = async () => {
    const statAmt = Number(hrKpis.totalStatutory || 0);
    if (statAmt <= 0) {
      return notify('Generate Monthly Salary Sheet first so PF + ESIC + PT statutory dues are calculated.');
    }
    setLoading(true);
    try {
      const res = await fetch('/api/hr/operations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'post_pf_challan',
          branch_code: activeBranch?.branch_code,
          pay_month: payMonth,
          amount_inr: statAmt,
        }),
      });
      const d = await res.json();
      if (!res.ok) return notify(d.error || 'Statutory challan failed.');
      await reloadBootstrap(activeBranch?.branch_code);
      notify(`Posted Statutory PF+ESIC+PT Tally Challan ${d.voucher?.voucher_no || ''} (${formatMoney(d.voucher?.amount_inr ?? statAmt, 'INR')})!`);
    } finally {
      setLoading(false);
    }
  };

  const exportTallyHrXml = () => {
    const msgs = tallyVouchers
      .map(
        (v) => `  <TALLYMESSAGE xmlns:UDF="TallyUDF">
    <VOUCHER VCHTYPE="${v.voucher_type === 'Salary Payment' || v.voucher_type === 'Advance Given' ? 'Payment' : 'Journal'}" ACTION="Create">
      <DATE>${String(v.voucher_date).slice(0, 10).replace(/-/g, '')}</DATE>
      <VOUCHERNUMBER>${v.voucher_no}</VOUCHERNUMBER>
      <NARRATION>${v.narration || v.voucher_type}</NARRATION>
      <ALLLEDGERENTRIES.LIST>
        <LEDGERNAME>${v.debit_ledger}</LEDGERNAME>
        <ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE>
        <AMOUNT>-${v.amount_inr}</AMOUNT>
      </ALLLEDGERENTRIES.LIST>
      <ALLLEDGERENTRIES.LIST>
        <LEDGERNAME>${v.credit_ledger}</LEDGERNAME>
        <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>
        <AMOUNT>${v.amount_inr}</AMOUNT>
      </ALLLEDGERENTRIES.LIST>
    </VOUCHER>
  </TALLYMESSAGE>`
      )
      .join('\n');

    const xml = `<ENVELOPE>\n <HEADER><TALLYREQUEST>Import Data</TALLYREQUEST></HEADER>\n <BODY><IMPORTDATA><REQUESTDESC><REPORTNAME>Vouchers</REPORTNAME></REQUESTDESC><REQUESTDATA>\n${msgs}\n </REQUESTDATA></IMPORTDATA></BODY>\n</ENVELOPE>`;
    const blob = new Blob([xml], { type: 'application/xml;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `TallyPrime-HR-Payroll-${activeBranch?.branch_code}-${payMonth}.xml`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Exported TallyPrime HR Salary Journal & Payment XML!');
  };

  const HR_NAV = [
    { key: 'overview', label: 'HR & Category Cost', icon: Users },
    { key: 'employees', label: 'Category Staff Master', icon: Users, count: employees.length },
    { key: 'attendance', label: 'Daily Attendance & OT', icon: CalendarCheck, count: hrKpis.presentToday },
    { key: 'muster', label: '31-Day Muster & QR Kiosk', icon: CalendarDays, count: monthAttendance.length },
    { key: 'leaves', label: 'Leaves & Holiday Calendar', icon: Clock, count: leaveRequests.filter((l) => l.status === 'Pending').length },
    { key: 'targets_roster', label: 'Targets, Roster & KYC Letters', icon: Target },
    { key: 'advances', label: 'Advances / Upaad & Loans', icon: Wallet, count: advances.filter((a) => a.status === 'Open').length },
    { key: 'claims', label: 'Travel & Staff Claims', icon: Award, count: reimbursements.filter((r) => r.status === 'Pending').length },
    { key: 'payroll', label: 'Salary Sheet & Payslips', icon: IndianRupee, count: payrollRuns.length },
    { key: 'tally', label: 'Tally Salary Accounting', icon: FileSpreadsheet, count: tallyVouchers.length },
  ];

  return (
    <div className={printSlipJob ? 'erp-wrapper-printing' : ''}>
      {/* Dedicated Full-Page Commercial A4 Salary Payslip or Appointment Letter Print Target */}
      <div className="erp-print-only">
        {printSlipJob?.type === 'letter' ? (
          <StaffAppointmentLetterPrint employee={printSlipJob.emp} branch={activeBranch} />
        ) : (
          printSlipJob && <StaffPayslipPrint slip={printSlipJob.slip} employee={printSlipJob.emp} branch={activeBranch} />
        )}
      </div>

      <div className="adm-shell">
        <aside className={`adm-sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="adm-brand">
            <div className="adm-brand-badge" style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)', color: '#091326' }}>
              HR
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '15px', lineHeight: 1.15 }}>Ajmera Staff &amp; Payroll</div>
              <div style={{ fontSize: '11px', color: '#fde68a', fontWeight: 600 }}>HRMS + Tally Salary ERP</div>
            </div>
          </div>

          <div style={{ padding: '0 6px' }}>
            <div className="adm-nav-group-label" style={{ paddingLeft: '4px' }}>Select Branch / Factory</div>
            <select
              value={activeBranch?.branch_code || ''}
              onChange={(e) => reloadBootstrap(e.target.value)}
              disabled={loading}
              style={{ width: '100%', padding: '9px 10px', borderRadius: '10px', background: 'rgba(255,255,255,0.1)', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', fontWeight: 700, fontSize: '12.5px' }}
            >
              {branches.map((b) => (
                <option key={b.branch_code} value={b.branch_code} style={{ color: '#0f172a' }}>
                  {b.branch_code} ({b.city})
                </option>
              ))}
            </select>
          </div>

          <div className="adm-nav-list">
            {HR_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.key}
                  type="button"
                  className={`adm-nav-item ${tab === item.key ? 'active' : ''}`}
                  onClick={() => {
                    setTab(item.key);
                    setSidebarOpen(false);
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '9px' }}>
                    <Icon size={15} />
                    {item.label}
                  </span>
                  {item.count !== undefined && <span className="adm-nav-count">{item.count}</span>}
                </button>
              );
            })}
          </div>

          <div style={{ marginTop: 'auto', borderTop: '1px solid rgba(255,255,255,0.12)', paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <Link href="/erp-billing" target="_blank" rel="noopener noreferrer" className="btn btn-sm" style={{ background: '#059669', color: '#fff', fontWeight: 700 }}>
              <Receipt size={13} /> POS &amp; Vastra Billing ↗
            </Link>
            <Link href="/export-erp" target="_blank" rel="noopener noreferrer" className="btn btn-sm" style={{ background: '#0284c7', color: '#fff', fontWeight: 700 }}>
              Global Export ERP ↗
            </Link>
            <Link href="/admin" target="_blank" rel="noopener noreferrer" className="btn btn-gold btn-sm">
              Master Admin Panel <ExternalLink size={13} />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-sm"
              style={{ width: '100%', background: '#991b1b', color: '#fff', fontWeight: 800, border: '1px solid rgba(255,255,255,0.18)' }}
            >
              <LogOut size={14} /> Logout HR ERP
            </button>
          </div>
        </aside>

        <div className="adm-workspace">
          <header className="adm-topbar no-print">
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <button type="button" className="adm-mobile-toggle" onClick={() => setSidebarOpen((p) => !p)}>
                {sidebarOpen ? <X size={18} /> : <Menu size={18} />} HR Menu
              </button>
              <div>
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#b45309', textTransform: 'uppercase' }}>
                  {activeBranch?.branch_name} • Payroll Month: {payMonth}
                </div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '18px' }}>
                  {HR_NAV.find((n) => n.key === tab)?.label}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <input
                type="month"
                value={payMonth}
                onChange={(e) => {
                  setPayMonth(e.target.value);
                  reloadBootstrap(activeBranch?.branch_code, e.target.value, attDate);
                }}
                style={{ padding: '6px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontWeight: 700, fontSize: '12.5px' }}
              />
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setEmpForm({
                    id: null,
                    emp_code: '',
                    full_name: '',
                    phone: '',
                    department_category: 'Sales & Counter',
                    designation: 'Showroom Sales Advisor',
                    shift_timing: '09:30 AM - 07:30 PM',
                    pay_type: 'Monthly Fixed',
                    basic_salary_inr: 15000,
                    hra_inr: 3000,
                    conveyance_inr: 1500,
                    incentive_inr: 1000,
                    ot_hourly_rate_inr: 120,
                    piece_rate_inr: 0,
                    pf_applicable: 1,
                    esic_applicable: 1,
                    bank_account_no: '',
                    ifsc_code: '',
                  });
                  setEmpModalOpen(true);
                }}
              >
                <Plus size={14} /> Add Staff
              </button>
              <button type="button" className="btn btn-royal btn-sm" onClick={handleGeneratePayroll} disabled={loading}>
                Auto-Run Payroll ({payMonth})
              </button>
              {currentUser?.username && (
                <span className="adm-pill adm-pill-purple">
                  {currentUser.username} • {currentUser.role}
                </span>
              )}
              <button type="button" className="adm-btn-icon adm-btn-danger" onClick={handleLogout} title="Logout">
                <LogOut size={13} /> Logout
              </button>
            </div>
          </header>

          <main className="adm-main">
            {toast && (
              <div className="alert-success no-print" style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: 0 }}>
                <CheckCircle2 size={18} />
                <strong>{toast}</strong>
              </div>
            )}

            {/* ===================== 1. OVERVIEW & CATEGORY COST MATRIX ===================== */}
            {tab === 'overview' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} className="no-print">
                <div className="adm-kpi-grid">
                  <div className="adm-kpi-card"><div className="adm-kpi-top"><span>Active Staff</span></div><div className="adm-kpi-val">{hrKpis.activeCount}</div><div className="adm-kpi-sub">Across 6 job categories</div></div>
                  <div className="adm-kpi-card"><div className="adm-kpi-top"><span>Present Today</span></div><div className="adm-kpi-val">{hrKpis.presentToday} / {hrKpis.activeCount}</div><div className="adm-kpi-sub">Date: {attDate}</div></div>
                  <div className="adm-kpi-card"><div className="adm-kpi-top"><span>Monthly Payroll</span></div><div className="adm-kpi-val">{formatMoney(hrKpis.totalGrossPayroll, 'INR')}</div><div className="adm-kpi-sub">{payrollRuns.length} generated slips</div></div>
                  <div className="adm-kpi-card"><div className="adm-kpi-top"><span>Salary Disbursed</span></div><div className="adm-kpi-val">{formatMoney(hrKpis.totalNetPaid, 'INR')}</div><div className="adm-kpi-sub">Paid via NEFT / Cash</div></div>
                  <div className="adm-kpi-card"><div className="adm-kpi-top"><span>Open Upaad / Adv</span></div><div className="adm-kpi-val">{formatMoney(hrKpis.totalPendingAdv, 'INR')}</div><div className="adm-kpi-sub">Recoverable in payroll</div></div>
                  <div className="adm-kpi-card"><div className="adm-kpi-top"><span>PF / ESIC / PT</span></div><div className="adm-kpi-val">{formatMoney(hrKpis.totalStatutory, 'INR')}</div><div className="adm-kpi-sub">Statutory compliance</div></div>
                </div>

                <div className="adm-panel">
                  <div className="adm-panel-head">
                    <h3>Category-Wise Staff Headcount &amp; Monthly Payroll Budget</h3>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => setTab('attendance')}>Open Attendance Register</button>
                  </div>
                  <div className="cards-grid-3">
                    {categorySummary.map((c) => (
                      <div key={c.category} className="seo-card" style={{ padding: '18px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                          <span className="adm-pill adm-pill-purple">{c.count} Staff</span>
                          <button type="button" className="adm-btn-icon" onClick={() => { setCatFilter(c.category); setTab('employees'); }}>View List</button>
                        </div>
                        <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '17px', color: '#13294b', margin: '4px 0' }}>{c.category}</h4>
                        <div style={{ fontSize: '20px', fontWeight: 800, color: '#b91c24' }}>{formatMoney(c.budget, 'INR')} <span style={{ fontSize: '11.5px', color: '#64748b', fontWeight: 500 }}>/ month est.</span></div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ===================== 2. CATEGORY-WISE STAFF MASTER ===================== */}
            {tab === 'employees' && (
              <div className="adm-panel no-print">
                <div className="adm-panel-head">
                  <h3>All Category Employees ({filteredEmployees.length})</h3>
                  <div className="tabs-bar">
                    {['All', ...STAFF_CATEGORIES].map((cat) => (
                      <button key={cat} type="button" className={`tab-pill ${catFilter === cat ? 'active' : ''}`} style={{ padding: '5px 11px', fontSize: '11.5px' }} onClick={() => setCatFilter(cat)}>
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="adm-table-wrap">
                  <table className="adm-table">
                    <thead><tr><th>Code &amp; Staff</th><th>Category &amp; Role</th><th>Pay Type &amp; Package</th><th>Open Upaad</th><th>Month Att</th><th>Edit</th></tr></thead>
                    <tbody>
                      {filteredEmployees.map((emp) => (
                        <tr key={emp.id}>
                          <td><strong>{emp.full_name}</strong><div style={{ fontSize: '11px', color: '#64748b' }}>{emp.emp_code} • {emp.phone}</div></td>
                          <td><span className="adm-pill adm-pill-blue">{emp.department_category}</span><div style={{ fontSize: '11.5px', color: '#475569', marginTop: '3px' }}>{emp.designation}</div></td>
                          <td>
                            <strong>
                              {emp.pay_type === 'Piece Rate / Karigar'
                                ? `₹${emp.piece_rate_inr} / Pc`
                                : `${formatMoney(Number(emp.basic_salary_inr) + Number(emp.hra_inr) + Number(emp.conveyance_inr), 'INR')} / mo`}
                            </strong>
                            <div style={{ fontSize: '11px', color: '#64748b' }}>{emp.pf_applicable ? 'PF ✓' : 'No PF'} • {emp.esic_applicable ? 'ESIC ✓' : 'No ESIC'}</div>
                          </td>
                          <td><strong style={{ color: emp.pending_advance_inr > 0 ? '#b91c24' : '#059669' }}>{formatMoney(emp.pending_advance_inr, 'INR')}</strong></td>
                          <td style={{ fontSize: '12px' }}>P:{emp.monthStats?.present || 0} • HD:{emp.monthStats?.halfDay || 0} • OT:{emp.monthStats?.otHours || 0}h</td>
                          <td>
                            <button type="button" className="adm-btn-icon" onClick={() => { setEmpForm(emp); setEmpModalOpen(true); }}>
                              <Pencil size={12} /> Edit
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ===================== 3. DAILY ATTENDANCE, OT & PIECES REGISTER ===================== */}
            {tab === 'attendance' && (
              <div className="adm-panel no-print">
                <div className="adm-panel-head">
                  <div>
                    <h3>Daily Attendance, Shift Overtime &amp; Karigar Piece Register</h3>
                    <p style={{ fontSize: '12.5px', color: '#64748b', marginTop: '2px' }}>Select date, mark statuses + overtime/pieces completed, then Save Sheet directly to MySQL.</p>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <input
                      type="date"
                      value={attDate}
                      onChange={(e) => {
                        setAttDate(e.target.value);
                        reloadBootstrap(activeBranch?.branch_code, payMonth, e.target.value);
                      }}
                      style={{ padding: '7px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontWeight: 700 }}
                    />
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => {
                        const next = { ...attDraft };
                        for (const emp of employees) {
                          next[emp.id] = { ...(next[emp.id] || {}), status: 'Present' };
                        }
                        setAttDraft(next);
                        notify('Marked all active staff Present — click Save Register to commit.');
                      }}
                    >
                      Mark All Present
                    </button>
                    <button type="button" className="btn btn-primary btn-sm" onClick={handleSaveAttendance}>
                      Save Attendance Sheet
                    </button>
                  </div>
                </div>

                <div className="adm-table-wrap">
                  <table className="adm-table">
                    <thead><tr><th>Staff &amp; Category</th><th>Status</th><th>In / Out</th><th>Overtime Hrs</th><th>Karigar Pieces</th></tr></thead>
                    <tbody>
                      {employees.map((emp) => {
                        const row = attDraft[emp.id] || { status: 'Present', check_in_time: '09:30', check_out_time: '19:30', overtime_hours: 0, pieces_completed: 0 };
                        return (
                          <tr key={emp.id}>
                            <td><strong>{emp.full_name}</strong><div style={{ fontSize: '11px', color: '#64748b' }}>{emp.department_category} • {emp.pay_type}</div></td>
                            <td>
                              <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                                {ATT_STATUSES.map((st) => (
                                  <button
                                    key={st}
                                    type="button"
                                    onClick={() => setAttDraft({ ...attDraft, [emp.id]: { ...row, status: st } })}
                                    style={{
                                      padding: '4px 8px',
                                      borderRadius: '6px',
                                      fontSize: '11px',
                                      fontWeight: 700,
                                      border: '1px solid #cbd5e1',
                                      cursor: 'pointer',
                                      background: row.status === st ? (st === 'Absent' ? '#b91c24' : st === 'Half Day' ? '#d97706' : '#059669') : '#fff',
                                      color: row.status === st ? '#fff' : '#334155',
                                    }}
                                  >
                                    {st}
                                  </button>
                                ))}
                              </div>
                            </td>
                            <td>
                              <div style={{ display: 'flex', gap: '4px', alignItems: 'center', fontSize: '11.5px' }}>
                                <Clock size={12} color="#64748b" />
                                <input value={row.check_in_time} onChange={(e) => setAttDraft({ ...attDraft, [emp.id]: { ...row, check_in_time: e.target.value } })} style={{ width: '54px', padding: '3px 5px', border: '1px solid #cbd5e1', borderRadius: '5px' }} />
                                <input value={row.check_out_time} onChange={(e) => setAttDraft({ ...attDraft, [emp.id]: { ...row, check_out_time: e.target.value } })} style={{ width: '54px', padding: '3px 5px', border: '1px solid #cbd5e1', borderRadius: '5px' }} />
                              </div>
                            </td>
                            <td>
                              <input type="number" step="0.5" value={row.overtime_hours} onChange={(e) => setAttDraft({ ...attDraft, [emp.id]: { ...row, overtime_hours: e.target.value } })} style={{ width: '64px', padding: '4px 6px', border: '1px solid #cbd5e1', borderRadius: '6px' }} />
                            </td>
                            <td>
                              <input type="number" value={row.pieces_completed} onChange={(e) => setAttDraft({ ...attDraft, [emp.id]: { ...row, pieces_completed: e.target.value } })} style={{ width: '70px', padding: '4px 6px', border: '1px solid #cbd5e1', borderRadius: '6px' }} />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ===================== 4. ADVANCES / UPAAD & STAFF LOANS ===================== */}
            {tab === 'advances' && (
              <div className="founder-grid no-print" style={{ alignItems: 'start' }}>
                <div className="adm-panel">
                  <div className="adm-panel-head"><h3>Staff Advances (Upaad / Kharchi) &amp; Loans ({advances.length})</h3></div>
                  <table className="adm-table">
                    <thead><tr><th>Staff</th><th>Type &amp; Reason</th><th>Amount</th><th>Status</th></tr></thead>
                    <tbody>
                      {advances.map((a) => {
                        const emp = employees.find((e) => e.id === a.employee_id);
                        return (
                          <tr key={a.id}>
                            <td><strong>{emp?.full_name || `#${a.employee_id}`}</strong><div style={{ fontSize: '11px', color: '#64748b' }}>{String(a.txn_date).slice(0, 10)} • {a.payment_mode}</div></td>
                            <td>{a.txn_type}<div style={{ fontSize: '11px', color: '#64748b' }}>{a.reason}</div></td>
                            <td><strong>{formatMoney(a.amount_inr, 'INR')}</strong></td>
                            <td><span className={a.status === 'Recovered' ? 'adm-pill adm-pill-green' : 'adm-pill adm-pill-amber'}>{a.status}</span></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="adm-panel">
                  <div className="adm-panel-head"><h3>+ Issue Advance (Upaad) / Festival Loan</h3></div>
                  <form onSubmit={handleIssueAdvance} className="form-grid">
                    <div className="form-field form-field-full">
                      <label>Select Staff *</label>
                      <select required value={advForm.employee_id} onChange={(e) => setAdvForm({ ...advForm, employee_id: e.target.value })}>
                        {employees.map((emp) => <option key={emp.id} value={emp.id}>{emp.full_name} ({emp.department_category})</option>)}
                      </select>
                    </div>
                    <div className="form-field"><label>Transaction Type</label><select value={advForm.txn_type} onChange={(e) => setAdvForm({ ...advForm, txn_type: e.target.value })}><option value="Advance / Upaad">Advance / Upaad</option><option value="Festival Loan">Festival Loan</option><option value="Salary Deduction">Salary Recovery</option></select></div>
                    <div className="form-field"><label>Amount (₹) *</label><input type="number" required value={advForm.amount_inr} onChange={(e) => setAdvForm({ ...advForm, amount_inr: e.target.value })} /></div>
                    <div className="form-field"><label>Mode</label><select value={advForm.payment_mode} onChange={(e) => setAdvForm({ ...advForm, payment_mode: e.target.value })}><option value="Cash">Cash</option><option value="UPI">UPI</option><option value="Bank Transfer">Bank Transfer</option></select></div>
                    <div className="form-field"><label>Reason / Note</label><input value={advForm.reason} onChange={(e) => setAdvForm({ ...advForm, reason: e.target.value })} /></div>
                    <div className="form-field-full"><button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Issue &amp; Post Tally Voucher</button></div>
                  </form>
                </div>
              </div>
            )}

            {/* ===================== 5. MONTHLY SALARY SHEET & COMMERCIAL PAYSLIPS ===================== */}
            {tab === 'payroll' && (
              <div className="adm-panel no-print">
                <div className="adm-panel-head">
                  <div>
                    <h3>Monthly Payroll Sheet — {payMonth} ({payrollRuns.length} Slips)</h3>
                    <p style={{ fontSize: '12.5px', color: '#64748b', marginTop: '2px' }}>Calculated automatically from Attendance, Overtime, Karigar Pieces, PF/ESIC/PT &amp; Upaad Recovery.</p>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() =>
                        downloadCsv(
                          `bank-neft-salary-${activeBranch?.branch_code}-${payMonth}.csv`,
                          payrollRuns.map((r) => {
                            const emp = employees.find((e) => e.id === r.employee_id);
                            return {
                              SlipNo: r.slip_no,
                              EmpCode: emp?.emp_code,
                              Name: emp?.full_name,
                              Category: emp?.department_category,
                              BankAccount: emp?.bank_account_no || 'CASH',
                              IFSC: emp?.ifsc_code || '-',
                              Gross: r.gross_salary_inr,
                              Deductions: r.pf_deduction_inr + r.esic_deduction_inr + r.pt_deduction_inr + r.advance_deducted_inr,
                              NetPayable: r.net_payable_inr,
                              Status: r.payment_status,
                            };
                          })
                        )
                      }
                    >
                      <Download size={14} /> Bank NEFT CSV
                    </button>
                    <button type="button" className="btn btn-primary btn-sm" onClick={handleGeneratePayroll} disabled={loading}>
                      Re-Calculate &amp; Generate Sheet
                    </button>
                  </div>
                </div>

                {payrollRuns.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px 16px' }}>
                    <p style={{ color: '#64748b', marginBottom: '14px' }}>No salary sheet generated for {payMonth} yet.</p>
                    <button type="button" className="btn btn-primary" onClick={handleGeneratePayroll}>
                      Auto-Generate All {employees.length} Salary Slips Now
                    </button>
                  </div>
                ) : (
                  <div className="adm-table-wrap">
                    <table className="adm-table">
                      <thead><tr><th>Staff &amp; Category</th><th>Days / OT</th><th>Gross Pay</th><th>PF+ESIC+PT / Adv</th><th>Net Salary</th><th>Pay Status &amp; Slip</th></tr></thead>
                      <tbody>
                        {payrollRuns.map((r) => {
                          const emp = employees.find((e) => e.id === r.employee_id);
                          const statDed = Number(r.pf_deduction_inr) + Number(r.esic_deduction_inr) + Number(r.pt_deduction_inr);
                          return (
                            <tr key={r.id}>
                              <td><strong>{emp?.full_name}</strong><div style={{ fontSize: '11px', color: '#64748b' }}>{emp?.department_category} • {r.slip_no}</div></td>
                              <td>{r.present_days} d {r.overtime_hours > 0 ? `+ ${r.overtime_hours}h` : ''} {r.pieces_count > 0 ? `(${r.pieces_count} pcs)` : ''}</td>
                              <td><strong>{formatMoney(r.gross_salary_inr, 'INR')}</strong></td>
                              <td style={{ fontSize: '12px' }}>Stat ₹{statDed} • Adv ₹{r.advance_deducted_inr}</td>
                              <td><strong style={{ fontSize: '15px', color: '#059669' }}>{formatMoney(r.net_payable_inr, 'INR')}</strong></td>
                              <td>
                                <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', alignItems: 'center' }}>
                                  {r.payment_status === 'Paid' ? (
                                    <span className="adm-pill adm-pill-green">Paid ({r.payment_mode})</span>
                                  ) : (
                                    <button type="button" className="btn btn-gold btn-sm" style={{ padding: '4px 9px', fontSize: '11.5px' }} onClick={() => handleMarkPaid(r, 'Bank NEFT')}>
                                      Mark Paid
                                    </button>
                                  )}
                                  <button type="button" className="adm-btn-icon" onClick={() => setPreviewSlip({ slip: r, emp })}>View</button>
                                  <button type="button" className="adm-btn-icon" onClick={() => firePrintPayslip(r)}><Printer size={12} /> Print</button>
                                  {emp?.phone && (
                                    <a
                                      href={`https://api.whatsapp.com/send?phone=${String(emp.phone).replace(/\D/g, '')}&text=${encodeURIComponent(
                                        `Namaste ${emp.full_name} ji, aapki ${payMonth} ki salary (${r.slip_no}): Gross ₹${r.gross_salary_inr}, Deductions ₹${statDed + Number(r.advance_deducted_inr)}, Net Payable ₹${r.net_payable_inr} (${r.payment_status}). - ${activeBranch?.branch_name}`
                                      )}`}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="adm-btn-icon"
                                    >
                                      <MessageCircle size={12} />
                                    </a>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* ===================== ADVANCED HR MODULES (MUSTER, LEAVES, TARGETS/ROSTER/KYC, CLAIMS) ===================== */}
            {tab === 'muster' && (
              <HrMusterRollAndKiosk
                employees={employees}
                monthAttendance={monthAttendance}
                payMonth={payMonth}
                activeBranch={activeBranch}
                onReload={() => reloadBootstrap(activeBranch?.branch_code)}
                notify={notify}
              />
            )}

            {tab === 'leaves' && (
              <HrLeavesAndHolidaysTab
                employees={employees}
                leaveRequests={leaveRequests}
                holidays={holidays}
                activeBranch={activeBranch}
                onReload={() => reloadBootstrap(activeBranch?.branch_code)}
                notify={notify}
              />
            )}

            {tab === 'targets_roster' && (
              <HrTargetsKycRosterTab
                employees={employees}
                onReload={() => reloadBootstrap(activeBranch?.branch_code)}
                onPrintLetter={firePrintLetter}
                notify={notify}
              />
            )}

            {tab === 'claims' && (
              <HrReimbursementsTab
                employees={employees}
                reimbursements={reimbursements}
                activeBranch={activeBranch}
                onReload={() => reloadBootstrap(activeBranch?.branch_code)}
                notify={notify}
              />
            )}

            {/* ===================== 6. TALLY SALARY ACCOUNTING & STATUTORY JOURNALS ===================== */}
            {tab === 'tally' && (
              <div className="adm-panel no-print">
                <div className="adm-panel-head">
                  <div>
                    <h3>TallyPrime Double-Entry HR Journals &amp; Salary Accounting ({tallyVouchers.length})</h3>
                    <p style={{ fontSize: '12.5px', color: '#64748b', marginTop: '2px' }}>Every Advance, Payroll Provision, Reimbursement &amp; Salary Payout automatically posts balanced Debit/Credit ledgers ready for Tally XML import.</p>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button type="button" className="btn btn-primary btn-sm" onClick={handlePostPfChallan} disabled={loading}>
                      <FileCheck2 size={14} /> Post PF/ESIC/PT Tally Challan
                    </button>
                    <button type="button" className="btn btn-gold btn-sm" onClick={exportTallyHrXml}>
                      <Download size={14} /> Export TallyPrime HR XML Vouchers
                    </button>
                  </div>
                </div>

                <div className="adm-table-wrap">
                  <table className="adm-table">
                    <thead><tr><th>Voucher # &amp; Date</th><th>Type</th><th>Debit Ledger (Dr)</th><th>Credit Ledger (Cr)</th><th>Amount</th><th>Narration</th></tr></thead>
                    <tbody>
                      {tallyVouchers.map((v) => (
                        <tr key={v.id}>
                          <td><strong>{v.voucher_no}</strong><div style={{ fontSize: '11px', color: '#64748b' }}>{String(v.voucher_date).slice(0, 10)}</div></td>
                          <td><span className={v.voucher_type === 'Salary Payment' ? 'adm-pill adm-pill-green' : 'adm-pill adm-pill-purple'}>{v.voucher_type}</span></td>
                          <td><strong>{v.debit_ledger}</strong></td>
                          <td>{v.credit_ledger}</td>
                          <td><strong style={{ color: '#13294b' }}>{formatMoney(v.amount_inr, 'INR')}</strong></td>
                          <td style={{ fontSize: '12px', color: '#475569' }}>{v.narration}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </main>
        </div>

        {/* ===================== ADD / EDIT EMPLOYEE MODAL ===================== */}
        {empModalOpen && (
          <div className="modal-backdrop no-print" onClick={() => setEmpModalOpen(false)}>
            <div className="modal-card" style={{ maxWidth: '720px' }} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
              <div className="modal-head">
                <h3>{empForm.id ? `Edit Staff: ${empForm.full_name}` : 'Onboard New Category Staff Member'}</h3>
                <button type="button" className="modal-close" onClick={() => setEmpModalOpen(false)}><X size={18} /></button>
              </div>
              <form onSubmit={handleSaveEmployee} className="modal-body form-grid">
                <div className="form-field"><label>Full Name *</label><input required value={empForm.full_name} onChange={(e) => setEmpForm({ ...empForm, full_name: e.target.value })} /></div>
                <div className="form-field"><label>Mobile / WhatsApp *</label><input required value={empForm.phone} onChange={(e) => setEmpForm({ ...empForm, phone: e.target.value })} /></div>
                <div className="form-field"><label>Department Category *</label><select value={empForm.department_category} onChange={(e) => setEmpForm({ ...empForm, department_category: e.target.value })}>{STAFF_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}</select></div>
                <div className="form-field"><label>Designation *</label><input required value={empForm.designation} onChange={(e) => setEmpForm({ ...empForm, designation: e.target.value })} /></div>
                <div className="form-field"><label>Pay Structure</label><select value={empForm.pay_type} onChange={(e) => setEmpForm({ ...empForm, pay_type: e.target.value })}><option value="Monthly Fixed">Monthly Fixed Salary</option><option value="Daily Wage">Daily Wage</option><option value="Piece Rate / Karigar">Piece Rate / Karigar</option></select></div>
                <div className="form-field"><label>Basic Salary ₹ / Month</label><input type="number" value={empForm.basic_salary_inr} onChange={(e) => setEmpForm({ ...empForm, basic_salary_inr: e.target.value })} /></div>
                <div className="form-field"><label>HRA ₹</label><input type="number" value={empForm.hra_inr} onChange={(e) => setEmpForm({ ...empForm, hra_inr: e.target.value })} /></div>
                <div className="form-field"><label>Conveyance ₹ / Incentive ₹</label><div style={{ display: 'flex', gap: '6px' }}><input type="number" value={empForm.conveyance_inr} onChange={(e) => setEmpForm({ ...empForm, conveyance_inr: e.target.value })} style={{ width: '50%' }} /><input type="number" value={empForm.incentive_inr} onChange={(e) => setEmpForm({ ...empForm, incentive_inr: e.target.value })} style={{ width: '50%' }} /></div></div>
                <div className="form-field"><label>OT Hourly ₹ / Piece Rate ₹</label><div style={{ display: 'flex', gap: '6px' }}><input type="number" value={empForm.ot_hourly_rate_inr} onChange={(e) => setEmpForm({ ...empForm, ot_hourly_rate_inr: e.target.value })} style={{ width: '50%' }} /><input type="number" value={empForm.piece_rate_inr} onChange={(e) => setEmpForm({ ...empForm, piece_rate_inr: e.target.value })} style={{ width: '50%' }} /></div></div>
                <div className="form-field"><label>Bank Account &amp; IFSC</label><div style={{ display: 'flex', gap: '6px' }}><input placeholder="Bank A/C" value={empForm.bank_account_no || ''} onChange={(e) => setEmpForm({ ...empForm, bank_account_no: e.target.value })} style={{ width: '58%' }} /><input placeholder="IFSC" value={empForm.ifsc_code || ''} onChange={(e) => setEmpForm({ ...empForm, ifsc_code: e.target.value })} style={{ width: '42%' }} /></div></div>
                <div className="form-field form-field-full" style={{ display: 'flex', flexDirection: 'row', gap: '20px' }}>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}><input type="checkbox" checked={Boolean(empForm.pf_applicable)} onChange={(e) => setEmpForm({ ...empForm, pf_applicable: e.target.checked ? 1 : 0 })} /> PF Applicable (12%)</label>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}><input type="checkbox" checked={Boolean(empForm.esic_applicable)} onChange={(e) => setEmpForm({ ...empForm, esic_applicable: e.target.checked ? 1 : 0 })} /> ESIC Applicable (0.75%)</label>
                </div>
                <div className="form-field-full" style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                  <button type="button" className="btn btn-outline" onClick={() => setEmpModalOpen(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">{empForm.id ? 'Update Staff Profile' : 'Save Employee'}</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ===================== PREVIEW SALARY PAYSLIP MODAL ===================== */}
        {previewSlip && (
          <div className="modal-backdrop no-print" onClick={() => setPreviewSlip(null)}>
            <div className="modal-card" style={{ maxWidth: '820px' }} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
              <div className="modal-head">
                <h3>Salary Payslip Preview • {previewSlip.slip.slip_no}</h3>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button type="button" className="btn btn-gold btn-sm" onClick={() => firePrintPayslip(previewSlip.slip)}>
                    <Printer size={14} /> Print Official Payslip
                  </button>
                  <button type="button" className="modal-close" onClick={() => setPreviewSlip(null)}><X size={18} /></button>
                </div>
              </div>
              <div className="modal-body" style={{ maxHeight: '80vh', overflowY: 'auto' }}>
                <StaffPayslipPrint slip={previewSlip.slip} employee={previewSlip.emp} branch={activeBranch} />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
