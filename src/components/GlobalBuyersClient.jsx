'use client';

import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import {
  Globe,
  CalendarCheck,
  Video,
  MessageCircle,
  Sparkles,
  CheckCircle2,
  Download,
  UserPlus,
  Search,
  ArrowRight,
  Clock,
  Building2,
  ExternalLink,
  Plus,
  MapPin,
  Radar,
  X,
} from 'lucide-react';
import {
  TARGET_EXPORT_MARKETS,
  BUYER_NICHES,
  EXPORT_CATEGORY_OPTIONS,
} from '@/lib/globalLeadsConstants';
import { BRAND } from '@/lib/siteData';

function downloadIcsInvite(session) {
  if (!session) return;
  const dt = String(session.session_date || new Date().toISOString().slice(0, 10)).replace(/-/g, '');
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Ajmera Fashion Global Exports//Auto Discovery Session//EN',
    'BEGIN:VEVENT',
    `UID:${session.session_code}@ajmerafashion.com`,
    `DTSTAMP:${dt}T090000Z`,
    `DTSTART:${dt}T110000Z`,
    `DTEND:${dt}T114500Z`,
    `SUMMARY:Ajmera Export Video Showroom - ${session.company_name} (${session.country})`,
    `DESCRIPTION:Session ${session.session_code}\\nBuyer Time: ${session.buyer_local_slot}\\nSurat IST: ${session.surat_ist_slot}\\nFocus: ${session.categories_focus}\\nSpecialist: ${session.assigned_specialist}\\nRoom: ${session.meeting_room_url}`,
    `LOCATION:${session.meeting_room_url}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${session.session_code}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function GlobalBuyersClient({ initialData }) {
  const [activeMode, setActiveMode] = useState('finder'); // 'finder' | 'book' | 'sessions'
  const [toast, setToast] = useState('');
  const [loading, setLoading] = useState(false);

  const [prospects, setProspects] = useState(initialData.prospects || []);
  const [sessions, setSessions] = useState(initialData.sessions || []);
  const [fxRates] = useState(initialData.fxRates || []);
  const [catalog] = useState(initialData.matchedCatalog || []);

  // Finder Filters & Live Auto-Scout
  const [countryFilter, setCountryFilter] = useState('All');
  const [nicheFilter, setNicheFilter] = useState('All');
  const [stageFilter, setStageFilter] = useState('All');
  const [searchQ, setSearchQ] = useState('');
  const [scoutMode, setScoutMode] = useState('saree_bridal');
  const [scoutCountry, setScoutCountry] = useState('All');
  const [scoutCustomQ, setScoutCustomQ] = useState('');
  const [scouting, setScouting] = useState(false);
  const [scoutStats, setScoutStats] = useState(null);
  const [justAddedIds, setJustAddedIds] = useState([]);
  const [sourceQuickFilter, setSourceQuickFilter] = useState('All'); // 'All' | 'JustFound' | 'LiveOSM' | 'Curated'
  const [scanResultsOnlyNew, setScanResultsOnlyNew] = useState(false);
  const [editingPhoneId, setEditingPhoneId] = useState(null);
  const [phoneDraft, setPhoneDraft] = useState('');
  const [convertModalLead, setConvertModalLead] = useState(null);

  useEffect(() => {
    if (!convertModalLead) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [convertModalLead]);
  const [convertForm, setConvertForm] = useState({
    contact_person: '',
    port_of_discharge: '',
    preferred_incoterm: 'CIF',
    payment_terms: '50% TT Advance / 50% Against BL',
    phone_whatsapp: '',
  });

  // Custom Prospect Modal
  const [showAddForm, setShowAddForm] = useState(false);
  const [newProspect, setNewProspect] = useState({
    company_name: '',
    buyer_name: '',
    country: 'United States',
    city: '',
    buyer_niche: 'Bridal Boutique',
    categories_wanted: 'Banarasi Silk Sarees, Bridal Velvet Lehengas',
    est_monthly_volume_usd: 12000,
    phone_whatsapp: '',
    email: '',
    website_handle: '',
    notes: '',
  });

  // Inbound Auto-Book Session Form
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const [bookForm, setBookForm] = useState({
    country: 'United States',
    city: 'Edison, New Jersey',
    company_name: '',
    buyer_name: '',
    buyer_niche: 'Bridal Boutique',
    categories: ['Banarasi & Kanjivaram Silk Sarees', 'Bridal Velvet & Designer Lehengas'],
    est_monthly_volume_usd: 15000,
    session_date: tomorrow,
    requested_local_slot: TARGET_EXPORT_MARKETS[0].slots[0].buyerLocal,
    language_pref: 'English / Hindi',
    phone_whatsapp: '',
    email: '',
    notes: '',
  });
  const [confirmedPass, setConfirmedPass] = useState(null);

  const selectedMarket = useMemo(
    () => TARGET_EXPORT_MARKETS.find((m) => m.country === bookForm.country) || TARGET_EXPORT_MARKETS[0],
    [bookForm.country]
  );

  const activeFx = useMemo(() => {
    const row = fxRates.find((f) => f.currency_code === selectedMarket.currency);
    return Number(row?.rbi_rate || 85.4);
  }, [fxRates, selectedMarket.currency]);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4200);
  };

  const reloadAll = async () => {
    const res = await fetch('/api/global-leads');
    const d = await res.json();
    if (res.ok) {
      setProspects(d.prospects || []);
      setSessions(d.sessions || []);
    }
  };

  const filteredProspects = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    const list = prospects.filter((p) => {
      if (sourceQuickFilter === 'JustFound' && !justAddedIds.includes(p.id)) return false;
      if (sourceQuickFilter === 'LiveOSM' && !p.is_live_verified) return false;
      if (sourceQuickFilter === 'Curated' && p.is_live_verified) return false;
      if (countryFilter !== 'All' && p.country !== countryFilter) return false;
      if (nicheFilter !== 'All' && p.buyer_niche !== nicheFilter) return false;
      if (stageFilter !== 'All' && p.lead_stage !== stageFilter) return false;
      if (
        q &&
        !`${p.company_name} ${p.buyer_name} ${p.city} ${p.country} ${p.categories_wanted} ${p.notes}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
    return [...list].sort((a, b) => {
      const aNew = justAddedIds.includes(a.id) ? 1 : 0;
      const bNew = justAddedIds.includes(b.id) ? 1 : 0;
      if (bNew !== aNew) return bNew - aNew;
      return Number(b.ai_match_score || 0) - Number(a.ai_match_score || 0);
    });
  }, [prospects, sourceQuickFilter, justAddedIds, countryFilter, nicheFilter, stageFilter, searchQ]);

  const matchedSampleProducts = useMemo(() => {
    return catalog.slice(0, 4);
  }, [catalog]);

  const handleToggleCategory = (cat) => {
    setBookForm((prev) => {
      const exists = prev.categories.includes(cat);
      const next = exists ? prev.categories.filter((c) => c !== cat) : [...prev.categories, cat];
      return { ...prev, categories: next.length ? next : [cat] };
    });
  };

  const handleAutoBookInbound = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/global-leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'auto_book_inbound', ...bookForm }),
      });
      const d = await res.json();
      if (!res.ok) return notify(d.error || 'Could not auto-book session.');
      setConfirmedPass({ lead: d.lead, session: d.session });
      await reloadAll();
      notify(`Auto-Booked Video Session ${d.session.session_code} (${d.session.buyer_local_slot})!`);
    } finally {
      setLoading(false);
    }
  };

  const handleAutoBookProspect = async (lead) => {
    setLoading(true);
    try {
      const res = await fetch('/api/global-leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'auto_book_prospect', lead_id: lead.id }),
      });
      const d = await res.json();
      if (!res.ok) return notify(d.error || 'Auto-book failed.');
      await reloadAll();
      notify(`Auto-Booked ${d.session.session_code} for ${lead.company_name} (${d.session.buyer_local_slot} / ${d.session.surat_ist_slot})!`);
    } finally {
      setLoading(false);
    }
  };

  const handleWhatsAppPitch = async (lead) => {
    if (!lead.phone_whatsapp) {
      setEditingPhoneId(lead.id);
      setPhoneDraft('');
      return notify('Open Maps / Website link on this card to grab phone, then save it here to Pitch on WhatsApp!');
    }
    const pitch = `Namaste ${lead.buyer_name} ji (${lead.company_name}, ${lead.city})! Ajmera Fashion Surat (India's Leading Textile Export House) matches your niche (${lead.buyer_niche}) for ${lead.categories_wanted}. We offer ${lead.preferred_currency} CIF/DDP rates, 0% GST LUT pricing & live Surat studio video selection at your local ${lead.timezone_label} time. Can we confirm a 15-min live video walkthrough?`;
    window.open(
      `https://api.whatsapp.com/send?phone=${String(lead.phone_whatsapp).replace(/\D/g, '')}&text=${encodeURIComponent(pitch)}`,
      '_blank'
    );
    await fetch('/api/global-leads', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'mark_outreach_sent', id: lead.id }),
    });
    await reloadAll();
    notify(`Logged WhatsApp B2B Outreach for ${lead.company_name}!`);
  };

  const handleRunLiveScout = async () => {
    setScouting(true);
    try {
      const res = await fetch('/api/global-leads/discover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          keyword_mode: scoutMode,
          target_country: scoutCountry,
          custom_query: scoutCustomQ,
        }),
      });
      const d = await res.json();
      if (!res.ok) return notify(d.error || 'Live discovery failed.');
      setScoutStats(d);
      const newIds = (d.discoveredLeads || []).map((x) => x.id);
      if (newIds.length > 0) {
        setJustAddedIds((prev) => Array.from(new Set([...newIds, ...prev])));
      }
      setScanResultsOnlyNew(false);
      await reloadAll();
      notify(`Scan complete: ${d.scannedCount} verified stores found (${d.insertedCount} newly saved to MySQL)!`);
    } finally {
      setScouting(false);
    }
  };

  const handleSaveInlinePhone = async (leadId) => {
    if (!phoneDraft.trim()) return;
    await fetch('/api/global-leads', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'update_contact', id: leadId, phone_whatsapp: phoneDraft.trim() }),
    });
    setEditingPhoneId(null);
    setPhoneDraft('');
    await reloadAll();
    notify('Saved WhatsApp / Phone contact to MySQL!');
  };

  const openConvertConfirm = (lead) => {
    const market = TARGET_EXPORT_MARKETS.find((m) => m.country === lead.country);
    setConvertForm({
      contact_person: lead.buyer_name || lead.company_name || '',
      port_of_discharge: market?.defaultPort || `${lead.city || lead.country} Port`,
      preferred_incoterm: 'CIF',
      payment_terms: '50% TT Advance / 50% Against BL',
      phone_whatsapp: lead.phone_whatsapp || '',
    });
    setConvertModalLead(lead);
  };

  const confirmConvertBuyer = async (e) => {
    e.preventDefault();
    if (!convertModalLead) return;
    setLoading(true);
    try {
      const res = await fetch('/api/global-leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'convert_to_buyer',
          lead_id: convertModalLead.id,
          ...convertForm,
        }),
      });
      const d = await res.json();
      if (!res.ok) return notify(d.error || 'Conversion failed.');
      const name = convertModalLead.company_name;
      setConvertModalLead(null);
      await reloadAll();
      notify(`Confirmed & Added ${name} as Active Export ERP Buyer (${d.buyer_code})!`);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProspect = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/global-leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'create_prospect', ...newProspect }),
      });
      const d = await res.json();
      if (!res.ok) return notify(d.error || 'Could not add prospect.');
      setShowAddForm(false);
      await reloadAll();
      notify(`Added Overseas Lead ${d.lead.company_name} (${d.lead.ai_match_score}% Match)!`);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateSessionStatus = async (id, status) => {
    await fetch('/api/global-leads', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'update_session_status', id, status }),
    });
    await reloadAll();
    notify(`Updated session status to ${status}!`);
  };

  const stats = useMemo(() => {
    const avgScore = prospects.length
      ? Math.round(prospects.reduce((s, p) => s + Number(p.ai_match_score || 90), 0) / prospects.length)
      : 92;
    const totalPipelineUsd = prospects.reduce((s, p) => s + Number(p.est_monthly_volume_usd || 0), 0);
    return {
      totalLeads: prospects.length,
      bookedCount: sessions.length,
      avgScore,
      totalPipelineUsd,
    };
  }, [prospects, sessions]);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <Link href="/exports">Global Exports</Link>
            <span>/</span>
            <span>International Buyer Finder &amp; Auto Session</span>
          </div>
          <h1>Global Buyer Finder, Business Matchmaker &amp; Auto Video Session</h1>
          <p>
            Discover verified overseas ethnic fashion boutiques, bridal houses &amp; textile importers,
            send instant WhatsApp proposals, and auto-book timezone-synced Surat Video Showroom sessions.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {toast && (
            <div className="adm-toast" style={{ marginBottom: '18px' }}>
              {toast}
            </div>
          )}

          {/* KPI Strip */}
          <div className="adm-kpi-grid" style={{ marginBottom: '24px' }}>
            <div className="adm-kpi">
              <div className="adm-kpi-label">Matched Overseas Leads</div>
              <div className="adm-kpi-val" style={{ color: '#0284c7' }}>{stats.totalLeads}</div>
              <div className="adm-kpi-sub">10 High-Demand NRI &amp; Global Markets</div>
            </div>
            <div className="adm-kpi">
              <div className="adm-kpi-label">Monthly Export Pipeline</div>
              <div className="adm-kpi-val" style={{ color: '#059669' }}>${stats.totalPipelineUsd.toLocaleString()}</div>
              <div className="adm-kpi-sub">Verified Store Buying Capacity</div>
            </div>
            <div className="adm-kpi">
              <div className="adm-kpi-label">Auto-Booked Video Calls</div>
              <div className="adm-kpi-val" style={{ color: '#b45309' }}>{stats.bookedCount}</div>
              <div className="adm-kpi-sub">Timezone-Synced IST ↔ Global Slots</div>
            </div>
            <div className="adm-kpi">
              <div className="adm-kpi-label">Avg Category Fit Score</div>
              <div className="adm-kpi-val">{stats.avgScore}%</div>
              <div className="adm-kpi-sub">Sarees, Bridal Lehengas, Kurtis &amp; Kids</div>
            </div>
          </div>

          {/* Mode Tabs + Export ERP Shortcut */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '10px',
              marginBottom: '22px',
              padding: '12px 16px',
              background: '#fff',
              borderRadius: '14px',
              border: '1px solid var(--border)',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`btn btn-sm ${activeMode === 'finder' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setActiveMode('finder')}
              >
                <Search size={14} /> Out-of-Country Lead Finder ({prospects.length})
              </button>
              <button
                type="button"
                className={`btn btn-sm ${activeMode === 'book' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setActiveMode('book')}
              >
                <Video size={14} /> Auto-Book Overseas Video Session
              </button>
              <button
                type="button"
                className={`btn btn-sm ${activeMode === 'sessions' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setActiveMode('sessions')}
              >
                <CalendarCheck size={14} /> Auto-Session Calendar ({sessions.length})
              </button>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-gold btn-sm"
                onClick={() => {
                  setActiveMode('finder');
                  setShowAddForm((p) => !p);
                }}
              >
                <Plus size={14} /> Capture New Foreign Lead
              </button>
              <Link href="/export-erp" target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
                Open Export ERP <ExternalLink size={13} />
              </Link>
            </div>
          </div>

          {/* =====================================================================
              MODE 1: OUT-OF-COUNTRY LEAD FINDER & NICHE MATCHMAKING DIRECTORY
             ===================================================================== */}
          {activeMode === 'finder' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {/* LIVE WEB + OPENSTREETMAP REAL STORE AUTO-SCOUT PANEL */}
              <div className="adm-panel" style={{ background: 'linear-gradient(135deg, #091326, #13294b)', color: '#fff', border: 'none' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '14px', marginBottom: '14px' }}>
                  <div>
                    <div style={{ fontSize: '11px', fontWeight: 800, color: '#7dd3fc', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                      <Radar size={13} style={{ verticalAlign: 'middle', marginRight: '5px' }} /> Real-Time Global Cloth &amp; Saree Store Auto-Discovery (Live OpenStreetMap + Web)
                    </div>
                    <h3 style={{ color: '#fff', fontSize: '18px', marginTop: '4px' }}>Auto-Discover Verified Overseas Saree, Bridal &amp; Cloth Stores</h3>
                    <p style={{ color: '#cbd5e1', fontSize: '12.5px', marginTop: '4px', maxWidth: '760px' }}>
                      Scans live OpenStreetMap business directories and verified store websites worldwide (outside India) to find <strong>real physical clothing &amp; saree boutiques</strong> with street addresses, map links, websites, and available phone/email contacts—100% real data.
                    </p>
                  </div>
                  <button type="button" className="btn btn-gold" disabled={scouting} onClick={handleRunLiveScout}>
                    <Radar size={15} /> {scouting ? 'Scanning Live Stores Worldwide...' : 'Auto-Find Real Saree & Cloth Leads Now'}
                  </button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '10px', alignItems: 'end' }}>
                  <div className="form-field">
                    <label style={{ color: '#bae6fd' }}>Product Category Pack</label>
                    <select value={scoutMode} onChange={(e) => setScoutMode(e.target.value)} style={{ background: '#0f172a', color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }}>
                      <option value="saree_bridal">Indian Sarees, Lehengas &amp; Bridal</option>
                      <option value="ethnic_boutique">Ethnic Boutiques &amp; Punjabi Suits</option>
                      <option value="silk_textile">Silk Sarees &amp; Textile Emporiums</option>
                      <option value="kurti_suits">Salwar Kameez &amp; Kurti Boutiques</option>
                      <option value="custom">Custom Search Keyword</option>
                    </select>
                  </div>
                  <div className="form-field">
                    <label style={{ color: '#bae6fd' }}>Target Country Scope</label>
                    <select value={scoutCountry} onChange={(e) => setScoutCountry(e.target.value)} style={{ background: '#0f172a', color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }}>
                      <option value="All">All Countries Outside India (Worldwide)</option>
                      {TARGET_EXPORT_MARKETS.map((m) => <option key={m.country} value={m.country}>{m.country}</option>)}
                    </select>
                  </div>
                  {scoutMode === 'custom' && (
                    <div className="form-field">
                      <label style={{ color: '#bae6fd' }}>Custom Store Keyword</label>
                      <input value={scoutCustomQ} onChange={(e) => setScoutCustomQ(e.target.value)} placeholder="e.g. kanjivaram, bridal saree..." style={{ background: '#0f172a', color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }} />
                    </div>
                  )}
                </div>

                {scoutStats && (
                  <div
                    style={{
                      marginTop: '16px',
                      background: '#fff',
                      color: '#0f172a',
                      borderRadius: '14px',
                      padding: '16px',
                      border: '1.5px solid #38bdf8',
                      boxShadow: '0 14px 32px rgba(2, 6, 23, 0.22)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
                      <div>
                        <div style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a' }}>
                          Live Scan Results — {scoutStats.scannedCount} Real Overseas Stores Found
                        </div>
                        <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                          <span style={{ color: '#059669', fontWeight: 700 }}>+{scoutStats.insertedCount} Newly Added to MySQL</span>
                          <span>•</span>
                          <span>{Math.max(0, (scoutStats.scannedCount || 0) - (scoutStats.insertedCount || 0))} Already in Pipeline</span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className={`btn btn-sm ${!scanResultsOnlyNew ? 'btn-primary' : 'btn-outline'}`}
                          onClick={() => setScanResultsOnlyNew(false)}
                        >
                          All Found ({scoutStats.scannedStores?.length || scoutStats.scannedCount || 0})
                        </button>
                        <button
                          type="button"
                          className={`btn btn-sm ${scanResultsOnlyNew ? 'btn-primary' : 'btn-outline'}`}
                          onClick={() => setScanResultsOnlyNew(true)}
                        >
                          Newly Added Only ({scoutStats.insertedCount || 0})
                        </button>
                        <button type="button" className="adm-btn-icon" onClick={() => setScoutStats(null)} title="Hide Scan Feed">
                          <X size={14} /> Close
                        </button>
                      </div>
                    </div>

                    {(() => {
                      const rows = (scoutStats.scannedStores || scoutStats.discoveredLeads || []).filter((r) =>
                        scanResultsOnlyNew ? r.isNew : true
                      );
                      if (rows.length === 0) {
                        return (
                          <div style={{ padding: '14px', borderRadius: '10px', background: '#f8fafc', fontSize: '12.5px', color: '#475569' }}>
                            All {scoutStats.scannedCount} stores matched in this scan are already saved in your pipeline below. Try switching <strong>Product Category Pack</strong> (e.g. <em>Ethnic Boutiques</em> or <em>Silk Sarees</em>) or selecting a different <strong>Target Country</strong> to discover fresh stores!
                          </div>
                        );
                      }
                      return (
                        <div className="adm-table-wrap" style={{ maxHeight: '300px', overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: '10px' }}>
                          <table className="adm-table">
                            <thead>
                              <tr>
                                <th>#</th>
                                <th>Store Name &amp; Verified Address</th>
                                <th>Country &amp; City</th>
                                <th>Status in DB</th>
                                <th>Contact &amp; Links</th>
                                <th>Action</th>
                              </tr>
                            </thead>
                            <tbody>
                              {rows.map((st, idx) => (
                                <tr key={st.id || st.lead_code || idx} style={{ background: st.isNew ? '#f0fdf4' : '#fff' }}>
                                  <td><strong>{idx + 1}</strong></td>
                                  <td>
                                    <strong>{st.company_name}</strong>
                                    <div style={{ fontSize: '11px', color: '#475569' }}>{st.address_line || st.city}</div>
                                  </td>
                                  <td>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                      <img src={`https://flagcdn.com/w40/${st.country_code || 'us'}.png`} alt={st.country} style={{ width: '20px', height: '14px', borderRadius: '2px', objectFit: 'cover' }} />
                                      <span style={{ fontSize: '12px', fontWeight: 700 }}>{st.city}, {st.country}</span>
                                    </div>
                                  </td>
                                  <td>
                                    {st.isNew ? (
                                      <span className="adm-pill adm-pill-green">NEWLY ADDED</span>
                                    ) : (
                                      <span className="adm-pill adm-pill-blue">ALREADY SAVED</span>
                                    )}
                                  </td>
                                  <td style={{ fontSize: '11.5px' }}>
                                    <div>{st.phone_whatsapp || 'Check Maps'}</div>
                                    <div style={{ display: 'flex', gap: '6px', marginTop: '3px' }}>
                                      {st.map_url && <a href={st.map_url} target="_blank" rel="noreferrer" style={{ color: '#b91c24', fontWeight: 700 }}>Maps ↗</a>}
                                      {/^https?:\/\//i.test(st.website_handle || '') && <a href={st.website_handle} target="_blank" rel="noreferrer" style={{ color: '#0284c7', fontWeight: 700 }}>Web ↗</a>}
                                    </div>
                                  </td>
                                  <td>
                                    <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                                      <button
                                        type="button"
                                        className="adm-btn-icon"
                                        onClick={() => {
                                          setSourceQuickFilter('All');
                                          setCountryFilter('All');
                                          setStageFilter('All');
                                          setSearchQ('');
                                          setTimeout(() => {
                                            document.getElementById(`lead-card-${st.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                          }, 80);
                                        }}
                                      >
                                        Show Card ↓
                                      </button>
                                      {st.lead_stage !== 'Converted to Buyer' && (
                                        <button type="button" className="btn btn-gold btn-sm" style={{ padding: '4px 8px', fontSize: '11px' }} onClick={() => openConvertConfirm(st)}>
                                          Convert
                                        </button>
                                      )}
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      );
                    })()}
                  </div>
                )}
              </div>

              {showAddForm && (
                <form onSubmit={handleCreateProspect} className="adm-panel">
                  <div className="adm-panel-head">
                    <h3>Add New Overseas Boutique / Importer Prospect</h3>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowAddForm(false)}>Close</button>
                  </div>
                  <div className="form-grid">
                    <div className="form-field"><label>Company / Boutique Name *</label><input required value={newProspect.company_name} onChange={(e) => setNewProspect({ ...newProspect, company_name: e.target.value })} placeholder="e.g. Toronto Heritage Silks" /></div>
                    <div className="form-field"><label>Owner / Buyer Name *</label><input required value={newProspect.buyer_name} onChange={(e) => setNewProspect({ ...newProspect, buyer_name: e.target.value })} /></div>
                    <div className="form-field">
                      <label>Target Country *</label>
                      <select value={newProspect.country} onChange={(e) => setNewProspect({ ...newProspect, country: e.target.value })}>
                        {TARGET_EXPORT_MARKETS.map((m) => <option key={m.country} value={m.country}>{m.country} ({m.currency})</option>)}
                      </select>
                    </div>
                    <div className="form-field"><label>City / Shopping Hub</label><input value={newProspect.city} onChange={(e) => setNewProspect({ ...newProspect, city: e.target.value })} placeholder="Brampton / Wembley / Bur Dubai" /></div>
                    <div className="form-field">
                      <label>Store Category / Type</label>
                      <select value={newProspect.buyer_niche} onChange={(e) => setNewProspect({ ...newProspect, buyer_niche: e.target.value })}>
                        {BUYER_NICHES.map((n) => <option key={n} value={n}>{n}</option>)}
                      </select>
                    </div>
                    <div className="form-field"><label>Est. Monthly Volume ($ USD)</label><input type="number" value={newProspect.est_monthly_volume_usd} onChange={(e) => setNewProspect({ ...newProspect, est_monthly_volume_usd: e.target.value })} /></div>
                    <div className="form-field"><label>WhatsApp Number *</label><input required value={newProspect.phone_whatsapp} onChange={(e) => setNewProspect({ ...newProspect, phone_whatsapp: e.target.value })} placeholder="+1 / +44 / +971..." /></div>
                    <div className="form-field"><label>Instagram / Website</label><input value={newProspect.website_handle} onChange={(e) => setNewProspect({ ...newProspect, website_handle: e.target.value })} placeholder="@boutiquehandle" /></div>
                    <div className="form-field form-field-full"><label>Products Needed</label><input value={newProspect.categories_wanted} onChange={(e) => setNewProspect({ ...newProspect, categories_wanted: e.target.value })} /></div>
                    <div className="form-field form-field-full"><label>Lead Intelligence Notes</label><input value={newProspect.notes} onChange={(e) => setNewProspect({ ...newProspect, notes: e.target.value })} /></div>
                    <div className="form-field-full" style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <button type="submit" className="btn btn-primary" disabled={loading}>Save &amp; Score Match</button>
                    </div>
                  </div>
                </form>
              )}

              {/* Source Quick Filter Chips + Filters */}
              <div className="adm-panel">
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '14px', paddingBottom: '12px', borderBottom: '1px solid #f1f5f9' }}>
                  {[
                    { key: 'All', label: `All Saved Leads (${prospects.length})` },
                    ...(justAddedIds.length > 0 ? [{ key: 'JustFound', label: `Just Discovered Now (${justAddedIds.length})` }] : []),
                    { key: 'LiveOSM', label: `Live OSM Verified (${prospects.filter((p) => p.is_live_verified).length})` },
                    { key: 'Curated', label: `Curated Export Hubs (${prospects.filter((p) => !p.is_live_verified).length})` },
                  ].map((chip) => (
                    <button
                      key={chip.key}
                      type="button"
                      className={`btn btn-sm ${sourceQuickFilter === chip.key ? 'btn-primary' : 'btn-outline'}`}
                      onClick={() => setSourceQuickFilter(chip.key)}
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
                <div className="form-grid">
                  <div className="form-field">
                    <label>Search Country, Market Hub or Product</label>
                    <input value={searchQ} onChange={(e) => setSearchQ(e.target.value)} placeholder="Search Edison, Dubai, Leicester, Banarasi..." />
                  </div>
                  <div className="form-field">
                    <label>Country Filter</label>
                    <select value={countryFilter} onChange={(e) => setCountryFilter(e.target.value)}>
                      <option value="All">All Discovered Countries ({Array.from(new Set(prospects.map((p) => p.country))).length})</option>
                      {Array.from(new Set(prospects.map((p) => p.country)))
                        .sort()
                        .map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                    </select>
                  </div>
                  <div className="form-field">
                    <label>Store Category / Type</label>
                    <select value={nicheFilter} onChange={(e) => setNicheFilter(e.target.value)}>
                      <option value="All">All Store Types</option>
                      {BUYER_NICHES.map((n) => <option key={n} value={n}>{n}</option>)}
                    </select>
                  </div>
                  <div className="form-field">
                    <label>Pipeline Stage</label>
                    <select value={stageFilter} onChange={(e) => setStageFilter(e.target.value)}>
                      <option value="All">All Stages</option>
                      <option value="New Match">New Match</option>
                      <option value="WhatsApp Outreach Sent">WhatsApp Outreach Sent</option>
                      <option value="Auto-Session Booked">Auto-Session Booked</option>
                      <option value="Converted to Buyer">Converted to Buyer</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Matched Prospect Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '16px' }}>
                {filteredProspects.map((lead) => {
                  const isJustAdded = justAddedIds.includes(lead.id);
                  return (
                  <div
                    key={lead.id}
                    id={`lead-card-${lead.id}`}
                    className="adm-panel"
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px',
                      justifyContent: 'space-between',
                      border: isJustAdded ? '2px solid #10b981' : undefined,
                      boxShadow: isJustAdded ? '0 10px 28px rgba(16, 185, 129, 0.18)' : undefined,
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <img
                            src={`https://flagcdn.com/w80/${lead.country_code || 'us'}.png`}
                            alt={lead.country}
                            style={{ width: '36px', height: '24px', objectFit: 'cover', borderRadius: '4px', border: '1px solid #e2e8f0' }}
                          />
                          <div>
                            <div style={{ fontWeight: 800, fontSize: '15px', color: '#0f172a' }}>{lead.company_name}</div>
                            <div style={{ fontSize: '12px', color: '#64748b' }}>
                              {lead.buyer_name} • {lead.city}, {lead.country}
                            </div>
                          </div>
                        </div>
                        <span className="adm-pill adm-pill-green" style={{ whiteSpace: 'nowrap' }}>
                          {lead.ai_match_score}% Match
                        </span>
                      </div>

                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '10px' }}>
                        {isJustAdded && (
                          <span className="adm-pill" style={{ background: '#10b981', color: '#fff' }}>JUST DISCOVERED</span>
                        )}
                        {Boolean(lead.is_live_verified) && (
                          <span className="adm-pill" style={{ background: '#dbeafe', color: '#1d4ed8' }}>LIVE OSM VERIFIED</span>
                        )}
                        <span className="adm-pill adm-pill-purple">{lead.buyer_niche}</span>
                        <span className="adm-pill adm-pill-amber">${Number(lead.est_monthly_volume_usd).toLocaleString()} / mo</span>
                        <span
                          className={`adm-pill ${
                            lead.lead_stage === 'Converted to Buyer'
                              ? 'adm-pill-green'
                              : lead.lead_stage === 'Auto-Session Booked'
                              ? 'adm-pill-purple'
                              : 'adm-pill-amber'
                          }`}
                        >
                          {lead.lead_stage}
                        </span>
                      </div>

                      <div style={{ marginTop: '10px', fontSize: '12.5px', color: '#334155', lineHeight: 1.5 }}>
                        <div><strong>Seeking:</strong> {lead.categories_wanted}</div>
                        {lead.address_line && (
                          <div style={{ fontSize: '11.5px', color: '#475569', marginTop: '2px' }}>
                            <MapPin size={11} style={{ verticalAlign: 'middle', marginRight: '4px', color: '#b91c24' }} />
                            {lead.address_line}
                          </div>
                        )}
                        <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '3px' }}>
                          <Clock size={11} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                          {lead.timezone_label} • {lead.preferred_currency} • {lead.phone_whatsapp || 'Phone on Maps/Web'}
                        </div>
                        {lead.email && <div style={{ fontSize: '11.5px', color: '#0284c7' }}>Email: {lead.email}</div>}
                        {lead.notes && (
                          <div style={{ marginTop: '6px', padding: '8px', background: '#f8fafc', borderRadius: '8px', fontSize: '11.5px', color: '#475569' }}>
                            {lead.notes}
                          </div>
                        )}
                        {lead.booked_slot_label && (
                          <div style={{ marginTop: '6px', padding: '6px 9px', background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: '8px', fontSize: '11.5px', color: '#065f46', fontWeight: 700 }}>
                            Session {lead.booked_session_code}: {lead.booked_slot_label}
                          </div>
                        )}
                        {editingPhoneId === lead.id && (
                          <div style={{ marginTop: '8px', display: 'flex', gap: '6px' }}>
                            <input
                              value={phoneDraft}
                              onChange={(e) => setPhoneDraft(e.target.value)}
                              placeholder="Enter WhatsApp/Phone from Maps..."
                              style={{ flex: 1, padding: '5px 8px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '12px' }}
                            />
                            <button type="button" className="btn btn-primary btn-sm" onClick={() => handleSaveInlinePhone(lead.id)}>Save</button>
                          </div>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', paddingTop: '10px', borderTop: '1px solid #f1f5f9' }}>
                      <button type="button" className="btn btn-sm" style={{ background: '#16a34a', color: '#fff', fontWeight: 700 }} onClick={() => handleWhatsAppPitch(lead)}>
                        <MessageCircle size={13} /> {lead.phone_whatsapp ? 'Pitch WhatsApp' : '+ Add Phone'}
                      </button>
                      <button
                        type="button"
                        className="adm-btn-icon"
                        title="Copy International Export Intro Email / Pitch"
                        onClick={() => {
                          const intro = `Subject: Direct Factory Indian Ethnic Wear & Sarees Supply for ${lead.company_name} (${lead.city})\n\nDear ${lead.buyer_name || 'Buyer Team'},\n\nGreetings from Ajmera Fashion Limited (Surat, India — 32+ Yrs Mfg, One-Star Export House).\nWe saw ${lead.company_name} in ${lead.city}, ${lead.country} and can supply direct factory lots in ${lead.categories_wanted} with ${lead.preferred_currency || 'USD'} CIF/DDP Air Cargo delivery in 4–7 days.\n\nBook Live Surat Showroom Video Call: https://ajmerafashion.com/video-call`;
                          navigator.clipboard?.writeText(intro);
                          notify(`Copied International Export Intro Pitch for ${lead.company_name}!`);
                        }}
                      >
                        <Sparkles size={12} /> Copy Pitch
                      </button>
                      <button type="button" className="btn btn-primary btn-sm" disabled={loading} onClick={() => handleAutoBookProspect(lead)}>
                        <Video size={13} /> Auto-Book Call
                      </button>
                      {lead.map_url && (
                        <a href={lead.map_url} target="_blank" rel="noreferrer" className="adm-btn-icon">
                          <MapPin size={12} /> Maps
                        </a>
                      )}
                      {/^https?:\/\//i.test(lead.website_handle || '') && (
                        <a href={lead.website_handle} target="_blank" rel="noreferrer" className="adm-btn-icon">
                          <ExternalLink size={12} /> Web
                        </a>
                      )}
                      {lead.lead_stage !== 'Converted to Buyer' && (
                        <button type="button" className="btn btn-gold btn-sm" disabled={loading} onClick={() => openConvertConfirm(lead)}>
                          <UserPlus size={13} /> Convert Buyer
                        </button>
                      )}
                    </div>
                  </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* =====================================================================
              MODE 2: INSTANT OVERSEAS AUTO-SESSION BOOKING & MATCHMAKING FORM
             ===================================================================== */}
          {activeMode === 'book' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1.15fr 0.85fr', gap: '20px', alignItems: 'start' }}>
              <form onSubmit={handleAutoBookInbound} className="adm-panel">
                <div className="adm-panel-head">
                  <div>
                    <h3><Sparkles size={16} style={{ verticalAlign: 'middle', marginRight: '6px', color: '#b45309' }} /> Smart Timezone Auto-Session &amp; Lead Capture</h3>
                    <p style={{ fontSize: '12.5px', color: '#64748b', marginTop: '2px' }}>
                      Select your country and timezone—the system automatically matches your local business hours with Surat IST studio slots and confirms your session instantly.
                    </p>
                  </div>
                </div>

                {confirmedPass && (
                  <div style={{ marginBottom: '18px', padding: '16px', borderRadius: '14px', background: '#ecfdf5', border: '1.5px solid #10b981', color: '#065f46' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800, fontSize: '16px' }}>
                      <CheckCircle2 size={20} /> Auto-Session Confirmed: {confirmedPass.session.session_code}
                    </div>
                    <div style={{ fontSize: '13px', marginTop: '6px', lineHeight: 1.55 }}>
                      <strong>Buyer Time:</strong> {confirmedPass.session.buyer_local_slot} ↔ <strong>Surat Studio:</strong> {confirmedPass.session.surat_ist_slot}<br />
                      <strong>Export Head:</strong> {confirmedPass.session.assigned_specialist}<br />
                      <strong>Live Room:</strong> <a href={confirmedPass.session.meeting_room_url} target="_blank" rel="noreferrer" style={{ textDecoration: 'underline', fontWeight: 700 }}>{confirmedPass.session.meeting_room_url}</a>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '10px' }}>
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => downloadIcsInvite(confirmedPass.session)}>
                        <Download size={13} /> Download .ics Calendar Invite
                      </button>
                      <a
                        href={`https://api.whatsapp.com/send?phone=${BRAND.whatsappNumber}&text=${encodeURIComponent(
                          `Confirmed Auto-Booked Export Video Session ${confirmedPass.session.session_code} for ${confirmedPass.session.company_name} (${confirmedPass.session.country}) on ${confirmedPass.session.session_date} at ${confirmedPass.session.buyer_local_slot}.`
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-gold btn-sm"
                      >
                        <MessageCircle size={13} /> Send Confirmation on WhatsApp
                      </a>
                    </div>
                  </div>
                )}

                <div className="form-grid">
                  <div className="form-field">
                    <label>Destination Country *</label>
                    <select
                      value={bookForm.country}
                      onChange={(e) => {
                        const m = TARGET_EXPORT_MARKETS.find((x) => x.country === e.target.value) || TARGET_EXPORT_MARKETS[0];
                        setBookForm({
                          ...bookForm,
                          country: m.country,
                          city: m.defaultPort.split('(')[0].trim(),
                          requested_local_slot: m.slots[0]?.buyerLocal || '',
                        });
                      }}
                    >
                      {TARGET_EXPORT_MARKETS.map((m) => (
                        <option key={m.country} value={m.country}>
                          {m.country} — {m.timezone} ({m.currency})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-field">
                    <label>City / Port *</label>
                    <input required value={bookForm.city} onChange={(e) => setBookForm({ ...bookForm, city: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Store / Company Name *</label>
                    <input required value={bookForm.company_name} onChange={(e) => setBookForm({ ...bookForm, company_name: e.target.value })} placeholder="e.g. Royal Sarees Chicago LLC" />
                  </div>
                  <div className="form-field">
                    <label>Your Name *</label>
                    <input required value={bookForm.buyer_name} onChange={(e) => setBookForm({ ...bookForm, buyer_name: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>WhatsApp Number (With Country Code) *</label>
                    <input required value={bookForm.phone_whatsapp} onChange={(e) => setBookForm({ ...bookForm, phone_whatsapp: e.target.value })} placeholder="+1 / +44 / +971..." />
                  </div>
                  <div className="form-field">
                    <label>Business Email</label>
                    <input type="email" value={bookForm.email} onChange={(e) => setBookForm({ ...bookForm, email: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Store Category / Type *</label>
                    <select value={bookForm.buyer_niche} onChange={(e) => setBookForm({ ...bookForm, buyer_niche: e.target.value })}>
                      {BUYER_NICHES.map((n) => <option key={n} value={n}>{n}</option>)}
                    </select>
                  </div>
                  <div className="form-field">
                    <label>Monthly Wholesale Budget ($ USD)</label>
                    <select value={bookForm.est_monthly_volume_usd} onChange={(e) => setBookForm({ ...bookForm, est_monthly_volume_usd: Number(e.target.value) })}>
                      <option value={5000}>$3,000 – $7,000 (Starter Trial Air Lot)</option>
                      <option value={15000}>$8,000 – $20,000 (Regular Store Assortment)</option>
                      <option value={30000}>$25,000+ (Importer / Sea LCL Container)</option>
                    </select>
                  </div>

                  <div className="form-field form-field-full">
                    <label>Select Categories for Live Video Showcase</label>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '4px' }}>
                      {EXPORT_CATEGORY_OPTIONS.map((cat) => {
                        const active = bookForm.categories.includes(cat);
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => handleToggleCategory(cat)}
                            style={{
                              padding: '6px 12px',
                              borderRadius: '999px',
                              fontSize: '12px',
                              fontWeight: 700,
                              cursor: 'pointer',
                              border: active ? '1.5px solid #0284c7' : '1px solid #cbd5e1',
                              background: active ? '#e0f2fe' : '#fff',
                              color: active ? '#0369a1' : '#334155',
                            }}
                          >
                            {cat}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="form-field">
                    <label>Preferred Session Date *</label>
                    <input type="date" required value={bookForm.session_date} onChange={(e) => setBookForm({ ...bookForm, session_date: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Timezone-Matched Slot ({selectedMarket.timezone})</label>
                    <select value={bookForm.requested_local_slot} onChange={(e) => setBookForm({ ...bookForm, requested_local_slot: e.target.value })}>
                      {selectedMarket.slots.map((sl) => (
                        <option key={sl.buyerLocal} value={sl.buyerLocal}>
                          {sl.buyerLocal} ↔ {sl.suratIst}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-field-full" style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '6px' }}>
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                      <Video size={15} /> Match Store &amp; Auto-Book Instant Session
                    </button>
                  </div>
                </div>
              </form>

              {/* Right Column: Auto-Matched Country Desk & Recommended Sample Lots */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="adm-panel" style={{ background: 'linear-gradient(135deg, #091326, #13294b)', color: '#fff' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
                    <img
                      src={`https://flagcdn.com/w80/${selectedMarket.code}.png`}
                      alt={selectedMarket.country}
                      style={{ width: '44px', height: '30px', borderRadius: '6px', objectFit: 'cover' }}
                    />
                    <div>
                      <div style={{ fontSize: '11px', color: '#7dd3fc', fontWeight: 800, textTransform: 'uppercase' }}>Dedicated Export Desk</div>
                      <h3 style={{ color: '#fff', fontSize: '16px' }}>{selectedMarket.country} Hub</h3>
                    </div>
                  </div>
                  <div style={{ fontSize: '12.5px', color: '#cbd5e1', lineHeight: 1.6 }}>
                    <div><strong>Export Head:</strong> {selectedMarket.specialist}</div>
                    <div><strong>Primary Port:</strong> {selectedMarket.defaultPort}</div>
                    <div><strong>Settlement:</strong> {selectedMarket.currency} (1 {selectedMarket.currency} ≈ ₹{activeFx})</div>
                    <div><strong>Compliance:</strong> 0% GST LUT • RoDTEP + Origin Cert Included</div>
                  </div>
                </div>

                <div className="adm-panel">
                  <div className="adm-panel-head">
                    <h3>Auto-Recommended Export Starter Lots</h3>
                    <span className="adm-pill adm-pill-green">{selectedMarket.currency} Quotes</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {matchedSampleProducts.map((p) => {
                      const estFx = ((Number(p.unit_price_inr || 550) * 1.3) / activeFx).toFixed(2);
                      return (
                        <div key={p.id} style={{ display: 'flex', gap: '10px', alignItems: 'center', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '8px' }}>
                          <img src={p.image_url} alt={p.title} style={{ width: '54px', height: '64px', objectFit: 'cover', borderRadius: '6px' }} />
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 700, fontSize: '13px', color: '#0f172a' }}>{p.title}</div>
                            <div style={{ fontSize: '11.5px', color: '#64748b' }}>{p.fabric} • MOQ {p.moq_pieces} pcs</div>
                            <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#059669' }}>
                              ~{selectedMarket.currency} {estFx} / pc (Ex-Surat)
                            </div>
                          </div>
                          <Link href={`/products/${p.slug}`} className="adm-btn-icon"><ArrowRight size={13} /></Link>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =====================================================================
              MODE 3: AUTO-BOOKED DISCOVERY SESSIONS CALENDAR
             ===================================================================== */}
          {activeMode === 'sessions' && (
            <div className="adm-panel">
              <div className="adm-panel-head">
                <div>
                  <h3>Auto-Booked International Video Discovery Calendar ({sessions.length})</h3>
                  <p style={{ fontSize: '12.5px', color: '#64748b', marginTop: '2px' }}>
                    All overseas video sessions synchronize buyer local time with Surat IST studio hours and save directly to video_slots and enquiries in MySQL.
                  </p>
                </div>
              </div>
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Session &amp; Country</th>
                      <th>Date &amp; Paired Timezone</th>
                      <th>Showcase Categories &amp; Manager</th>
                      <th>Meeting Room &amp; Invite</th>
                      <th>Status &amp; Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sessions.map((s) => (
                      <tr key={s.id}>
                        <td>
                          <strong>{s.company_name}</strong>
                          <div style={{ fontSize: '11.5px', color: '#0284c7', fontWeight: 700 }}>{s.buyer_name} • {s.city}, {s.country}</div>
                          <div style={{ fontSize: '11px', color: '#64748b' }}>{s.session_code}</div>
                        </td>
                        <td style={{ fontSize: '12px' }}>
                          <strong>{String(s.session_date).slice(0, 10)}</strong>
                          <div>Buyer: <strong>{s.buyer_local_slot}</strong></div>
                          <div style={{ color: '#64748b' }}>Surat: {s.surat_ist_slot}</div>
                        </td>
                        <td style={{ fontSize: '12px' }}>
                          <div>{s.categories_focus}</div>
                          <div style={{ color: '#475569', marginTop: '2px' }}>{s.assigned_specialist}</div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                            <a href={s.meeting_room_url} target="_blank" rel="noreferrer" className="adm-btn-icon"><Video size={12} /> Join</a>
                            <button type="button" className="adm-btn-icon" onClick={() => downloadIcsInvite(s)}><Download size={12} /> .ics</button>
                          </div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                            <span className={s.status === 'Completed' ? 'adm-pill adm-pill-green' : 'adm-pill adm-pill-purple'}>{s.status}</span>
                            {s.status !== 'Completed' && (
                              <button type="button" className="btn btn-outline btn-sm" style={{ padding: '4px 8px', fontSize: '11px' }} onClick={() => handleUpdateSessionStatus(s.id, 'Completed')}>
                                Mark Done
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ===================== CONFIRM CONVERT LEAD TO EXPORT BUYER MODAL ===================== */}
      {convertModalLead &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="modal-backdrop" onClick={() => setConvertModalLead(null)}>
            <div
              className="modal-card"
              style={{ maxWidth: '580px', margin: 'auto' }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
            >
              <div className="modal-head">
                <div>
                  <h3>Confirm Buyer Conversion</h3>
                  <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.82)' }}>
                    Promote {convertModalLead.company_name} ({convertModalLead.city}, {convertModalLead.country}) to Export ERP
                  </p>
                </div>
                <button type="button" className="modal-close" onClick={() => setConvertModalLead(null)} aria-label="Close confirmation">
                  <X size={18} />
                </button>
              </div>
              <form onSubmit={confirmConvertBuyer} className="modal-body form-grid">
                <div className="form-field form-field-full" style={{ padding: '10px 12px', borderRadius: '10px', background: '#f8fafc', border: '1px solid #e2e8f0', fontSize: '12.5px', color: '#334155' }}>
                  <strong>Confirmation Notice:</strong> Clicking <em>Confirm &amp; Convert Buyer</em> will register <strong>{convertModalLead.company_name}</strong> as an official Overseas Importer inside <strong>Global Export ERP (<code>exp_buyers</code>)</strong> for Commercial Invoicing &amp; Shipping Bills, and mark this lead as <strong>Converted to Buyer</strong>.
                </div>
                <div className="form-field">
                  <label>Authorized Contact Person *</label>
                  <input required value={convertForm.contact_person} onChange={(e) => setConvertForm({ ...convertForm, contact_person: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Phone / WhatsApp</label>
                  <input value={convertForm.phone_whatsapp} onChange={(e) => setConvertForm({ ...convertForm, phone_whatsapp: e.target.value })} placeholder="+1 / +44 / +971..." />
                </div>
                <div className="form-field">
                  <label>Destination Port of Discharge *</label>
                  <input required value={convertForm.port_of_discharge} onChange={(e) => setConvertForm({ ...convertForm, port_of_discharge: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Preferred Incoterm</label>
                  <select value={convertForm.preferred_incoterm} onChange={(e) => setConvertForm({ ...convertForm, preferred_incoterm: e.target.value })}>
                    {['EXW', 'FOB', 'CFR', 'CIF', 'CIP', 'DDP'].map((inc) => <option key={inc} value={inc}>{inc}</option>)}
                  </select>
                </div>
                <div className="form-field form-field-full">
                  <label>Agreed Payment Terms</label>
                  <input value={convertForm.payment_terms} onChange={(e) => setConvertForm({ ...convertForm, payment_terms: e.target.value })} />
                </div>
                <div className="form-field-full" style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
                  <button type="button" className="btn btn-outline" onClick={() => setConvertModalLead(null)}>Cancel</button>
                  <button type="submit" className="btn btn-gold" disabled={loading}>
                    <CheckCircle2 size={15} /> {loading ? 'Converting...' : 'Confirm & Convert to Export Buyer'}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
