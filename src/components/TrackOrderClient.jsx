'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Search,
  Truck,
  PackageCheck,
  CheckCircle2,
  FileText,
  ExternalLink,
  Clock,
} from 'lucide-react';
import { formatMoney } from '@/lib/siteData';

const STAGES = ['submitted', 'proforma_sent', 'confirmed', 'dispatched'];

export default function TrackOrderClient() {
  const [mode, setMode] = useState('quote'); // 'quote' | 'phone'
  const [queryText, setQueryText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [orders, setOrders] = useState([]);
  const [searched, setSearched] = useState(false);

  const handleTrack = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setSearched(true);
    try {
      const param = mode === 'quote' ? `quote=${encodeURIComponent(queryText)}` : `phone=${encodeURIComponent(queryText)}`;
      const res = await fetch(`/api/track-order?${param}`);
      const data = await res.json();
      if (!res.ok) {
        setOrders([]);
        setError(data.error || 'Could not look up order.');
        return;
      }
      setOrders(data.orders || []);
    } catch {
      setError('Network error while checking order status.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '26px' }}>
      <div className="seo-card" style={{ maxWidth: '720px', marginInline: 'auto', width: '100%' }}>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
          <button
            type="button"
            className={`tab-pill ${mode === 'quote' ? 'active' : ''}`}
            onClick={() => setMode('quote')}
          >
            Track by Quote #
          </button>
          <button
            type="button"
            className={`tab-pill ${mode === 'phone' ? 'active' : ''}`}
            onClick={() => setMode('phone')}
          >
            Track by Mobile Phone
          </button>
        </div>

        <form onSubmit={handleTrack} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <input
            required
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder={mode === 'quote' ? 'Enter Quote # (e.g. RFQ-2026-1001)' : 'Enter 10-digit Mobile Number'}
            style={{ flex: 1, minWidth: '220px', padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '14px' }}
          />
          <button type="submit" className="btn btn-primary" disabled={loading}>
            <Search size={16} /> {loading ? 'Searching...' : 'Track Dispatch Status'}
          </button>
        </form>
        {error && <div style={{ color: '#b91c24', marginTop: '10px', fontWeight: 600, fontSize: '13.5px' }}>{error}</div>}
      </div>

      {searched && !loading && orders.length === 0 && !error && (
        <div className="seo-card" style={{ textAlign: 'center', maxWidth: '640px', marginInline: 'auto' }}>
          <h3 style={{ marginBottom: '6px' }}>No matching dispatch found</h3>
          <p style={{ color: 'var(--ink-muted)' }}>
            Double-check your Quote Number (e.g. `RFQ-2026-...`) or mobile number.
          </p>
        </div>
      )}

      {orders.map((ord) => {
        const currentIdx = Math.max(0, STAGES.indexOf(ord.status));
        return (
          <div key={ord.id} className="adm-panel" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px', paddingBottom: '14px', borderBottom: '1px solid #e2e8f0' }}>
              <div>
                <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 700 }}>QUOTE / ORDER ID</div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', color: '#13294b' }}>
                  {ord.quote_number}
                </h2>
                <div style={{ fontSize: '13.5px', color: '#475569' }}>
                  {ord.business_name || ord.buyer_name} • {ord.city || ord.country} • {ord.total_pieces} pcs
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '22px', fontWeight: 800, color: '#b91c24' }}>
                  {formatMoney(ord.total_inr, 'INR')}
                </div>
                <Link href={`/proforma/${ord.quote_number}`} target="_blank" className="btn btn-outline btn-sm" style={{ marginTop: '6px' }}>
                  <FileText size={13} /> Open GST Invoice <ExternalLink size={12} />
                </Link>
              </div>
            </div>

            {/* 4-Stage Visual Dispatch Stepper */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px', marginBottom: '22px' }}>
              {[
                { key: 'submitted', label: '1. Quote Received', desc: 'Synced with Surat Desk', icon: Clock },
                { key: 'proforma_sent', label: '2. Proforma Issued', desc: 'GST Bill & Payment Ready', icon: FileText },
                { key: 'confirmed', label: '3. QC & Packing', desc: '5-Stage Quality Check', icon: PackageCheck },
                { key: 'dispatched', label: '4. Transport Dispatched', desc: ord.lr_number ? `LR: ${ord.lr_number}` : 'Ready for LR Allocation', icon: Truck },
              ].map((step, i) => {
                const Icon = step.icon;
                const active = i <= currentIdx;
                return (
                  <div
                    key={step.key}
                    style={{
                      padding: '14px',
                      borderRadius: '14px',
                      background: active ? '#ecfdf5' : '#f8fafc',
                      border: `1.5px solid ${active ? '#10b981' : '#e2e8f0'}`,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontWeight: 800, fontSize: '13.5px', color: active ? '#065f46' : '#64748b' }}>
                      {active ? <CheckCircle2 size={16} color="#059669" /> : <Icon size={16} />}
                      {step.label}
                    </div>
                    <div style={{ fontSize: '12px', color: active ? '#047857' : '#94a3b8', marginTop: '4px' }}>
                      {step.desc}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Transport Partner & LR Box */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px', background: '#f8fafc', padding: '14px 18px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <div>
                <div style={{ fontSize: '11.5px', color: '#64748b', fontWeight: 700 }}>TRANSPORT PARTNER</div>
                <strong>{ord.transport_partner || 'Assigning (VRL / TCI / BlueDart)'}</strong>
              </div>
              <div>
                <div style={{ fontSize: '11.5px', color: '#64748b', fontWeight: 700 }}>LR / BILTE / AWB NUMBER</div>
                <strong>{ord.lr_number || 'Pending Dispatch Update'}</strong>
              </div>
              <div>
                <div style={{ fontSize: '11.5px', color: '#64748b', fontWeight: 700 }}>LINE ITEMS</div>
                <strong>{(ord.items || []).length} SKUs in Shipment</strong>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
