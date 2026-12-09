'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Lock, ArrowLeft, KeyRound, Eye, EyeOff, Zap, CheckCircle2 } from 'lucide-react';

const STAFF_CREDENTIALS = [
  {
    role: 'Super Admin',
    badge: 'All Portals',
    desc: 'Master Console, ERP Billing, Staff HR, Global Export ERP, Reels & CMS',
    username: 'admin',
    passcode: 'Ajmera@2026',
    highlight: true,
  },
  {
    role: 'Sales Head',
    badge: 'Sales Desk',
    desc: 'Wholesale Enquiries, Proforma Quotes, Orders & Buyer CRM',
    username: 'sales',
    passcode: 'Sales@2026',
    highlight: false,
  },
  {
    role: 'Franchise Head',
    badge: 'Franchise & Trends',
    desc: 'Ajmera Trends & Little Wings Showrooms, Store Territory Approvals',
    username: 'franchise',
    passcode: 'Franchise@2026',
    highlight: false,
  },
];

export default function AdminLoginGate({
  title = 'Master Admin Sign-In',
  subtitle = 'Role-protected access for Super Admin, Sales Head, Franchise Desk & Catalog Managers.',
}) {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submitCredentials = async (userVal, passVal) => {
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: userVal, password: passVal }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed.');
        return;
      }
      router.refresh();
      window.location.reload();
    } catch {
      setError('Network error during sign-in.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    await submitCredentials(username, password);
  };

  const handleQuickFill = (cred, autoSubmit = false) => {
    setUsername(cred.username);
    setPassword(cred.passcode);
    if (autoSubmit) {
      submitCredentials(cred.username, cred.passcode);
    }
  };

  return (
    <div className="adm-login-shell">
      <div className="adm-login-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
          <div className="adm-brand-badge" style={{ width: '46px', height: '46px', fontSize: '18px' }}>AF</div>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#b91c24', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Ajmera Fashion Limited
            </div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '22px', color: '#0f172a', margin: 0 }}>
              {title}
            </h1>
          </div>
        </div>

        <p style={{ fontSize: '13px', color: '#475569', marginBottom: '16px' }}>
          {subtitle}
        </p>

        {error && (
          <div style={{ padding: '10px 12px', background: '#ffe4e6', color: '#9f1239', borderRadius: '10px', fontSize: '13px', fontWeight: 600, marginBottom: '14px' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="form-grid">
          <div className="form-field form-field-full">
            <label>Staff Username *</label>
            <input
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. admin"
            />
          </div>
          <div className="form-field form-field-full">
            <label>Passcode *</label>
            <div style={{ position: 'relative' }}>
              <input
                required
                type={showPass ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter executive passcode"
                style={{ width: '100%', paddingRight: '40px' }}
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? 'Hide passcode' : 'Show passcode'}
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#64748b',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          <div className="form-field-full">
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
              <Lock size={15} /> {loading ? 'Verifying Session...' : 'Unlock Master Control Panel'}
            </button>
          </div>
        </form>

        {/* Quick Staff Credentials & 1-Click Access */}
        <div className="adm-creds-box">
          <div className="adm-creds-head">
            <span><KeyRound size={13} /> All Role Credentials (1-Click Sign-In)</span>
            <small>Tap Login or Fill</small>
          </div>

          <div className="adm-creds-list">
            {STAFF_CREDENTIALS.map((cred) => (
              <div key={cred.username} className={`adm-cred-row ${cred.highlight ? 'primary' : ''}`}>
                <div className="adm-cred-info">
                  <div className="adm-cred-title">
                    <strong>{cred.role}</strong>
                    <span className="adm-cred-badge">{cred.badge}</span>
                  </div>
                  <div className="adm-cred-desc">{cred.desc}</div>
                  <div className="adm-cred-pair">
                    <span>User: <code>{cred.username}</code></span>
                    <span>Pass: <code>{cred.passcode}</code></span>
                  </div>
                </div>

                <div className="adm-cred-actions">
                  <button
                    type="button"
                    className="btn btn-outline btn-xs"
                    disabled={loading}
                    onClick={() => handleQuickFill(cred, false)}
                  >
                    <CheckCircle2 size={12} /> Fill
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-xs"
                    disabled={loading}
                    onClick={() => handleQuickFill(cred, true)}
                  >
                    <Zap size={12} /> Login
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', fontSize: '12.5px', color: '#64748b' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <ShieldCheck size={14} color="#059669" /> HMAC Cookie Session
          </span>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <Link href="/buyer-account" style={{ fontWeight: 600, color: '#475569' }}>
              Buyer Portal
            </Link>
            <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 700, color: '#13294b' }}>
              <ArrowLeft size={13} /> Back to Website
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
