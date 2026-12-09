'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Globe, Plane, ShieldCheck, MessageCircle } from 'lucide-react';
import { EXPORT_COUNTRIES, BRAND, CURRENCIES } from '@/lib/siteData';
import { useUi } from '@/components/UiContext';

export default function ExportsPage() {
  const { currency, changeCurrency, openEnquiry } = useUi();
  const [countryCode, setCountryCode] = useState('us');
  const [cartons, setCartons] = useState(5);

  const selected = EXPORT_COUNTRIES.find((c) => c.code === countryCode) || EXPORT_COUNTRIES[0];
  const estWeightKg = cartons * 22;
  const estPieces = cartons * 40;
  const estFreightInr = cartons * 14500;

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>Global Exports</span>
          </div>
          <h1>Global Textile Export Desk (30+ Countries)</h1>
          <p>
            IEC-compliant export logistics from Surat to USA, UK, UAE, Canada, Australia, Singapore,
            Malaysia, Mauritius, South Africa &amp; Fiji with multi-currency Proforma Invoices.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="recommender-shell" style={{ marginBottom: '48px' }}>
            <div className="hero-kicker">
              <Plane size={14} /> International Carton &amp; Freight Estimator
            </div>
            <h2 className="section-title" style={{ color: '#fff', marginBottom: '16px' }}>
              Estimate Export Lot Size in <span style={{ color: 'var(--gold-light)' }}>{currency}</span>
            </h2>

            <div className="recommender-controls">
              <div className="form-field">
                <label style={{ color: 'var(--gold-light)' }}>Destination Country</label>
                <select
                  className="recommender-select"
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                >
                  {EXPORT_COUNTRIES.map((c) => (
                    <option key={c.code} value={c.code}>{c.name} ({c.transitDays})</option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label style={{ color: 'var(--gold-light)' }}>Export Cartons ({cartons} Master Cartons)</label>
                <input
                  type="range"
                  min={1}
                  max={30}
                  value={cartons}
                  onChange={(e) => setCartons(Number(e.target.value))}
                  style={{ marginTop: '12px', accentColor: '#c8943c' }}
                />
              </div>

              <div className="form-field">
                <label style={{ color: 'var(--gold-light)' }}>Quote Currency</label>
                <select
                  className="recommender-select"
                  value={currency}
                  onChange={(e) => changeCurrency(e.target.value)}
                >
                  {Object.values(CURRENCIES).map((c) => (
                    <option key={c.code} value={c.code}>{c.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="stats-grid" style={{ color: 'var(--ink)' }}>
              <div className="stat-card">
                <div className="stat-number">{estPieces}</div>
                <div className="stat-unit">Approx Pieces</div>
                <p className="stat-text">~40 assorted ethnic pcs per export master carton</p>
              </div>
              <div className="stat-card">
                <div className="stat-number">{estWeightKg} kg</div>
                <div className="stat-unit">Gross Weight</div>
                <p className="stat-text">Moisture-sealed export poly + corrugated packing</p>
              </div>
              <div className="stat-card">
                <div className="stat-number">{selected.transitDays}</div>
                <div className="stat-unit">Transit Window</div>
                <p className="stat-text">DHL / FedEx Air Cargo &amp; Sea LCL options</p>
              </div>
              <div className="stat-card">
                <div className="stat-number">${Math.round(estFreightInr * 0.0118)}</div>
                <div className="stat-unit">Est. Air Freight</div>
                <p className="stat-text">Door-to-door customs clearance available</p>
              </div>
            </div>

            <div style={{ marginTop: '24px', display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
              <button
                type="button"
                onClick={() => openEnquiry('wholesale', `Export Order: ${cartons} Cartons to ${selected.name}`)}
                className="btn btn-gold"
              >
                <Globe size={16} />
                Request Export Proforma Invoice
              </button>
              <Link
                href="/export-erp"
                target="_blank"
                rel="noopener noreferrer"
                className="btn"
                style={{ background: '#0ea5e9', color: '#fff', fontWeight: 800 }}
              >
                <Globe size={16} />
                Open Global Export ERP OS ↗
              </Link>
              <Link
                href="/global-buyers"
                className="btn btn-primary"
                style={{ fontWeight: 800 }}
              >
                Global Lead Finder &amp; Auto Video Call →
              </Link>
              <a
                href={`https://api.whatsapp.com/send?phone=${BRAND.whatsappNumber}&text=${encodeURIComponent(
                  `Hello Export Desk, I want an export quote for ${cartons} cartons to ${selected.name}.`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline"
                style={{ background: 'transparent', color: '#fff', borderColor: 'rgba(255,255,255,0.35)' }}
              >
                <MessageCircle size={16} />
                WhatsApp Export Specialist
              </a>
            </div>
          </div>

          <h2 className="section-title" style={{ marginBottom: '20px' }}>
            Primary <span>Export Destinations</span>
          </h2>
          <div className="export-flags-grid">
            {EXPORT_COUNTRIES.map((country) => (
              <div key={country.code} className="export-country-card">
                <img src={`https://flagcdn.com/w160/${country.code}.png`} alt={country.name} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '14px' }}>{country.name}</div>
                  <div style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>{country.transitDays}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="seo-card" style={{ marginTop: '32px', display: 'flex', alignItems: 'center', gap: '14px' }}>
            <ShieldCheck size={28} color="#166534" style={{ flexShrink: 0 }} />
            <div>
              <strong>Complete Export Documentation Included:</strong> Commercial Invoice, Packing List,
              Certificate of Origin, IEC Compliance, and Bank TT / Swift Wire Instructions.
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
