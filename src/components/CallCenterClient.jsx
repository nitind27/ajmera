'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Copy,
  Globe,
  Mic,
  MicOff,
  Monitor,
  Phone,
  PhoneCall,
  PhoneForwarded,
  PhoneIncoming,
  PhoneOff,
  Radio,
  Settings,
  Users,
  X,
} from 'lucide-react';

const RTC_CONFIG = {
  iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
};

function formatDuration(startDt, nowMs) {
  if (!startDt) return '00:00';
  const start = new Date(startDt).getTime();
  if (Number.isNaN(start)) return '00:00';
  const sec = Math.max(0, Math.floor((nowMs - start) / 1000));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function CallCenterClient({ initialData }) {
  const [data, setData] = useState(initialData);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [toast, setToast] = useState(null);
  const [isCustomerMode, setIsCustomerMode] = useState(false);

  // Per-tab PC Seat identity (sessionStorage so even multiple browser tabs on 1 PC act as separate PCs!)
  const [seatCode, setSeatCode] = useState('');
  const [joinName, setJoinName] = useState('');
  const [joinPcLabel, setJoinPcLabel] = useState('');

  // Outbound Dialer & Notes
  const [dialNumber, setDialNumber] = useState('');
  const [dialName, setDialName] = useState('');
  const [callNotes, setCallNotes] = useState('');
  const [transferTarget, setTransferTarget] = useState('');

  // Customer Web-Phone Mode State
  const [custId, setCustId] = useState('');
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');

  // Global Number Config Modal
  const [showSettings, setShowSettings] = useState(false);
  const [cfgDraft, setCfgDraft] = useState(() => ({
    shared_number: initialData?.config?.shared_number || '+91 98250 11223',
    company_label: initialData?.config?.company_label || 'Ajmera Fashion Central Desk',
    provider_mode: initialData?.config?.provider_mode || 'webrtc_lan',
    ring_timeout_sec: initialData?.config?.ring_timeout_sec || 15,
    max_concurrent_lines: initialData?.config?.max_concurrent_lines || 12,
    twilio_sid: initialData?.config?.twilio_sid || '',
    twilio_token: '',
    twilio_twiml_url: initialData?.config?.twilio_twiml_url || '',
    exotel_sid: initialData?.config?.exotel_sid || '',
    exotel_key: initialData?.config?.exotel_key || '',
    exotel_token: '',
    exotel_subdomain: initialData?.config?.exotel_subdomain || 'api.exotel.com',
  }));
  const [originUrl, setOriginUrl] = useState(
    (process.env.NEXT_PUBLIC_SITE_URL || 'https://ajmera.codeatinfotech.com').replace(/\/$/, '')
  );

  // Live WebRTC Audio State
  const [micMuted, setMicMuted] = useState(false);
  const [micReady, setMicReady] = useState(false);
  const localStreamRef = useRef(null);
  const pcRef = useRef(null);
  const remoteAudioRef = useRef(null);
  const connectedCallIdRef = useRef(null);

  const showNotice = (msg, isError = false) => {
    setToast({ msg, isError });
    setTimeout(() => setToast(null), 4500);
  };

  // Detect Customer Mode & restore tab seat on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    setOriginUrl(window.location.origin);
    const sp = new URLSearchParams(window.location.search);
    if (sp.get('customer') === '1') {
      setIsCustomerMode(true);
      let cid = sessionStorage.getItem('ajmera_cc_cust_id');
      if (!cid) {
        cid = `CUST-${Math.floor(1000 + Math.random() * 8999)}`;
        sessionStorage.setItem('ajmera_cc_cust_id', cid);
      }
      setCustId(cid);
    } else {
      const savedSeat = sessionStorage.getItem('ajmera_cc_seat_code') || '';
      if (savedSeat) setSeatCode(savedSeat);
      const nextNum = ((initialData?.agents || []).filter((a) => a.status !== 'offline').length || 0) + 1;
      setJoinPcLabel(`PC-${nextNum}`);
      setJoinName(`Desk Agent ${nextNum}`);
    }
  }, [initialData?.agents]);

  useEffect(() => {
    const t = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const peerIdentifier = isCustomerMode ? custId : seatCode;

  const stopWebRtc = useCallback(() => {
    if (pcRef.current) {
      try {
        pcRef.current.close();
      } catch {
        // Ignore
      }
      pcRef.current = null;
    }
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((tr) => tr.stop());
      localStreamRef.current = null;
    }
    setMicReady(false);
    setMicMuted(false);
    connectedCallIdRef.current = null;
  }, []);

  const ensureMic = useCallback(async () => {
    if (localStreamRef.current) return localStreamRef.current;
    try {
      if (navigator?.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        localStreamRef.current = stream;
        setMicReady(true);
        return stream;
      }
    } catch {
      // Headless or mic-disabled PC still handles signaling/call state cleanly
    }
    return null;
  }, []);

  const sendRtcSignal = useCallback(async (callId, toPeer, signalType, payload) => {
    if (!peerIdentifier || !toPeer || !callId) return;
    await fetch('/api/call-center', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'send_signal',
        seatCode: peerIdentifier,
        call_id: callId,
        from_peer: peerIdentifier,
        to_peer: toPeer,
        signal_type: signalType,
        payload,
      }),
    }).catch(() => {});
  }, [peerIdentifier]);

  const handleSignals = useCallback(async (signals) => {
    if (!Array.isArray(signals) || signals.length === 0) return;
    const ackIds = [];
    for (const sig of signals) {
      ackIds.push(sig.id);
      let payload = {};
      try {
        payload = typeof sig.payload === 'string' ? JSON.parse(sig.payload) : sig.payload;
      } catch {
        continue;
      }

      if (sig.signal_type === 'offer') {
        try {
          const stream = await ensureMic();
          if (pcRef.current) pcRef.current.close();
          const pc = new RTCPeerConnection(RTC_CONFIG);
          pcRef.current = pc;
          connectedCallIdRef.current = sig.call_id;

          if (stream) {
            stream.getTracks().forEach((tr) => pc.addTrack(tr, stream));
          }
          pc.ontrack = (ev) => {
            if (remoteAudioRef.current && ev.streams[0]) {
              remoteAudioRef.current.srcObject = ev.streams[0];
            }
          };
          pc.onicecandidate = (ev) => {
            if (ev.candidate) {
              sendRtcSignal(sig.call_id, sig.from_peer, 'ice', ev.candidate);
            }
          };

          await pc.setRemoteDescription(new RTCSessionDescription(payload));
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          await sendRtcSignal(sig.call_id, sig.from_peer, 'answer', answer);
        } catch {
          // Graceful fallback if no audio device
        }
      } else if (sig.signal_type === 'answer' && pcRef.current) {
        try {
          await pcRef.current.setRemoteDescription(new RTCSessionDescription(payload));
        } catch {
          // Ignore duplicate state
        }
      } else if (sig.signal_type === 'ice' && pcRef.current) {
        try {
          await pcRef.current.addIceCandidate(new RTCIceCandidate(payload));
        } catch {
          // Ignore ICE race
        }
      }
    }

    if (ackIds.length > 0) {
      await fetch('/api/call-center', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'ack_signals', seatCode: peerIdentifier, signal_ids: ackIds }),
      }).catch(() => {});
    }
  }, [ensureMic, peerIdentifier, sendRtcSignal]);

  // Fast 2-Second Live Switchboard Polling & Heartbeat
  useEffect(() => {
    const sync = async () => {
      try {
        const url = peerIdentifier
          ? `/api/call-center?seat=${encodeURIComponent(peerIdentifier)}`
          : '/api/call-center';
        const res = await fetch(url, { cache: 'no-store' });
        if (!res.ok) return;
        const json = await res.json();
        if (json.ok) {
          setData({
            config: json.config,
            agents: json.agents,
            activeCalls: json.activeCalls,
            recentCalls: json.recentCalls,
            stats: json.stats,
          });
          if (json.pendingSignals?.length) {
            handleSignals(json.pendingSignals);
          }
        }
      } catch {
        // Ignore transient network pause
      }
    };

    const timer = setInterval(sync, 2000);
    return () => clearInterval(timer);
  }, [peerIdentifier, handleSignals]);

  const myAgent = useMemo(
    () => (data?.agents || []).find((a) => a.seat_code === seatCode) || null,
    [data, seatCode]
  );

  const myCall = useMemo(() => {
    if (isCustomerMode) {
      return (data?.activeCalls || []).find((c) => c.caller_session_id === custId) || null;
    }
    if (!myAgent) return null;
    return (data?.activeCalls || []).find(
      (c) => Number(c.assigned_agent_id) === Number(myAgent.id) || c.id === myAgent.current_call_id
    ) || null;
  }, [data, myAgent, isCustomerMode, custId]);

  useEffect(() => {
    if (myCall) setCallNotes(myCall.notes || '');
    else if (connectedCallIdRef.current) {
      stopWebRtc();
    }
  }, [myCall?.id, myCall?.status]);

  // Subtle Web Audio API Ring Sound while incoming call rings on THIS PC
  useEffect(() => {
    if (!myCall || myCall.status !== 'ringing' || isCustomerMode) return;
    let active = true;
    const playTone = () => {
      if (!active || typeof window === 'undefined') return;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, ctx.currentTime);
        gain.gain.setValueAtTime(0.06, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.45);
      } catch {
        // Browser may require user click before audio
      }
    };
    playTone();
    const t = setInterval(playTone, 2400);
    return () => {
      active = false;
      clearInterval(t);
    };
  }, [myCall?.id, myCall?.status, isCustomerMode]);

  const runAction = async (payload, customMsg = null) => {
    const res = await fetch('/api/call-center', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ seatCode: peerIdentifier, ...payload }),
    });
    const json = await res.json();
    if (!json.ok) {
      showNotice(json.error || 'Call action failed', true);
      return json;
    }
    setData({
      config: json.config,
      agents: json.agents,
      activeCalls: json.activeCalls,
      recentCalls: json.recentCalls,
      stats: json.stats,
    });
    if (customMsg || json.message) showNotice(customMsg || json.message);
    return json;
  };

  const handleJoinSeat = async (e) => {
    e.preventDefault();
    const code = `PC-${Date.now().toString().slice(-4)}`;
    const json = await runAction({
      action: 'register_seat',
      seat_code: code,
      agent_name: joinName.trim() || 'Operator',
      pc_label: joinPcLabel.trim() || code,
    });
    if (json.ok) {
      sessionStorage.setItem('ajmera_cc_seat_code', code);
      setSeatCode(code);
      await ensureMic();
    }
  };

  const initiateWebRtcOffer = async (callObj) => {
    if (!callObj?.caller_session_id && !callObj?.assigned_seat_code) return;
    const targetPeer = isCustomerMode ? callObj.assigned_seat_code : callObj.caller_session_id;
    if (!targetPeer) return;
    try {
      const stream = await ensureMic();
      if (pcRef.current) pcRef.current.close();
      const pc = new RTCPeerConnection(RTC_CONFIG);
      pcRef.current = pc;
      connectedCallIdRef.current = callObj.id;
      if (stream) stream.getTracks().forEach((tr) => pc.addTrack(tr, stream));
      pc.ontrack = (ev) => {
        if (remoteAudioRef.current && ev.streams[0]) remoteAudioRef.current.srcObject = ev.streams[0];
      };
      pc.onicecandidate = (ev) => {
        if (ev.candidate) sendRtcSignal(callObj.id, targetPeer, 'ice', ev.candidate);
      };
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      await sendRtcSignal(callObj.id, targetPeer, 'offer', offer);
    } catch {
      // Audio optional
    }
  };

  const handleAnswerCall = async () => {
    if (!myCall) return;
    const res = await runAction({ action: 'answer_call', call_id: myCall.id });
    if (res.ok && myCall.caller_session_id) {
      await initiateWebRtcOffer(myCall);
    }
  };

  const cfg = data?.config || {};
  const stats = data?.stats || {};
  const onlineAgents = (data?.agents || []).filter((a) => a.status !== 'offline');
  const otherFreeAgents = onlineAgents.filter((a) => a.seat_code !== seatCode && a.status === 'online');

  // CUSTOMER CLICK-TO-CALL VIEW (/call-center?customer=1)
  if (isCustomerMode) {
    return (
      <div style={{ minHeight: '100vh', background: '#F4F6FA', display: 'grid', placeItems: 'center', padding: '20px' }}>
        <audio ref={remoteAudioRef} autoPlay playsInline />
        <div style={{ ...cardStyle, maxWidth: '430px', width: '100%', textAlign: 'center' }}>
          <div style={{ width: 58, height: 58, borderRadius: '18px', background: '#047857', color: '#fff', display: 'grid', placeItems: 'center', margin: '0 auto 12px' }}>
            <PhoneCall size={28} />
          </div>
          <h1 style={{ margin: 0, fontSize: '20px', fontWeight: 900, color: '#0B162C' }}>{cfg.company_label}</h1>
          <div style={{ fontSize: '14px', fontWeight: 800, color: '#047857', margin: '4px 0 14px' }}>
            Shared Business Number: {cfg.shared_number}
          </div>

          {!myCall ? (
            <div style={{ display: 'grid', gap: '10px', textAlign: 'left' }}>
              <input value={custName} onChange={(e) => setCustName(e.target.value)} placeholder="Your Name (e.g. Ramesh Traders)" style={inputStyle} />
              <input value={custPhone} onChange={(e) => setCustPhone(e.target.value)} placeholder="Your Phone Number" style={inputStyle} />
              <button
                type="button"
                onClick={async () => {
                  await ensureMic();
                  await runAction({
                    action: 'inbound_call',
                    remote_name: custName || 'Web Buyer',
                    remote_number: custPhone || custId,
                    caller_session_id: custId,
                    transport_mode: 'webrtc',
                  });
                }}
                style={{ ...btnStyle('#047857', '#fff'), justifyContent: 'center', padding: '12px', fontSize: '14px' }}
              >
                <Phone size={16} /> Call Now (Auto-Connects Free PC)
              </button>
              <div style={{ fontSize: '12px', color: '#64748B', textAlign: 'center' }}>
                {stats.onlineSeats > 0
                  ? `${stats.onlineSeats} Agent PC(s) Ready to Answer`
                  : `${stats.totalSeats} Desk(s) Connected (Will Queue if Busy)`}
              </div>
            </div>
          ) : (
            <div style={{ padding: '16px', borderRadius: '14px', background: '#F8FAFC', border: '1px solid #E2E8F0' }}>
              <div style={{ fontWeight: 800, fontSize: '15px', color: '#0B162C' }}>
                {myCall.status === 'queued' && 'All PCs busy — Holding in queue...'}
                {myCall.status === 'ringing' && `Ringing on ${myAgent?.agent_name || myCall.assigned_agent_name}...`}
                {myCall.status === 'in-progress' && `Connected with ${myCall.assigned_agent_name} (${formatDuration(myCall.answered_at, nowMs)})`}
              </div>
              <div style={{ marginTop: '14px', display: 'flex', justifyContent: 'center', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => {
                    if (localStreamRef.current) {
                      localStreamRef.current.getAudioTracks().forEach((t) => {
                        t.enabled = micMuted;
                      });
                    }
                    setMicMuted((m) => !m);
                  }}
                  style={outlineBtn}
                >
                  {micMuted ? <MicOff size={15} /> : <Mic size={15} />}
                  {micMuted ? 'Unmute' : 'Mute'}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await runAction({ action: 'end_call', call_id: myCall.id });
                    stopWebRtc();
                  }}
                  style={btnStyle('#BE123C', '#fff')}
                >
                  <PhoneOff size={15} /> End Call
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#F4F6FA', color: '#0F172A', fontFamily: 'var(--font-sans)' }}>
      <audio ref={remoteAudioRef} autoPlay playsInline />

      {toast && (
        <div
          style={{
            position: 'fixed',
            bottom: 22,
            right: 22,
            zIndex: 120,
            background: toast.isError ? '#BE123C' : '#047857',
            color: '#fff',
            padding: '11px 16px',
            borderRadius: '12px',
            boxShadow: '0 14px 30px rgba(0,0,0,0.22)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontWeight: 700,
            fontSize: '13px',
          }}
        >
          {toast.isError ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Top Bar */}
      <header style={{ position: 'sticky', top: 0, zIndex: 40, background: '#0B162C', color: '#fff', borderBottom: '1px solid #1E293B' }}>
        <div className="container" style={{ padding: '12px 20px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '11px' }}>
            <div style={{ width: 38, height: 38, borderRadius: '10px', background: 'linear-gradient(135deg, #059669, #0D9488)', display: 'grid', placeItems: 'center' }}>
              <PhoneCall size={20} color="#fff" />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <h1 style={{ margin: 0, fontSize: '16.5px', fontWeight: 800 }}>Ajmera Shared-Number Call Desk</h1>
                <span style={{ fontSize: '11px', fontWeight: 800, padding: '2px 9px', borderRadius: '99px', background: '#065F46', color: '#A7F3D0' }}>
                  <Globe size={11} style={{ display: 'inline', marginRight: 4, verticalAlign: '-1px' }} />
                  GLOBAL: {cfg.shared_number}
                </span>
              </div>
              <div style={{ fontSize: '11.5px', color: '#94A3B8' }}>
                Multi-PC Hunt Group ({stats.totalSeats || 0} / {cfg.max_concurrent_lines || 12} PCs Connected • {stats.activeLines || 0} Active Calls)
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              onClick={() => {
                const url = `${originUrl}/call-center?customer=1`;
                navigator.clipboard?.writeText(url);
                showNotice('Customer Web-Call Link copied! Share or open in another tab/phone to ring next free PC.');
              }}
              style={btnStyle('#1E293B', '#E2E8F0')}
            >
              <Copy size={13} /> Copy Caller Link
            </button>
            <button type="button" onClick={() => setShowSettings(true)} style={btnStyle('#D97706', '#fff')}>
              <Settings size={13} /> Global Number Setup
            </button>
            <Link href="/" style={{ ...btnStyle('rgba(255,255,255,0.1)', '#FDE68A'), textDecoration: 'none' }}>
              Main Site <ArrowUpRight size={13} />
            </Link>
          </div>
        </div>
      </header>

      <div className="container" style={{ padding: '20px 20px 56px', maxWidth: '1240px' }}>
        {/* 4 Global Switchboard KPIs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '12px', marginBottom: '18px' }}>
          <KpiCard title="Shared Global Number" value={cfg.shared_number} sub={`${cfg.provider_mode === 'webrtc_lan' ? 'Live Multi-PC Voice' : cfg.provider_mode.toUpperCase()}`} accent="#047857" />
          <KpiCard title="Simultaneous Calls" value={`${stats.activeLines || 0} / ${cfg.max_concurrent_lines || 12}`} sub="Talking on same global number right now" accent="#2563EB" />
          <KpiCard title="Available PCs (Ready)" value={stats.onlineSeats || 0} sub={`${stats.busySeats || 0} Busy • ${stats.totalSeats || 0} Total Online`} accent="#0B162C" />
          <KpiCard title="Queue / Overflow" value={stats.queuedLines || 0} sub={`Auto-hops busy PC every ${cfg.ring_timeout_sec}s`} accent="#D97706" />
        </div>

        {/* Main 2-Column Layout: Left = My PC Desk | Right = 12-PC Team Floor Wallboard */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '16px', alignItems: 'start' }}>
          {/* LEFT: MY PC OPERATOR CONSOLE */}
          <div style={{ display: 'grid', gap: '14px' }}>
            {!myAgent ? (
              <form onSubmit={handleJoinSeat} style={cardStyle}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                  <div style={{ width: 38, height: 38, borderRadius: '10px', background: '#EFF6FF', color: '#2563EB', display: 'grid', placeItems: 'center' }}>
                    <Monitor size={20} />
                  </div>
                  <div>
                    <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 800 }}>Connect This PC to Shared Number</h2>
                    <div style={{ fontSize: '12px', color: '#64748B' }}>
                      10–12 PCs par alag-alag tabs khol kar same number ({cfg.shared_number}) se baat kar sakte hain.
                    </div>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
                  <div>
                    <div style={lbl}>Your Name (Operator)</div>
                    <input value={joinName} onChange={(e) => setJoinName(e.target.value)} placeholder="e.g. Rahul" style={inputStyle} required />
                  </div>
                  <div>
                    <div style={lbl}>PC / Desk Label</div>
                    <input value={joinPcLabel} onChange={(e) => setJoinPcLabel(e.target.value)} placeholder="e.g. PC-1" style={inputStyle} required />
                  </div>
                </div>
                <button type="submit" style={{ ...btnStyle('#0B162C', '#fff'), width: '100%', justifyContent: 'center', padding: '11px', fontSize: '14px' }}>
                  Join Global Number Desk ({cfg.shared_number})
                </button>
              </form>
            ) : (
              <>
                {/* My Seat Header & Availability Controls */}
                <div style={cardStyle}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                    <div>
                      <div style={{ fontSize: '11px', fontWeight: 800, color: '#64748B' }}>MY PC DESK • {myAgent.pc_label}</div>
                      <div style={{ fontSize: '17px', fontWeight: 900, color: '#0B162C' }}>{myAgent.agent_name}</div>
                      <div style={{ fontSize: '11.5px', color: micReady ? '#047857' : '#D97706', fontWeight: 700 }}>
                        {micReady ? '🎙 Microphone Ready' : '🔊 Signaling Active'} • Handled: {myAgent.calls_handled} calls
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        type="button"
                        disabled={Boolean(myCall)}
                        onClick={() => runAction({ action: 'set_status', status: myAgent.status === 'online' ? 'break' : 'online' })}
                        style={btnStyle(myAgent.status === 'online' ? '#047857' : '#D97706', '#fff')}
                      >
                        {myAgent.status === 'online' ? '● Available' : myAgent.status === 'busy' ? '🔴 On Call' : myAgent.status === 'ringing' ? '🔔 Ringing' : '☕ Break (Paused)'}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await runAction({ action: 'set_status', status: 'offline' });
                          sessionStorage.removeItem('ajmera_cc_seat_code');
                          setSeatCode('');
                          stopWebRtc();
                        }}
                        style={outlineBtn}
                      >
                        Leave
                      </button>
                    </div>
                  </div>

                  {/* RINGING OVERLAY ON THIS PC */}
                  {myCall && myCall.status === 'ringing' && (
                    <div style={{ padding: '14px', borderRadius: '14px', background: '#FEF3C7', border: '2px solid #F59E0B', marginBottom: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#B45309', fontWeight: 900, fontSize: '13px' }}>
                        <PhoneIncoming size={17} /> INCOMING CALL ON {myCall.shared_number}
                      </div>
                      <div style={{ fontSize: '18px', fontWeight: 900, color: '#0F172A', margin: '4px 0 2px' }}>{myCall.remote_number}</div>
                      <div style={{ fontSize: '12.5px', color: '#78350F', marginBottom: '12px' }}>Caller: {myCall.remote_name || 'Buyer Inquiry'}</div>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button type="button" onClick={handleAnswerCall} style={{ ...btnStyle('#047857', '#fff'), flex: 1, justifyContent: 'center', padding: '10px' }}>
                          <PhoneCall size={15} /> Answer Call
                        </button>
                        <button
                          type="button"
                          onClick={() => runAction({ action: 'decline_call', call_id: myCall.id })}
                          style={{ ...btnStyle('#BE123C', '#fff'), flex: 1, justifyContent: 'center', padding: '10px' }}
                        >
                          <PhoneForwarded size={15} /> Busy → Send Next PC
                        </button>
                      </div>
                    </div>
                  )}

                  {/* ACTIVE IN-PROGRESS CALL PANEL */}
                  {myCall && myCall.status === 'in-progress' && (
                    <div style={{ padding: '14px', borderRadius: '14px', background: '#ECFDF5', border: '2px solid #10B981', marginBottom: '12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                        <span style={{ fontSize: '11.5px', fontWeight: 900, color: '#047857' }}>
                          <Radio size={13} style={{ display: 'inline', marginRight: 4, verticalAlign: '-2px' }} />
                          LIVE CALL ({myCall.direction.toUpperCase()}) • {cfg.shared_number}
                        </span>
                        <span style={{ fontSize: '13px', fontWeight: 900, color: '#065F46' }}>
                          <Clock size={12} style={{ display: 'inline', marginRight: 3, verticalAlign: '-1px' }} />
                          {formatDuration(myCall.answered_at, nowMs)}
                        </span>
                      </div>
                      <div style={{ fontSize: '18px', fontWeight: 900, color: '#0F172A' }}>{myCall.remote_number}</div>
                      <div style={{ fontSize: '12px', color: '#475569', marginBottom: '8px' }}>{myCall.provider_message || myCall.remote_name}</div>

                      <textarea
                        rows={2}
                        value={callNotes}
                        onChange={(e) => setCallNotes(e.target.value)}
                        placeholder="Customer requirement / Saree-Lehenga notes..."
                        style={{ ...inputStyle, marginBottom: '8px' }}
                      />

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                        <button
                          type="button"
                          onClick={() => {
                            if (localStreamRef.current) {
                              localStreamRef.current.getAudioTracks().forEach((tr) => {
                                tr.enabled = micMuted;
                              });
                            }
                            setMicMuted((m) => !m);
                          }}
                          style={outlineBtn}
                        >
                          {micMuted ? <MicOff size={14} /> : <Mic size={14} />}
                          {micMuted ? 'Unmute' : 'Mute Mic'}
                        </button>
                        <button type="button" onClick={() => runAction({ action: 'save_notes', call_id: myCall.id, notes: callNotes })} style={outlineBtn}>
                          Save Notes
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await runAction({ action: 'end_call', call_id: myCall.id, notes: callNotes });
                            stopWebRtc();
                          }}
                          style={{ ...btnStyle('#BE123C', '#fff'), marginLeft: 'auto' }}
                        >
                          <PhoneOff size={14} /> Hang Up
                        </button>
                      </div>

                      {otherFreeAgents.length > 0 && (
                        <div style={{ display: 'flex', gap: '6px', paddingTop: '8px', borderTop: '1px solid #A7F3D0' }}>
                          <select value={transferTarget} onChange={(e) => setTransferTarget(e.target.value)} style={{ ...inputStyle, flex: 1 }}>
                            <option value="">Transfer call to another free PC...</option>
                            {otherFreeAgents.map((a) => (
                              <option key={a.seat_code} value={a.seat_code}>
                                {a.agent_name} ({a.pc_label})
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            disabled={!transferTarget}
                            onClick={async () => {
                              await runAction({ action: 'transfer_call', call_id: myCall.id, target_seat_code: transferTarget });
                              setTransferTarget('');
                              stopWebRtc();
                            }}
                            style={btnStyle('#0B162C', '#fff')}
                          >
                            Transfer
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* OUTBOUND DIALER + INBOUND OVERFLOW TEST */}
                  {!myCall && (
                    <div style={{ display: 'grid', gap: '10px', paddingTop: '6px' }}>
                      {cfg.provider_mode === 'webrtc_lan' && (
                        <div style={{ padding: '10px 12px', borderRadius: '11px', background: '#FFFBEB', border: '1px solid #FDE68A', fontSize: '12px', color: '#92400E', lineHeight: 1.5 }}>
                          <strong>Note (SIM Calling vs Free Web Voice):</strong> Browser khud Airtel/Jio SIM mobile par ring nahi bhej sakta jab tak aap <strong>Global Number Setup</strong> mein <strong>Exotel / Twilio API</strong> connect na karein.
                          Bina paid API ke abhi 10–12 PCs par real voice test karne ke liye upar se <strong>Copy Caller Link</strong> share karein (ya Phone Link / WhatsApp Web se dial karein).
                        </div>
                      )}
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                        <input value={dialNumber} onChange={(e) => setDialNumber(e.target.value)} placeholder="Customer +91..." style={inputStyle} />
                        <input value={dialName} onChange={(e) => setDialName(e.target.value)} placeholder="Party / Shop Name" style={inputStyle} />
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {cfg.provider_mode !== 'webrtc_lan' ? (
                          <button
                            type="button"
                            onClick={async () => {
                              await ensureMic();
                              const r = await runAction({ action: 'outbound_call', to_number: dialNumber, customer_name: dialName });
                              if (r.ok) {
                                setDialNumber('');
                                setDialName('');
                              }
                            }}
                            style={{ ...btnStyle('#0B162C', '#fff'), flex: 1, justifyContent: 'center', padding: '10px' }}
                          >
                            <Phone size={14} /> Real Call via {cfg.shared_number}
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                const clean = dialNumber.replace(/[^+\d]/g, '');
                                if (!clean) {
                                  showNotice('Enter customer phone number first.', true);
                                  return;
                                }
                                window.location.href = `tel:${clean}`;
                              }}
                              style={{ ...btnStyle('#047857', '#fff'), flex: 1, justifyContent: 'center', padding: '10px' }}
                            >
                              <Phone size={14} /> Dial via Phone App (tel:)
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await runAction({
                                  action: 'outbound_call',
                                  to_number: dialNumber || '+91 98765 00001',
                                  customer_name: dialName || 'Busy Test Call',
                                  allow_demo_line: true,
                                });
                              }}
                              style={outlineBtn}
                              title="Makes this PC busy so you can test incoming call overflow to next PC"
                            >
                              Simulate Busy Line
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => runAction({ action: 'inbound_call', remote_name: 'New Surat Wholesale Buyer' })}
                          style={outlineBtn}
                          title="Tests incoming call routing: skips busy PCs & rings next available PC"
                        >
                          <PhoneIncoming size={14} /> Test Incoming Call
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Quick Inbound Test Strip even if operator hasn't joined yet */}
            {!myAgent && (
              <div style={{ ...cardStyle, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <div style={{ fontSize: '12.5px', color: '#475569' }}>
                  Test multi-PC overflow routing right now (open this URL in 2 browser tabs or 2 PCs!):
                </div>
                <button type="button" onClick={() => runAction({ action: 'inbound_call', remote_name: 'Walk-in Buyer Call' })} style={outlineBtn}>
                  <PhoneIncoming size={14} /> Send Test Incoming Call
                </button>
              </div>
            )}
          </div>

          {/* RIGHT: 12-PC TEAM FLOOR WALLBOARD + CALL HISTORY */}
          <div style={{ display: 'grid', gap: '14px' }}>
            <div style={cardStyle}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '7px' }}>
                    <Users size={17} color="#047857" /> Live Connected PCs ({onlineAgents.length} / {cfg.max_concurrent_lines})
                  </h2>
                  <div style={{ fontSize: '12px', color: '#64748B' }}>
                    Agar PC #1 Busy hai toh naya call automatically Baju wale free PC (#2, #3...) par bajta hai.
                  </div>
                </div>
              </div>

              {onlineAgents.length === 0 ? (
                <div style={{ padding: '24px', textAlign: 'center', color: '#64748B', fontSize: '13px', background: '#F8FAFC', borderRadius: '12px' }}>
                  No PCs connected yet — join on left side from 1 or multiple browser tabs / PCs!
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '10px' }}>
                  {onlineAgents.map((ag) => {
                    const callOnSeat = (data?.activeCalls || []).find((c) => c.id === ag.current_call_id);
                    const badgeCfg = {
                      online: { bg: '#ECFDF5', fg: '#047857', label: 'AVAILABLE' },
                      ringing: { bg: '#FEF3C7', fg: '#B45309', label: 'RINGING...' },
                      busy: { bg: '#FFF1F2', fg: '#BE123C', label: 'BUSY (ON CALL)' },
                      break: { bg: '#F1F5F9', fg: '#475569', label: 'PAUSED' },
                    }[ag.status] || { bg: '#F1F5F9', fg: '#475569', label: ag.status.toUpperCase() };

                    return (
                      <div
                        key={ag.seat_code}
                        style={{
                          padding: '11px 12px',
                          borderRadius: '12px',
                          border: ag.seat_code === seatCode ? '2px solid #0B162C' : '1px solid #E2E8F0',
                          background: ag.status === 'busy' ? '#FFFBFB' : '#FFFFFF',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                          <span style={{ fontSize: '11px', fontWeight: 800, color: '#64748B' }}>
                            {ag.pc_label} {ag.seat_code === seatCode ? '(YOU)' : ''}
                          </span>
                          <span style={{ fontSize: '10px', fontWeight: 900, padding: '2px 7px', borderRadius: '99px', background: badgeCfg.bg, color: badgeCfg.fg }}>
                            {badgeCfg.label}
                          </span>
                        </div>
                        <div style={{ fontWeight: 800, fontSize: '13.5px', color: '#0F172A' }}>{ag.agent_name}</div>
                        <div style={{ fontSize: '11.5px', color: '#475569', marginTop: '2px' }}>
                          {callOnSeat
                            ? `${callOnSeat.remote_number} (${formatDuration(callOnSeat.answered_at || callOnSeat.ring_started_at, nowMs)})`
                            : `Calls handled: ${ag.calls_handled}`}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Active & Recent Calls Switchboard Table */}
            <div style={cardStyle}>
              <h2 style={{ margin: '0 0 10px', fontSize: '15.5px', fontWeight: 800 }}>Shared Number Call Log ({cfg.shared_number})</h2>
              {(data?.recentCalls || []).length === 0 ? (
                <div style={{ padding: '20px', textAlign: 'center', color: '#64748B', fontSize: '12.5px' }}>No calls logged yet.</div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                    <thead>
                      <tr style={{ textAlign: 'left', color: '#64748B', borderBottom: '1px solid #E2E8F0' }}>
                        <th style={{ padding: '7px 6px' }}>Dir</th>
                        <th style={{ padding: '7px 6px' }}>Customer / Party</th>
                        <th style={{ padding: '7px 6px' }}>PC Desk</th>
                        <th style={{ padding: '7px 6px' }}>Status</th>
                        <th style={{ padding: '7px 6px' }}>Notes</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(data?.recentCalls || []).slice(0, 12).map((c) => (
                        <tr key={c.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                          <td style={{ padding: '7px 6px', fontWeight: 800, textTransform: 'uppercase', color: c.direction === 'inbound' ? '#047857' : '#2563EB' }}>
                            {c.direction}
                          </td>
                          <td style={{ padding: '7px 6px', fontWeight: 700 }}>{c.remote_number}</td>
                          <td style={{ padding: '7px 6px' }}>{c.assigned_agent_name || 'Queue'}</td>
                          <td style={{ padding: '7px 6px', fontWeight: 700 }}>{c.status}</td>
                          <td style={{ padding: '7px 6px', color: '#64748B' }}>{c.notes || c.provider_message || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Global Number & Telephony Settings Modal */}
      {showSettings && (
        <div className="modal-backdrop" onClick={() => setShowSettings(false)}>
          <div style={{ ...cardStyle, width: 'min(540px, 94vw)', maxHeight: '88vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 900 }}>Global Shared Business Number Setup</h3>
              <button type="button" onClick={() => setShowSettings(false)} style={outlineBtn}><X size={15} /></button>
            </div>
            <div style={{ display: 'grid', gap: '10px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <div>
                  <div style={lbl}>Shared Global Phone Number</div>
                  <input value={cfgDraft.shared_number} onChange={(e) => setCfgDraft((p) => ({ ...p, shared_number: e.target.value }))} style={inputStyle} />
                </div>
                <div>
                  <div style={lbl}>Company Display Label</div>
                  <input value={cfgDraft.company_label} onChange={(e) => setCfgDraft((p) => ({ ...p, company_label: e.target.value }))} style={inputStyle} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <div>
                  <div style={lbl}>Ring Timeout Before Next PC (Sec)</div>
                  <input type="number" value={cfgDraft.ring_timeout_sec} onChange={(e) => setCfgDraft((p) => ({ ...p, ring_timeout_sec: Number(e.target.value) }))} style={inputStyle} />
                </div>
                <div>
                  <div style={lbl}>Max Concurrent PC Lines</div>
                  <input type="number" value={cfgDraft.max_concurrent_lines} onChange={(e) => setCfgDraft((p) => ({ ...p, max_concurrent_lines: Number(e.target.value) }))} style={inputStyle} />
                </div>
              </div>

              <div>
                <div style={lbl}>Voice Provider Mode</div>
                <select value={cfgDraft.provider_mode} onChange={(e) => setCfgDraft((p) => ({ ...p, provider_mode: e.target.value }))} style={inputStyle}>
                  <option value="webrtc_lan">Live WebRTC Multi-PC Voice (Instant Browser Voice, Free)</option>
                  <option value="twilio_sip">Twilio Cloud Voice (Real Mobile/SIM PSTN Bridge)</option>
                  <option value="exotel_cloud">Exotel India Cloud Telephony (Real Mobile/SIM ExoPhone)</option>
                </select>
              </div>

              {cfgDraft.provider_mode === 'twilio_sip' && (
                <div style={{ padding: '10px', borderRadius: '10px', background: '#F8FAFC', border: '1px solid #E2E8F0', display: 'grid', gap: '8px' }}>
                  <div style={{ fontSize: '11.5px', color: '#475569' }}>
                    <strong>Twilio Inbound Webhook URL:</strong> <code>{originUrl}/api/call-center/webhook/twilio</code>
                  </div>
                  <input value={cfgDraft.twilio_sid} onChange={(e) => setCfgDraft((p) => ({ ...p, twilio_sid: e.target.value }))} placeholder="Twilio Account SID (AC...)" style={inputStyle} />
                  <input type="password" value={cfgDraft.twilio_token} onChange={(e) => setCfgDraft((p) => ({ ...p, twilio_token: e.target.value }))} placeholder="Twilio Auth Token" style={inputStyle} />
                </div>
              )}

              {cfgDraft.provider_mode === 'exotel_cloud' && (
                <div style={{ padding: '10px', borderRadius: '10px', background: '#F8FAFC', border: '1px solid #E2E8F0', display: 'grid', gap: '8px' }}>
                  <input value={cfgDraft.exotel_sid} onChange={(e) => setCfgDraft((p) => ({ ...p, exotel_sid: e.target.value }))} placeholder="Exotel Account SID" style={inputStyle} />
                  <input value={cfgDraft.exotel_key} onChange={(e) => setCfgDraft((p) => ({ ...p, exotel_key: e.target.value }))} placeholder="Exotel API Key" style={inputStyle} />
                  <input type="password" value={cfgDraft.exotel_token} onChange={(e) => setCfgDraft((p) => ({ ...p, exotel_token: e.target.value }))} placeholder="Exotel API Token" style={inputStyle} />
                </div>
              )}

              <button
                type="button"
                onClick={async () => {
                  await runAction({ action: 'save_global_config', ...cfgDraft });
                  setShowSettings(false);
                }}
                style={{ ...btnStyle('#0B162C', '#fff'), justifyContent: 'center', padding: '11px' }}
              >
                Save Global Settings for All PCs
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function KpiCard({ title, value, sub, accent }) {
  return (
    <div style={{ ...cardStyle, padding: '13px 15px', borderLeft: `4px solid ${accent}` }}>
      <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>{title}</div>
      <div style={{ fontSize: '21px', fontWeight: 900, color: '#0F172A', margin: '2px 0' }}>{value}</div>
      <div style={{ fontSize: '11.5px', color: '#64748B' }}>{sub}</div>
    </div>
  );
}

const cardStyle = {
  background: '#FFFFFF',
  border: '1px solid #E2E8F0',
  borderRadius: '16px',
  padding: '16px',
  boxShadow: '0 2px 10px rgba(15, 23, 42, 0.04)',
};
const lbl = { fontSize: '11.5px', fontWeight: 700, color: '#475569', marginBottom: '4px' };
const inputStyle = {
  width: '100%',
  padding: '8px 10px',
  borderRadius: '10px',
  border: '1px solid #CBD5E1',
  background: '#FFFFFF',
  color: '#0F172A',
  fontSize: '13px',
  boxSizing: 'border-box',
};
const btnStyle = (bg, color) => ({
  background: bg,
  color,
  border: 'none',
  borderRadius: '9px',
  padding: '8px 12px',
  fontSize: '12px',
  fontWeight: 700,
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '5px',
});
const outlineBtn = {
  background: '#FFFFFF',
  color: '#334155',
  border: '1px solid #CBD5E1',
  borderRadius: '9px',
  padding: '7px 11px',
  fontSize: '12px',
  fontWeight: 700,
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '5px',
};
