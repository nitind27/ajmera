'use client';

import { useState } from 'react';
import { Calculator, CheckCircle2 } from 'lucide-react';
import { FRANCHISE_MODELS, formatMoney } from '@/lib/siteData';
import StoreBlueprintCard from './StoreBlueprintCard';

export default function FranchiseRoiCalculator() {
  const [selectedId, setSelectedId] = useState('model_b_26l');
  const [monthlySales, setMonthlySales] = useState(950000);

  const model = FRANCHISE_MODELS.find((m) => m.id === selectedId) || FRANCHISE_MODELS[1];

  const handleSelectModel = (m) => {
    setSelectedId(m.id);
    setMonthlySales(m.estMonthlySales);
  };

  const grossProfit = Math.round((monthlySales * model.grossMarginPct) / 100);
  const estOpex = Math.round(model.investment * 0.042);
  const estNetMonthly = Math.max(0, grossProfit - estOpex);
  const estPayback = estNetMonthly > 0 ? Math.max(8, Math.round(model.investment / estNetMonthly)) : 24;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', marginBottom: '48px' }}>
      <div className="models-grid">
        {FRANCHISE_MODELS.map((m) => (
          <div
            key={m.id}
            role="button"
            tabIndex={0}
            onClick={() => handleSelectModel(m)}
            onKeyDown={(e) => e.key === 'Enter' && handleSelectModel(m)}
            className={`model-card ${selectedId === m.id ? 'active' : ''}`}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--crimson)' }}>{m.royalty}</span>
              <span style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--royal)' }}>{m.exclusivity}</span>
            </div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '19px' }}>{m.name}</h3>
            <div style={{ fontSize: '28px', fontWeight: 800, color: 'var(--royal-deep)' }}>{m.investmentLabel}</div>
            <div style={{ fontSize: '13px', color: 'var(--ink-muted)' }}>Store Area: {m.area}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', marginTop: '6px' }}>
              {m.highlights.map((h) => (
                <div key={h} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px' }}>
                  <CheckCircle2 size={13} color="#166534" /> {h}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="recommender-shell">
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px', alignItems: 'center' }}>
          <div style={{ maxWidth: '520px' }}>
            <div className="hero-kicker">
              <Calculator size={14} /> Interactive FOFO ROI Estimator
            </div>
            <h2 className="section-title" style={{ color: '#fff', fontSize: '28px' }}>
              Projected Returns for <span style={{ color: 'var(--gold-light)' }}>{model.name}</span>
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.8)', marginTop: '8px', fontSize: '14px' }}>
              Adjust expected monthly showroom sales to preview gross margin ({model.grossMarginPct}%),
              operating net profit, and capital payback window (0% royalty).
            </p>
            <div style={{ marginTop: '18px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: 'var(--gold-light)', marginBottom: '6px' }}>
                Estimated Monthly Sales: {formatMoney(monthlySales, 'INR')}
              </label>
              <input
                type="range"
                min={300000}
                max={6000000}
                step={50000}
                value={monthlySales}
                onChange={(e) => setMonthlySales(Number(e.target.value))}
                style={{ width: '100%', accentColor: '#c8943c' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(140px, 1fr))', gap: '14px', flex: 1 }}>
            <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: '14px', padding: '18px' }}>
              <div style={{ fontSize: '12px', color: 'var(--gold-light)' }}>Gross Profit ({model.grossMarginPct}%)</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: 800, marginTop: '6px' }}>
                {formatMoney(grossProfit, 'INR')}
              </div>
              <div style={{ fontSize: '11.5px', color: 'rgba(255,255,255,0.7)' }}>per month</div>
            </div>

            <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: '14px', padding: '18px' }}>
              <div style={{ fontSize: '12px', color: '#86efac' }}>Est. Net Profit</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: 800, marginTop: '6px', color: '#86efac' }}>
                {formatMoney(estNetMonthly, 'INR')}
              </div>
              <div style={{ fontSize: '11.5px', color: 'rgba(255,255,255,0.7)' }}>after est. rent &amp; staff</div>
            </div>

            <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: '14px', padding: '18px' }}>
              <div style={{ fontSize: '12px', color: 'var(--gold-light)' }}>Est. Payback</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: 800, marginTop: '6px' }}>
                ~{estPayback} Mos
              </div>
              <div style={{ fontSize: '11.5px', color: 'rgba(255,255,255,0.7)' }}>5-year renewable term</div>
            </div>
          </div>
        </div>
      </div>

      <StoreBlueprintCard
        areaSqft={
          selectedId === 'model_a_12_5l'
            ? 750
            : selectedId === 'model_b_26l'
            ? 1200
            : selectedId === 'model_c_58l'
            ? 2400
            : 4500
        }
        brandLabel={model.name}
      />
    </div>
  );
}
