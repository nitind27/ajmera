'use client';

import { useState } from 'react';
import Link from 'next/link';
import { TrendingUp, ArrowRight, Calculator } from 'lucide-react';
import { useUi } from './UiContext';
import { formatMoney } from '@/lib/siteData';

const MIX_RATES = {
  sarees: { label: 'Sarees & Palmera Silk', avgCost: 520, marginPct: 45 },
  kurtis: { label: 'Kurtis & Ladies Suits', avgCost: 390, marginPct: 48 },
  bridal: { label: 'Bridal Lehengas & Gowns', avgCost: 1950, marginPct: 52 },
  kids: { label: 'Little Wings Kids Wear', avgCost: 340, marginPct: 46 },
};

export default function ProfitSimulator() {
  const { currency } = useUi();
  const [investment, setInvestment] = useState(100000);
  const [mixKey, setMixKey] = useState('sarees');
  const [turnsPerQuarter, setTurnsPerQuarter] = useState(2.5);

  const mix = MIX_RATES[mixKey];
  const discountPct = investment >= 150000 ? 12 : investment >= 40000 ? 6 : 0;
  const effectiveUnitCost = Math.round(mix.avgCost * (1 - discountPct / 100));
  const estPieces = Math.floor(investment / effectiveUnitCost);
  const retailRevenuePerCycle = Math.round(investment / (1 - mix.marginPct / 100));
  const profitPerCycle = retailRevenuePerCycle - investment;
  const quarterlyProfit = Math.round(profitPerCycle * turnsPerQuarter);

  return (
    <div className="recommender-shell">
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px', alignItems: 'center' }}>
        <div style={{ maxWidth: '520px' }}>
          <div className="hero-kicker">
            <Calculator size={14} /> Retailer Profit &amp; 90-Day Turnover Simulator
          </div>
          <h2 className="section-title" style={{ color: '#fff', fontSize: '28px' }}>
            Calculate Your <span style={{ color: 'var(--gold-light)' }}>Retail ROI</span> with Ajmera
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.8)', marginTop: '8px', fontSize: '14px' }}>
            Slide your wholesale stock budget to preview how many factory-rate pieces you receive,
            your bulk slab savings ({discountPct}%), and projected 90-day profit.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '18px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: 'var(--gold-light)', marginBottom: '6px' }}>
                Wholesale Stock Investment: {formatMoney(investment, currency)}
              </label>
              <input
                type="range"
                min={25000}
                max={500000}
                step={25000}
                value={investment}
                onChange={(e) => setInvestment(Number(e.target.value))}
                style={{ width: '100%', accentColor: '#c8943c' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-field">
                <label style={{ color: 'var(--gold-light)' }}>Category Mix</label>
                <select
                  className="recommender-select"
                  value={mixKey}
                  onChange={(e) => setMixKey(e.target.value)}
                >
                  {Object.entries(MIX_RATES).map(([k, v]) => (
                    <option key={k} value={k}>{v.label}</option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label style={{ color: 'var(--gold-light)' }}>90-Day Stock Turns</label>
                <select
                  className="recommender-select"
                  value={turnsPerQuarter}
                  onChange={(e) => setTurnsPerQuarter(Number(e.target.value))}
                >
                  <option value={2}>2.0x Turns (Conservative)</option>
                  <option value={2.5}>2.5x Turns (Average Showroom)</option>
                  <option value={3.5}>3.5x Turns (Festive High-Velocity)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(170px, 1fr))', gap: '14px', flex: 1 }}>
          <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: '14px', padding: '18px' }}>
            <div style={{ fontSize: '12px', color: 'var(--gold-light)' }}>Wholesale Stock Volume</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '26px', fontWeight: 800, marginTop: '4px' }}>
              ~{estPieces} Pcs
            </div>
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.75)' }}>
              Avg {formatMoney(effectiveUnitCost, currency)}/pc ({discountPct}% slab off)
            </div>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: '14px', padding: '18px' }}>
            <div style={{ fontSize: '12px', color: 'var(--gold-light)' }}>Retail Revenue / Cycle</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '26px', fontWeight: 800, marginTop: '4px' }}>
              {formatMoney(retailRevenuePerCycle, currency)}
            </div>
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.75)' }}>
              At ~{mix.marginPct}% retail gross margin
            </div>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: '14px', padding: '18px' }}>
            <div style={{ fontSize: '12px', color: '#86efac' }}>Profit Per Stock Cycle</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '26px', fontWeight: 800, marginTop: '4px', color: '#86efac' }}>
              +{formatMoney(profitPerCycle, currency)}
            </div>
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.75)' }}>Direct manufacturer advantage</div>
          </div>

          <div style={{ background: 'rgba(200,148,60,0.18)', border: '1px solid rgba(200,148,60,0.45)', borderRadius: '14px', padding: '18px' }}>
            <div style={{ fontSize: '12px', color: 'var(--gold-light)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <TrendingUp size={13} /> 90-Day Projected Profit
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '26px', fontWeight: 800, marginTop: '4px', color: 'var(--gold-light)' }}>
              +{formatMoney(quarterlyProfit, currency)}
            </div>
            <Link href="/products" style={{ fontSize: '12px', color: '#fff', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
              Select Stock Now <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
