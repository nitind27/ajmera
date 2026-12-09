'use client';

import { useMemo, useState } from 'react';
import {
  QrCode,
  CalendarDays,
  CheckCircle2,
  XCircle,
  Target,
  ShieldCheck,
  Receipt,
  Printer,
  Clock,
  Sparkles,
  Download,
} from 'lucide-react';
import { formatMoney } from '@/lib/siteData';

const WEEK_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const SHORT_MAP = {
  Present: { ch: 'P', bg: '#dcfce7', fg: '#166534' },
  'Half Day': { ch: 'HD', bg: '#fef3c7', fg: '#92400e' },
  Absent: { ch: 'A', bg: '#ffe4e6', fg: '#9f1239' },
  'Paid Leave': { ch: 'L', bg: '#dbeafe', fg: '#1e40af' },
  'Week Off': { ch: 'WO', bg: '#ede9fe', fg: '#5b21b6' },
};

/* ---------- 1. QR ATTENDANCE KIOSK + 31-DAY MUSTER ROLL MATRIX ---------- */
export function HrMusterRollAndKiosk({
  employees = [],
  monthAttendance = [],
  payMonth,
  activeBranch,
  onReload,
  notify,
}) {
  const [empCode, setEmpCode] = useState(employees[0]?.emp_code || 'EMP-103');
  const [punchMsg, setPunchMsg] = useState('');

  const daysInMonth = useMemo(() => {
    const [y, m] = payMonth.split('-').map(Number);
    return new Date(y, m, 0).getDate() || 30;
  }, [payMonth]);

  const attGrid = useMemo(() => {
    const map = {};
    for (const a of monthAttendance) {
      const dayNum = Number(String(a.att_date).slice(8, 10));
      map[`${a.employee_id}-${dayNum}`] = a.status;
    }
    return map;
  }, [monthAttendance]);

  const doKioskPunch = async (mode) => {
    const res = await fetch('/api/hr/operations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'kiosk_punch', branch_code: activeBranch?.branch_code, emp_code: empCode, mode }),
    });
    const d = await res.json();
    if (!res.ok) return notify(d.error || 'Punch failed.');
    setPunchMsg(`${d.punch.full_name} (${d.punch.emp_code}) clocked ${d.punch.mode} at ${d.punch.time} on ${d.punch.date}`);
    onReload();
    notify(`Recorded ${mode} Punch for ${d.punch.emp_code}!`);
  };

  const cycleDayCell = async (empId, day) => {
    const order = ['Present', 'Half Day', 'Absent', 'Paid Leave', 'Week Off'];
    const curr = attGrid[`${empId}-${day}`];
    const nextStatus = order[(order.indexOf(curr) + 1) % order.length];
    const attDate = `${payMonth}-${String(day).padStart(2, '0')}`;
    const res = await fetch('/api/hr/attendance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        employee_id: empId,
        branch_code: activeBranch?.branch_code,
        att_date: attDate,
        status: nextStatus,
      }),
    });
    if (res.ok) {
      onReload();
      notify(`Updated ${attDate} -> ${nextStatus}`);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} className="no-print">
      {/* Entrance QR / EMP-Code Kiosk Punch */}
      <div className="adm-panel" style={{ background: 'linear-gradient(135deg, #13294b, #1d355e)', color: '#fff' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div className="hero-kicker" style={{ background: 'rgba(255,255,255,0.14)', color: '#fde68a' }}>
              <QrCode size={13} /> Store Entrance Biometric / QR Punch Kiosk
            </div>
            <h3 style={{ color: '#fff', margin: '6px 0 4px' }}>Instant Shift Check-In &amp; Check-Out</h3>
            <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.8)', margin: 0 }}>
              Staff enter their EMP Code at counter or scan ID badge to timestamp daily In/Out directly into attendance.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              value={empCode}
              onChange={(e) => setEmpCode(e.target.value.toUpperCase())}
              placeholder="EMP-103"
              style={{ padding: '9px 14px', borderRadius: '10px', border: 'none', fontWeight: 800, width: '130px' }}
            />
            <button type="button" className="btn btn-gold btn-sm" onClick={() => doKioskPunch('IN')}>
              <Clock size={14} /> Punch IN
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => doKioskPunch('OUT')}>
              <Clock size={14} /> Punch OUT
            </button>
          </div>
        </div>
        {punchMsg && (
          <div style={{ marginTop: '12px', padding: '10px 14px', background: 'rgba(16,185,129,0.2)', border: '1px solid rgba(16,185,129,0.45)', borderRadius: '10px', fontSize: '13px', fontWeight: 700, color: '#a7f3d0' }}>
            {punchMsg}
          </div>
        )}
      </div>

      {/* 31-Day Monthly Muster Roll Matrix */}
      <div className="adm-panel">
        <div className="adm-panel-head">
          <div>
            <h3><CalendarDays size={18} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> {payMonth} Monthly Muster Roll Matrix (Click Any Cell to Mark)</h3>
            <p style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>Legend: P = Present, HD = Half Day, A = Absent, L = Paid Leave, WO = Week Off</p>
          </div>
        </div>
        <div className="adm-table-wrap">
          <table className="adm-table" style={{ fontSize: '11.5px' }}>
            <thead>
              <tr>
                <th style={{ minWidth: '150px' }}>Staff Name</th>
                {Array.from({ length: daysInMonth }, (_, i) => (
                  <th key={i + 1} style={{ padding: '6px 4px', textAlign: 'center' }}>{i + 1}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => (
                <tr key={emp.id}>
                  <td>
                    <strong>{emp.full_name}</strong>
                    <div style={{ fontSize: '10px', color: '#64748b' }}>{emp.emp_code} • Off: {emp.weekly_off_day}</div>
                  </td>
                  {Array.from({ length: daysInMonth }, (_, i) => {
                    const day = i + 1;
                    const st = attGrid[`${emp.id}-${day}`];
                    const badge = SHORT_MAP[st];
                    return (
                      <td key={day} style={{ padding: '3px 2px', textAlign: 'center' }}>
                        <button
                          type="button"
                          onClick={() => cycleDayCell(emp.id, day)}
                          title={`Click to mark Day ${day}`}
                          style={{
                            width: '24px',
                            height: '24px',
                            borderRadius: '6px',
                            border: '1px solid #e2e8f0',
                            background: badge ? badge.bg : '#f8fafc',
                            color: badge ? badge.fg : '#94a3b8',
                            fontSize: '10px',
                            fontWeight: 800,
                            cursor: 'pointer',
                            padding: 0,
                          }}
                        >
                          {badge ? badge.ch : '·'}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ---------- 2. LEAVE APPROVALS & TEXTILE HOLIDAY CALENDAR ---------- */
export function HrLeavesAndHolidaysTab({
  employees = [],
  leaveRequests = [],
  holidays = [],
  activeBranch,
  onReload,
  notify,
}) {
  const [leaveForm, setLeaveForm] = useState({
    employee_id: employees[0]?.id || '',
    leave_type: 'Casual Leave',
    from_date: new Date().toISOString().slice(0, 10),
    to_date: new Date().toISOString().slice(0, 10),
    reason: '',
  });
  const [holForm, setHolForm] = useState({ holiday_date: '', title: '', holiday_type: 'Regional Festival', all_branches: true });

  const submitLeave = async (e) => {
    e.preventDefault();
    const r = await fetch('/api/hr/operations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'create_leave', branch_code: activeBranch?.branch_code, ...leaveForm }) });
    if (r.ok) {
      setLeaveForm({ ...leaveForm, reason: '' });
      onReload();
      notify('Submitted leave request!');
    }
  };

  const actLeave = async (id, status) => {
    const r = await fetch('/api/hr/operations', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'update_leave_status', id, status }) });
    if (r.ok) {
      onReload();
      notify(`Leave request ${status}!`);
    }
  };

  const addHoliday = async (e) => {
    e.preventDefault();
    const r = await fetch('/api/hr/operations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'create_holiday', branch_code: activeBranch?.branch_code, ...holForm }) });
    if (r.ok) {
      setHolForm({ holiday_date: '', title: '', holiday_type: 'Regional Festival', all_branches: true });
      onReload();
      notify('Added Official Holiday to Calendar!');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} className="no-print">
      <div className="founder-grid" style={{ alignItems: 'start' }}>
        <div className="adm-panel">
          <div className="adm-panel-head"><h3>Staff Leave Applications ({leaveRequests.length})</h3></div>
          <table className="adm-table">
            <thead><tr><th>Staff &amp; Quota</th><th>Leave Dates &amp; Reason</th><th>Status</th><th>Decision</th></tr></thead>
            <tbody>
              {leaveRequests.map((l) => {
                const emp = employees.find((e) => e.id === l.employee_id);
                return (
                  <tr key={l.id}>
                    <td><strong>{emp?.full_name}</strong><div style={{ fontSize: '11px', color: '#64748b' }}>Annual Quota: {emp?.leave_quota_yearly || 12} d</div></td>
                    <td><strong>{l.leave_type} ({l.days_count}d)</strong><div style={{ fontSize: '11px', color: '#64748b' }}>{String(l.from_date).slice(0, 10)} → {String(l.to_date).slice(0, 10)} • {l.reason}</div></td>
                    <td><span className={l.status === 'Approved' ? 'adm-pill adm-pill-green' : l.status === 'Rejected' ? 'adm-pill adm-pill-red' : 'adm-pill adm-pill-amber'}>{l.status}</span></td>
                    <td>
                      {l.status === 'Pending' && (
                        <div style={{ display: 'flex', gap: '5px' }}>
                          <button type="button" className="adm-btn-icon" onClick={() => actLeave(l.id, 'Approved')}><CheckCircle2 size={13} color="#059669" /> Approve</button>
                          <button type="button" className="adm-btn-icon adm-btn-danger" onClick={() => actLeave(l.id, 'Rejected')}><XCircle size={13} /></button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="adm-panel">
          <div className="adm-panel-head"><h3>+ Apply Staff Leave</h3></div>
          <form onSubmit={submitLeave} className="form-grid">
            <div className="form-field form-field-full"><label>Employee *</label><select value={leaveForm.employee_id} onChange={(e) => setLeaveForm({ ...leaveForm, employee_id: e.target.value })}>{employees.map((e) => <option key={e.id} value={e.id}>{e.full_name} ({e.department_category})</option>)}</select></div>
            <div className="form-field"><label>Leave Type</label><select value={leaveForm.leave_type} onChange={(e) => setLeaveForm({ ...leaveForm, leave_type: e.target.value })}><option value="Casual Leave">Casual Leave (CL)</option><option value="Sick Leave">Sick Leave (SL)</option><option value="Paid Privilege Leave">Privilege Leave (PL)</option><option value="Unpaid / LWP">Unpaid Leave (LWP)</option></select></div>
            <div className="form-field"><label>Reason *</label><input required value={leaveForm.reason} onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })} /></div>
            <div className="form-field"><label>From Date *</label><input type="date" required value={leaveForm.from_date} onChange={(e) => setLeaveForm({ ...leaveForm, from_date: e.target.value })} /></div>
            <div className="form-field"><label>To Date *</label><input type="date" required value={leaveForm.to_date} onChange={(e) => setLeaveForm({ ...leaveForm, to_date: e.target.value })} /></div>
            <div className="form-field-full"><button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Submit Leave Request</button></div>
          </form>
        </div>
      </div>

      <div className="founder-grid" style={{ alignItems: 'start' }}>
        <div className="adm-panel">
          <div className="adm-panel-head"><h3>Official Holiday &amp; Textile Bandh Calendar ({holidays.length})</h3></div>
          <table className="adm-table">
            <thead><tr><th>Date</th><th>Occasion</th><th>Type</th></tr></thead>
            <tbody>
              {holidays.map((h) => (
                <tr key={h.id}><td><strong>{String(h.holiday_date).slice(0, 10)}</strong></td><td>{h.title}</td><td><span className="adm-pill adm-pill-purple">{h.holiday_type}</span></td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="adm-panel">
          <div className="adm-panel-head"><h3>+ Add Festival / Market Holiday</h3></div>
          <form onSubmit={addHoliday} className="form-grid">
            <div className="form-field"><label>Date *</label><input type="date" required value={holForm.holiday_date} onChange={(e) => setHolForm({ ...holForm, holiday_date: e.target.value })} /></div>
            <div className="form-field"><label>Type</label><select value={holForm.holiday_type} onChange={(e) => setHolForm({ ...holForm, holiday_type: e.target.value })}><option value="Regional Festival">Regional Festival</option><option value="National Holiday">National Holiday</option><option value="Textile Market Bandh">Textile Market Bandh</option></select></div>
            <div className="form-field form-field-full"><label>Holiday Title *</label><input required value={holForm.title} onChange={(e) => setHolForm({ ...holForm, title: e.target.value })} placeholder="e.g. Raksha Bandhan Holiday" /></div>
            <div className="form-field-full"><button type="submit" className="btn btn-royal btn-sm" style={{ width: '100%' }}>Add to Holiday Calendar</button></div>
          </form>
        </div>
      </div>
    </div>
  );
}

/* ---------- 3. SALES TARGETS, WEEKLY-OFF ROSTER, KYC & ASSETS + LETTERS ---------- */
export function HrTargetsKycRosterTab({
  employees = [],
  onReload,
  onPrintLetter,
  notify,
}) {
  const [targetEdits, setTargetEdits] = useState({});
  const [rosterEdits, setRosterEdits] = useState({});

  const saveTarget = async (emp) => {
    const ed = targetEdits[emp.id] || {};
    const target = Number(ed.sales_target_inr ?? emp.sales_target_inr);
    const achieved = Number(ed.sales_achieved_inr ?? emp.sales_achieved_inr);
    const autoBonus = achieved > target && target > 0 ? Math.round((achieved - target) * 0.02 + emp.incentive_inr) : Number(ed.incentive_inr ?? emp.incentive_inr);
    const r = await fetch('/api/hr/operations', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'update_target_incentive', employee_id: emp.id, sales_target_inr: target, sales_achieved_inr: achieved, incentive_inr: ed.incentive_inr ?? autoBonus }),
    });
    if (r.ok) {
      onReload();
      notify(`Synced Target & Incentive for ${emp.full_name} into Payroll!`);
    }
  };

  const saveRosterKyc = async (emp) => {
    const ed = rosterEdits[emp.id] || {};
    const r = await fetch('/api/hr/operations', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'update_shift_kyc',
        employee_id: emp.id,
        shift_timing: ed.shift_timing ?? emp.shift_timing,
        weekly_off_day: ed.weekly_off_day ?? emp.weekly_off_day,
        kyc_aadhaar: ed.kyc_aadhaar ?? emp.kyc_aadhaar,
        kyc_pan: ed.kyc_pan ?? emp.kyc_pan,
        kyc_bank: ed.kyc_bank ?? emp.kyc_bank,
        assets_issued: ed.assets_issued ?? emp.assets_issued,
      }),
    });
    if (r.ok) {
      onReload();
      notify(`Saved Shift, Week-Off & KYC Assets for ${emp.full_name}!`);
    }
  };

  const salesLeaders = useMemo(() => {
    return [...employees]
      .filter((e) => Number(e.sales_target_inr) > 0 || Number(e.sales_achieved_inr) > 0 || /sales/i.test(e.department_category || ''))
      .sort((a, b) => Number(b.sales_achieved_inr || 0) - Number(a.sales_achieved_inr || 0))
      .slice(0, 5);
  }, [employees]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} className="no-print">
      {/* Live Showroom Sales Executive Leaderboard */}
      {salesLeaders.length > 0 && (
        <div className="adm-panel" style={{ background: 'linear-gradient(135deg, #0b162c, #172554)', color: '#fff', border: 'none' }}>
          <div className="adm-panel-head">
            <div>
              <h3 style={{ color: '#fff', fontSize: '18px' }}><Sparkles size={16} style={{ verticalAlign: 'middle', marginRight: '6px', color: '#fde68a' }} /> Showroom Sales &amp; Commission Leaderboard</h3>
              <p style={{ color: '#cbd5e1', fontSize: '12.5px', marginTop: '2px' }}>Monthly target achievement ranking with auto bonus unlock status.</p>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
            {salesLeaders.map((emp, rank) => {
              const tg = Math.max(1, Number(emp.sales_target_inr || 250000));
              const ach = Number(emp.sales_achieved_inr || 0);
              const pct = Math.min(140, Math.round((ach / tg) * 100));
              const metGoal = ach >= tg;
              return (
                <div key={emp.id} style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.16)', borderRadius: '14px', padding: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                    <span style={{ fontSize: '11px', fontWeight: 800, color: '#fde68a' }}>#{rank + 1} {rank === 0 ? 'Top Closer' : emp.emp_code}</span>
                    <span className={metGoal ? 'adm-pill adm-pill-green' : 'adm-pill adm-pill-amber'}>
                      {metGoal ? 'Bonus Unlocked' : `${pct}% of Goal`}
                    </span>
                  </div>
                  <strong style={{ fontSize: '14px', color: '#fff' }}>{emp.full_name}</strong>
                  <div style={{ fontSize: '12px', color: '#cbd5e1', marginTop: '3px' }}>
                    {formatMoney(ach, 'INR')} / {formatMoney(tg, 'INR')}
                  </div>
                  <div style={{ height: '6px', borderRadius: '999px', background: 'rgba(255,255,255,0.16)', overflow: 'hidden', marginTop: '8px' }}>
                    <div style={{ height: '100%', width: `${Math.min(100, pct)}%`, background: metGoal ? '#10b981' : '#f59e0b' }} />
                  </div>
                  <div style={{ fontSize: '11px', color: '#a7f3d0', marginTop: '6px', fontWeight: 700 }}>
                    Incentive Bonus: {formatMoney(emp.incentive_inr || 0, 'INR')}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Sales Target vs Achievement Incentive Tracker */}
      <div className="adm-panel">
        <div className="adm-panel-head">
          <div>
            <h3><Target size={18} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> Sales Target vs Achievement &amp; Auto Payroll Incentives</h3>
            <p style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>Track monthly sales targets for showroom staff &amp; sync commission bonuses straight into salary slips.</p>
          </div>
        </div>
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead><tr><th>Staff &amp; Category</th><th>Monthly Target (₹)</th><th>Sales Achieved (₹)</th><th>Payroll Incentive (₹)</th><th>Sync</th></tr></thead>
            <tbody>
              {employees.map((emp) => {
                const ed = targetEdits[emp.id] || {};
                const tg = Number(ed.sales_target_inr ?? emp.sales_target_inr);
                const ach = Number(ed.sales_achieved_inr ?? emp.sales_achieved_inr);
                const pct = tg > 0 ? Math.round((ach / tg) * 100) : 0;
                return (
                  <tr key={emp.id}>
                    <td><strong>{emp.full_name}</strong><div style={{ fontSize: '11px', color: '#64748b' }}>{emp.department_category} {tg > 0 && `• ${pct}% of goal`}</div></td>
                    <td><input type="number" value={ed.sales_target_inr ?? emp.sales_target_inr} onChange={(e) => setTargetEdits({ ...targetEdits, [emp.id]: { ...ed, sales_target_inr: e.target.value } })} style={{ width: '105px', padding: '4px 6px', borderRadius: '6px', border: '1px solid #cbd5e1' }} /></td>
                    <td><input type="number" value={ed.sales_achieved_inr ?? emp.sales_achieved_inr} onChange={(e) => setTargetEdits({ ...targetEdits, [emp.id]: { ...ed, sales_achieved_inr: e.target.value } })} style={{ width: '105px', padding: '4px 6px', borderRadius: '6px', border: '1px solid #cbd5e1' }} /></td>
                    <td><input type="number" value={ed.incentive_inr ?? emp.incentive_inr} onChange={(e) => setTargetEdits({ ...targetEdits, [emp.id]: { ...ed, incentive_inr: e.target.value } })} style={{ width: '90px', padding: '4px 6px', borderRadius: '6px', border: '1px solid #cbd5e1', fontWeight: 700, color: '#059669' }} /></td>
                    <td><button type="button" className="btn btn-gold btn-sm" style={{ padding: '4px 10px', fontSize: '11.5px' }} onClick={() => saveTarget(emp)}><Sparkles size={12} /> Sync Bonus</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Shift Roster, KYC & Assets + Appointment Letters */}
      <div className="adm-panel">
        <div className="adm-panel-head">
          <h3><ShieldCheck size={18} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> Shift Roster, Weekly Offs, KYC Assets &amp; Official Letters</h3>
        </div>
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead><tr><th>Staff</th><th>Shift &amp; Weekly Off</th><th>KYC Docs</th><th>Uniform / Assets</th><th>Save / Letter</th></tr></thead>
            <tbody>
              {employees.map((emp) => {
                const ed = rosterEdits[emp.id] || {};
                const aad = ed.kyc_aadhaar ?? emp.kyc_aadhaar;
                const pan = ed.kyc_pan ?? emp.kyc_pan;
                const bnk = ed.kyc_bank ?? emp.kyc_bank;
                return (
                  <tr key={emp.id}>
                    <td><strong>{emp.full_name}</strong><div style={{ fontSize: '11px', color: '#64748b' }}>{emp.designation}</div></td>
                    <td>
                      <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                        <input value={ed.shift_timing ?? emp.shift_timing} onChange={(e) => setRosterEdits({ ...rosterEdits, [emp.id]: { ...ed, shift_timing: e.target.value } })} style={{ width: '132px', padding: '4px 6px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '11.5px' }} />
                        <select value={ed.weekly_off_day ?? emp.weekly_off_day} onChange={(e) => setRosterEdits({ ...rosterEdits, [emp.id]: { ...ed, weekly_off_day: e.target.value } })} style={{ padding: '4px 6px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '11.5px' }}>
                          {WEEK_DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
                        </select>
                      </div>
                    </td>
                    <td style={{ fontSize: '11px' }}>
                      <label style={{ marginRight: '6px' }}><input type="checkbox" checked={Boolean(aad)} onChange={(e) => setRosterEdits({ ...rosterEdits, [emp.id]: { ...ed, kyc_aadhaar: e.target.checked ? 1 : 0 } })} /> Aad</label>
                      <label style={{ marginRight: '6px' }}><input type="checkbox" checked={Boolean(pan)} onChange={(e) => setRosterEdits({ ...rosterEdits, [emp.id]: { ...ed, kyc_pan: e.target.checked ? 1 : 0 } })} /> PAN</label>
                      <label><input type="checkbox" checked={Boolean(bnk)} onChange={(e) => setRosterEdits({ ...rosterEdits, [emp.id]: { ...ed, kyc_bank: e.target.checked ? 1 : 0 } })} /> Bank</label>
                    </td>
                    <td><input value={ed.assets_issued ?? emp.assets_issued ?? ''} onChange={(e) => setRosterEdits({ ...rosterEdits, [emp.id]: { ...ed, assets_issued: e.target.value } })} style={{ width: '140px', padding: '4px 6px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '11.5px' }} /></td>
                    <td style={{ display: 'flex', gap: '5px' }}>
                      <button type="button" className="adm-btn-icon" onClick={() => saveRosterKyc(emp)}>Save</button>
                      <button type="button" className="adm-btn-icon" onClick={() => onPrintLetter(emp)}><Printer size={12} /> Letter</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ---------- 4. STAFF TRAVEL / TA REIMBURSEMENTS TAB ---------- */
export function HrReimbursementsTab({
  employees = [],
  reimbursements = [],
  activeBranch,
  onReload,
  notify,
}) {
  const [form, setForm] = useState({ employee_id: employees[0]?.id || '', claim_type: 'Market Travel / TA', amount_inr: 500, description: '' });

  const submitClaim = async (e) => {
    e.preventDefault();
    const r = await fetch('/api/hr/operations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'create_reimbursement', branch_code: activeBranch?.branch_code, ...form }) });
    if (r.ok) {
      setForm({ ...form, description: '' });
      onReload();
      notify('Submitted expense reimbursement claim!');
    }
  };

  const actClaim = async (id, status) => {
    const r = await fetch('/api/hr/operations', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'update_reimbursement', id, status }) });
    if (r.ok) {
      onReload();
      notify(`Claim ${status} & Tally Expense Ledger updated!`);
    }
  };

  return (
    <div className="founder-grid no-print" style={{ alignItems: 'start' }}>
      <div className="adm-panel">
        <div className="adm-panel-head"><h3><Receipt size={18} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> Staff Travel &amp; Market Reimbursements ({reimbursements.length})</h3></div>
        <table className="adm-table">
          <thead><tr><th>Staff</th><th>Claim &amp; Notes</th><th>Amount</th><th>Status</th><th>Decision</th></tr></thead>
          <tbody>
            {reimbursements.map((c) => {
              const emp = employees.find((e) => e.id === c.employee_id);
              return (
                <tr key={c.id}>
                  <td><strong>{emp?.full_name}</strong><div style={{ fontSize: '11px', color: '#64748b' }}>{String(c.claim_date).slice(0, 10)}</div></td>
                  <td>{c.claim_type}<div style={{ fontSize: '11px', color: '#64748b' }}>{c.description}</div></td>
                  <td><strong>{formatMoney(c.amount_inr, 'INR')}</strong></td>
                  <td><span className={c.status === 'Approved & Paid' ? 'adm-pill adm-pill-green' : c.status === 'Rejected' ? 'adm-pill adm-pill-red' : 'adm-pill adm-pill-amber'}>{c.status}</span></td>
                  <td>
                    {c.status === 'Pending' && (
                      <div style={{ display: 'flex', gap: '5px' }}>
                        <button type="button" className="adm-btn-icon" onClick={() => actClaim(c.id, 'Approved & Paid')}>Approve</button>
                        <button type="button" className="adm-btn-icon adm-btn-danger" onClick={() => actClaim(c.id, 'Rejected')}><XCircle size={13} /></button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="adm-panel">
        <div className="adm-panel-head"><h3>+ File Travel / Expense Claim</h3></div>
        <form onSubmit={submitClaim} className="form-grid">
          <div className="form-field form-field-full"><label>Employee *</label><select value={form.employee_id} onChange={(e) => setForm({ ...form, employee_id: e.target.value })}>{employees.map((e) => <option key={e.id} value={e.id}>{e.full_name} ({e.department_category})</option>)}</select></div>
          <div className="form-field"><label>Claim Head</label><select value={form.claim_type} onChange={(e) => setForm({ ...form, claim_type: e.target.value })}><option value="Market Travel / TA">Market Travel / TA</option><option value="Outstation Lodging">Outstation Lodging</option><option value="Staff Hospitality">Staff Hospitality / Tea</option><option value="Mobile & Data">Mobile &amp; Data</option><option value="Other Claim">Other Claim</option></select></div>
          <div className="form-field"><label>Amount ₹ *</label><input type="number" required value={form.amount_inr} onChange={(e) => setForm({ ...form, amount_inr: e.target.value })} /></div>
          <div className="form-field form-field-full"><label>Description *</label><input required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Auto/Petrol/Courier bill details" /></div>
          <div className="form-field-full"><button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Submit Reimbursement Claim</button></div>
        </form>
      </div>
    </div>
  );
}
