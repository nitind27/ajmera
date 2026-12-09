'use client';

import { useState } from 'react';
import { Truck, CheckCircle2 } from 'lucide-react';

const ZONE_MAP = {
  '3': { region: 'Gujarat & Rajasthan', partner: 'VRL Logistics / Shree Maruti Transport', eta: '1–2 Business Days' },
  '4': { region: 'Maharashtra, MP & Chhattisgarh', partner: 'TCI Freight / VRL Surface', eta: '2–3 Business Days' },
  '1': { region: 'Delhi NCR, Punjab, Haryana & UP', partner: 'Safexpress / TCI Air & Surface', eta: '2–4 Business Days' },
  '2': { region: 'Uttar Pradesh & Uttarakhand', partner: 'VRL Logistics / Rivigo Express', eta: '3–4 Business Days' },
  '5': { region: 'Telangana, Andhra & Karnataka', partner: 'VRL Express / Navata Transport', eta: '2–4 Business Days' },
  '6': { region: 'Tamil Nadu & Kerala', partner: 'KPN Parcel / VRL South Express', eta: '3–4 Business Days' },
  '7': { region: 'West Bengal, Odisha & North-East', partner: 'TCI Freight / Delhivery B2B', eta: '3–5 Business Days' },
  '8': { region: 'Bihar & Jharkhand', partner: 'Safexpress / VRL Transport', eta: '3–5 Business Days' },
};

export default function PincodeChecker() {
  const [pin, setPin] = useState('');
  const [result, setResult] = useState(null);

  const checkPin = (e) => {
    e.preventDefault();
    const cleaned = pin.replace(/\D/g, '');
    if (cleaned.length !== 6) {
      setResult({ error: 'Enter a valid 6-digit Indian pincode (e.g. 395002, 110001, 400001).' });
      return;
    }
    const zone = ZONE_MAP[cleaned[0]] || {
      region: 'Pan-India Serviceable Zone',
      partner: 'VRL / TCI / BlueDart B2B',
      eta: '3–5 Business Days',
    };
    setResult({ pin: cleaned, ...zone });
  };

  return (
    <div style={{ marginTop: '18px', padding: '14px', borderRadius: '12px', background: 'var(--surface)', border: '1px solid var(--border)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 700, color: 'var(--royal-deep)', marginBottom: '8px' }}>
        <Truck size={16} />
        Check Surat Dispatch &amp; Transport Delivery ETA
      </div>
      <form onSubmit={checkPin} style={{ display: 'flex', gap: '8px' }}>
        <input
          maxLength={6}
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          placeholder="Enter 6-digit Pincode (e.g. 110001)"
          style={{ flex: 1, border: '1.5px solid var(--border)', borderRadius: '8px', padding: '8px 12px', fontSize: '13.5px' }}
        />
        <button type="submit" className="btn btn-royal btn-sm">Check ETA</button>
      </form>
      {result?.error && <div style={{ color: 'var(--crimson)', fontSize: '12.5px', marginTop: '6px' }}>{result.error}</div>}
      {result && !result.error && (
        <div style={{ marginTop: '8px', fontSize: '12.5px', color: '#166534', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <CheckCircle2 size={15} />
          <span>
            <strong>{result.pin} ({result.region}):</strong> Dispatched in 24 hrs via {result.partner} • ETA{' '}
            <strong>{result.eta}</strong>
          </span>
        </div>
      )}
    </div>
  );
}
