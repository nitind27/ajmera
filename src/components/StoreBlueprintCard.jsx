'use client';

import { LayoutTemplate, Users, Boxes, ShieldCheck } from 'lucide-react';

/** Shared Visual Floor Blueprint Card for /franchise & /kids-franchise */
export default function StoreBlueprintCard({ areaSqft = 1200, brandLabel = 'Ajmera Trends Showroom' }) {
  const sqft = Math.max(400, Number(areaSqft) || 1000);
  const racksCount = Math.max(4, Math.round(sqft / 95));
  const windowMannequins = sqft >= 1400 ? 6 : sqft >= 900 ? 4 : 2;
  const trialRooms = sqft >= 1300 ? 3 : sqft >= 800 ? 2 : 1;
  const staffNeeded = Math.max(2, Math.round(sqft / 320));
  const initialStockPcs = Math.round(sqft * 1.45);

  const zones = [
    { label: 'Glass Window Bays', value: `${windowMannequins} Mannequins`, flex: 1 },
    { label: 'Main Display Wall', value: `${racksCount} Modular Racks`, flex: 2 },
    { label: 'Bridal / Family Lounge', value: sqft >= 1200 ? 'VIP 6-Seater' : 'Boutique 3-Seater', flex: 1.4 },
    { label: 'Trial & Fitting Zones', value: `${trialRooms} Mirror Bays`, flex: 1 },
    { label: 'POS & GST Desk', value: sqft >= 1500 ? '2 Terminals' : '1 Petpooja Terminal', flex: 1 },
  ];

  return (
    <div
      style={{
        background: '#fff',
        border: '1px solid #e7dfd3',
        borderRadius: '20px',
        padding: '22px',
        boxShadow: '0 14px 36px rgba(11, 22, 44, 0.06)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
        <div>
          <div style={{ fontSize: '11px', fontWeight: 800, color: '#0f766e', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            <LayoutTemplate size={13} style={{ verticalAlign: 'middle', marginRight: '5px' }} /> Interactive Store Floor Blueprint
          </div>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', color: '#0b162c', marginTop: '2px' }}>
            {brandLabel} — {sqft.toLocaleString('en-IN')} Sq.Ft Schematic
          </h3>
        </div>
        <span className="adm-pill adm-pill-green">Turnkey 3D Layout Included</span>
      </div>

      {/* Visual Proportional Zone Strip */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
        {zones.map((z, idx) => (
          <div
            key={z.label}
            style={{
              flex: `${z.flex} 1 135px`,
              background: idx % 2 === 0 ? 'linear-gradient(135deg, #f8fafc, #ecfdf5)' : 'linear-gradient(135deg, #faf8f4, #fef3c7)',
              border: '1.5px dashed #cbd5e1',
              borderRadius: '12px',
              padding: '12px',
            }}
          >
            <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>{z.label}</div>
            <strong style={{ display: 'block', fontSize: '14px', color: '#0b162c', marginTop: '3px' }}>{z.value}</strong>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '10px', paddingTop: '12px', borderTop: '1px solid #f1f5f9', fontSize: '12.5px', color: '#334155' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
          <Boxes size={15} color="#b91c24" /> <span>Initial Inventory: <strong>~{initialStockPcs.toLocaleString('en-IN')} Pcs</strong></span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
          <Users size={15} color="#0f766e" /> <span>Recommended Staff: <strong>{staffNeeded} Advisors</strong></span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
          <ShieldCheck size={15} color="#13294b" /> <span>Launch Handover: <strong>30–45 Days</strong></span>
        </div>
      </div>
    </div>
  );
}
