'use client';

import { numberToIndianWords } from '@/lib/numberToWords';
import { formatMoney } from '@/lib/siteData';

export default function StaffPayslipPrint({ slip, employee, branch }) {
  if (!slip || !employee) return null;
  const totalDed =
    Number(slip.pf_deduction_inr || 0) +
    Number(slip.esic_deduction_inr || 0) +
    Number(slip.pt_deduction_inr || 0) +
    Number(slip.advance_deducted_inr || 0);

  return (
    <div className="a4-inv-box">
      <div className="a4-inv-banner">
        <span>MONTHLY SALARY SLIP &amp; WAGE STATEMENT • {slip.pay_month}</span>
        <span>SLIP NO: {slip.slip_no}</span>
      </div>

      <div className="a4-inv-headgrid">
        <div className="a4-inv-cell" style={{ borderRight: '1px solid #0f172a' }}>
          <div style={{ fontSize: '18px', fontWeight: 900, color: '#13294b' }}>
            {branch?.branch_name || 'AJMERA FASHION LIMITED'}
          </div>
          <div style={{ fontSize: '11.5px', lineHeight: 1.45, marginTop: '3px' }}>
            {branch?.address}<br />
            {branch?.city}, {branch?.state} • Ph: {branch?.phone}
          </div>
        </div>
        <div className="a4-inv-cell">
          <div className="a4-meta-pairs">
            <div><span>Pay Month:</span><strong>{slip.pay_month}</strong></div>
            <div><span>Payment Status:</span><strong>{slip.payment_status} ({slip.payment_mode})</strong></div>
            <div><span>Payable Days / OT:</span><strong>{slip.present_days} Days • {slip.overtime_hours} OT Hrs</strong></div>
            {slip.pieces_count > 0 && <div><span>Karigar Pieces:</span><strong>{slip.pieces_count} Pcs Completed</strong></div>}
          </div>
        </div>
      </div>

      <div className="a4-inv-headgrid" style={{ borderTop: 'none' }}>
        <div className="a4-inv-cell" style={{ borderRight: '1px solid #0f172a' }}>
          <div className="a4-meta-pairs">
            <div><span>Employee Name:</span><strong>{employee.full_name} ({employee.emp_code})</strong></div>
            <div><span>Department Category:</span><strong>{employee.department_category}</strong></div>
            <div><span>Designation:</span><strong>{employee.designation}</strong></div>
          </div>
        </div>
        <div className="a4-inv-cell">
          <div className="a4-meta-pairs">
            <div><span>Pay Structure:</span><strong>{employee.pay_type}</strong></div>
            <div><span>Bank A/C &amp; IFSC:</span><strong>{employee.bank_account_no || 'Cash Counter'} {employee.ifsc_code ? `(${employee.ifsc_code})` : ''}</strong></div>
            <div><span>PAN / Phone:</span><strong>{employee.pan_no || '-'} • {employee.phone}</strong></div>
          </div>
        </div>
      </div>

      <div className="a4-inv-headgrid" style={{ borderTop: 'none' }}>
        <div className="a4-inv-cell" style={{ borderRight: '1px solid #0f172a', padding: 0 }}>
          <table className="a4-items-table" style={{ border: 'none' }}>
            <thead><tr><th style={{ textAlign: 'left' }}>Earnings Breakdown</th><th style={{ textAlign: 'right' }}>Amount (₹)</th></tr></thead>
            <tbody>
              <tr><td>Basic Salary / Piece Wages</td><td style={{ textAlign: 'right' }}>₹{Number(slip.basic_earned_inr).toLocaleString('en-IN')}</td></tr>
              <tr><td>House Rent Allowance (HRA)</td><td style={{ textAlign: 'right' }}>₹{Number(slip.hra_earned_inr).toLocaleString('en-IN')}</td></tr>
              <tr><td>Conveyance &amp; Allowance</td><td style={{ textAlign: 'right' }}>₹{Number(slip.conveyance_inr).toLocaleString('en-IN')}</td></tr>
              <tr><td>Overtime Bonus ({slip.overtime_hours} hrs)</td><td style={{ textAlign: 'right' }}>₹{Number(slip.ot_bonus_inr).toLocaleString('en-IN')}</td></tr>
              <tr><td>Performance / Sales Incentive</td><td style={{ textAlign: 'right' }}>₹{Number(slip.incentive_inr).toLocaleString('en-IN')}</td></tr>
              <tr><td><strong>Gross Earnings (A)</strong></td><td style={{ textAlign: 'right' }}><strong>₹{Number(slip.gross_salary_inr).toLocaleString('en-IN')}</strong></td></tr>
            </tbody>
          </table>
        </div>

        <div className="a4-inv-cell" style={{ padding: 0 }}>
          <table className="a4-items-table" style={{ border: 'none' }}>
            <thead><tr><th style={{ textAlign: 'left' }}>Deductions Breakdown</th><th style={{ textAlign: 'right' }}>Amount (₹)</th></tr></thead>
            <tbody>
              <tr><td>Employee PF Contribution (12%)</td><td style={{ textAlign: 'right' }}>₹{Number(slip.pf_deduction_inr).toLocaleString('en-IN')}</td></tr>
              <tr><td>ESIC Contribution (0.75%)</td><td style={{ textAlign: 'right' }}>₹{Number(slip.esic_deduction_inr).toLocaleString('en-IN')}</td></tr>
              <tr><td>Professional Tax (PT)</td><td style={{ textAlign: 'right' }}>₹{Number(slip.pt_deduction_inr).toLocaleString('en-IN')}</td></tr>
              <tr><td>Advance / Upaad Recovery</td><td style={{ textAlign: 'right' }}>₹{Number(slip.advance_deducted_inr).toLocaleString('en-IN')}</td></tr>
              <tr><td>Other / TDS</td><td style={{ textAlign: 'right' }}>₹0</td></tr>
              <tr><td><strong>Total Deductions (B)</strong></td><td style={{ textAlign: 'right' }}><strong>₹{totalDed.toLocaleString('en-IN')}</strong></td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="a4-inv-headgrid" style={{ borderTop: 'none' }}>
        <div className="a4-inv-cell" style={{ borderRight: '1px solid #0f172a' }}>
          <div style={{ fontSize: '10.5px', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Net Salary In Words</div>
          <strong style={{ fontSize: '12.5px' }}>{numberToIndianWords(slip.net_payable_inr)}</strong>
          <div style={{ fontSize: '10.5px', color: '#475569', marginTop: '6px' }}>
            Synced with Tally Salary Payable Ledger ({branch?.branch_code})
          </div>
        </div>
        <div className="a4-inv-cell" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', textAlign: 'right' }}>
          <div>
            <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 700 }}>NET PAYABLE SALARY (A - B)</div>
            <div style={{ fontSize: '24px', fontWeight: 900, color: '#059669' }}>{formatMoney(slip.net_payable_inr, 'INR')}</div>
          </div>
          <div style={{ fontSize: '10.5px', borderTop: '1px dashed #94a3b8', display: 'inline-block', paddingTop: '3px', marginLeft: 'auto', marginTop: '10px' }}>
            HR / Accounts Authorized Signatory
          </div>
        </div>
      </div>
    </div>
  );
}

export function StaffAppointmentLetterPrint({ employee, branch }) {
  if (!employee) return null;
  const grossPackage =
    employee.pay_type === 'Piece Rate / Karigar'
      ? `Piece-Rate @ ₹${employee.piece_rate_inr}/Pc + ₹${employee.conveyance_inr} Conveyance`
      : `${formatMoney(Number(employee.basic_salary_inr) + Number(employee.hra_inr) + Number(employee.conveyance_inr), 'INR')} / Month Gross`;

  return (
    <div style={{ padding: '28px', border: '1.5px solid #0f172a', background: '#fff', color: '#0f172a', fontSize: '13px', lineHeight: 1.65 }}>
      <div style={{ borderBottom: '2px solid #13294b', paddingBottom: '12px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <strong style={{ fontSize: '22px', color: '#13294b', display: 'block' }}>{branch?.branch_name || 'AJMERA FASHION LIMITED'}</strong>
          <span style={{ fontSize: '12px', color: '#475569' }}>{branch?.address} • {branch?.city}, {branch?.state}</span>
        </div>
        <div style={{ textAlign: 'right', fontSize: '12px' }}>
          <strong>OFFICIAL APPOINTMENT &amp; HR LETTER</strong>
          <div>Ref: HR/{branch?.branch_code}/{employee.emp_code}</div>
        </div>
      </div>

      <p><strong>Date:</strong> {new Date().toLocaleDateString('en-IN')}</p>
      <p>
        <strong>To:</strong> {employee.full_name} ({employee.emp_code})<br />
        <strong>Contact:</strong> {employee.phone} • <strong>Department Category:</strong> {employee.department_category}
      </p>

      <h3 style={{ color: '#13294b', margin: '18px 0 10px' }}>Subject: Letter of Employment &amp; Compensation Terms — {employee.designation}</h3>
      <p>
        Dear <strong>{employee.full_name}</strong>, we are pleased to confirm your association with{' '}
        <strong>{branch?.branch_name || 'Ajmera Fashion Limited'}</strong> in the role of{' '}
        <strong>{employee.designation}</strong> under the <strong>{employee.department_category}</strong>{' '}
        division effective from <strong>{String(employee.joining_date || '').slice(0, 10)}</strong>.
      </p>

      <ul style={{ margin: '14px 0', paddingLeft: '20px' }}>
        <li><strong>Compensation Package:</strong> {grossPackage}</li>
        <li><strong>Duty Shift &amp; Weekly Off:</strong> {employee.shift_timing} • Weekly Off on <strong>{employee.weekly_off_day || 'Wednesday'}</strong></li>
        <li><strong>Statutory Compliance:</strong> {employee.pf_applicable ? 'EPF Enabled' : 'Standard Pay'} / {employee.esic_applicable ? 'ESIC Covered' : 'Non-ESIC'}</li>
        <li><strong>Assets Issued:</strong> {employee.assets_issued || 'ID Card & Store Uniform'}</li>
      </ul>

      <p>You will abide by branch attendance discipline, customer hospitality, and inventory security policies.</p>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '48px' }}>
        <div style={{ borderTop: '1px dashed #64748b', paddingTop: '6px', minWidth: '180px' }}>
          Employee Acceptance Signature
        </div>
        <div style={{ borderTop: '1px dashed #64748b', paddingTop: '6px', minWidth: '180px', textAlign: 'right' }}>
          Authorized HR Signatory ({branch?.branch_code})
        </div>
      </div>
    </div>
  );
}
