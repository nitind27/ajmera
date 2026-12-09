'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { MapPin, Phone, Search, Building2, Sparkles, Navigation } from 'lucide-react';

export default function StoreLocatorClient({ stores = [] }) {
  const [brand, setBrand] = useState('All');
  const [stateFilter, setStateFilter] = useState('All');
  const [search, setSearch] = useState('');

  const states = useMemo(
    () => ['All', ...Array.from(new Set(stores.map((s) => s.state))).sort()],
    [stores]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return stores.filter((s) => {
      const bOk = brand === 'All' || s.brand === brand;
      const stOk = stateFilter === 'All' || s.state === stateFilter;
      const qOk = !q || `${s.store_name} ${s.city} ${s.state} ${s.address}`.toLowerCase().includes(q);
      return bOk && stOk && qOk;
    });
  }, [stores, brand, stateFilter, search]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div className="shop-toolbar">
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {['All', 'Ajmera Trends', 'Little Wings'].map((b) => (
            <button
              key={b}
              type="button"
              className={`tab-pill ${brand === b ? 'active' : ''}`}
              onClick={() => setBrand(b)}
            >
              {b === 'All' ? `All Showrooms (${stores.length})` : b}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '999px', padding: '7px 14px', minWidth: '210px' }}>
            <Search size={14} color="#64748b" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search city or pincode..."
              style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: '13px', width: '100%' }}
            />
          </div>

          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '13px' }}
          >
            {states.map((st) => (
              <option key={st} value={st}>{st === 'All' ? 'All States' : st}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="cards-grid-3">
        {filtered.map((s) => (
          <div key={s.id} className="adm-panel" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className={s.brand === 'Little Wings' ? 'adm-pill adm-pill-purple' : 'adm-pill adm-pill-red'}>
                {s.brand}
              </span>
              <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#047857' }}>
                {s.sqft} sq.ft • Open
              </span>
            </div>

            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '18.5px', color: '#13294b' }}>
              {s.store_name}
            </h3>

            <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start', fontSize: '13.5px', color: '#475569' }}>
              <MapPin size={16} color="#b91c24" style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>{s.address}, <strong>{s.city}, {s.state}</strong></span>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: 'auto', paddingTop: '10px', flexWrap: 'wrap' }}>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${s.store_name} ${s.city} ${s.state}`)}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-royal btn-sm"
              >
                <Navigation size={13} /> Directions
              </a>
              <a href={`tel:${s.phone}`} className="btn btn-outline btn-sm">
                <Phone size={13} /> {s.phone}
              </a>
            </div>
          </div>
        ))}
      </div>

      <div className="d2c-promo-band" style={{ marginTop: '10px' }}>
        <div>
          <div className="hero-kicker" style={{ background: 'rgba(255,255,255,0.12)', color: '#fde68a' }}>
            <Sparkles size={13} /> Own a Showroom in Your City
          </div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '26px', marginBottom: '8px' }}>
            Not Listed in Your City Yet? Reserve Territory Exclusivity!
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '14.5px' }}>
            250+ FOFO outlets across Tier-1, Tier-2 &amp; Tier-3 India with 0% royalty and full setup
            support for both Ajmera Trends &amp; Little Wings.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <Link href="/franchise" className="btn btn-gold">
            <Building2 size={15} /> Ajmera Trends Franchise
          </Link>
          <Link href="/kids-franchise" target="_blank" rel="noopener noreferrer" className="btn btn-primary">
            Little Wings Franchise
          </Link>
        </div>
      </div>
    </div>
  );
}
