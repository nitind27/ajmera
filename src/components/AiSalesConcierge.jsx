'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Bot,
  X,
  Send,
  ShoppingBag,
  Sparkles,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  RotateCcw,
  ArrowRight,
  PhoneCall,
} from 'lucide-react';
import { useUi } from './UiContext';
import { formatMoney } from '@/lib/siteData';

const INITIAL_SUGGESTIONS = [
  'Sarees under ₹500',
  'Franchise Investment & ROI',
  'Export to USA / UK / UAE',
  'Show Instagram Reels',
  'Promo Codes',
  'Track Order',
];

function renderFormattedText(text) {
  return String(text || '')
    .split('\n')
    .map((line, i) => {
      const parts = line.split(/(\*\*[^*]+\*\*)/g);
      return (
        <div key={i} style={{ marginBottom: i === 0 ? 0 : '4px' }}>
          {parts.map((part, j) =>
            part.startsWith('**') && part.endsWith('**') ? (
              <strong key={j}>{part.slice(2, -2)}</strong>
            ) : (
              <span key={j}>{part}</span>
            )
          )}
        </div>
      );
    });
}

export default function AiSalesConcierge() {
  const { addToQuoteCart, currency } = useUi();
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [chatLang, setChatLang] = useState('auto');
  const [voiceSpeak, setVoiceSpeak] = useState(false);
  const [listening, setListening] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const [leadOpenFor, setLeadOpenFor] = useState(null);
  const [leadPhone, setLeadPhone] = useState('');
  const [leadName, setLeadName] = useState('');

  const scrollEndRef = useRef(null);
  const recognitionRef = useRef(null);

  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: 'Namaste! I am **Ajmera AI Trade Assistant**. Talk or type in **English, Hindi, Hinglish or Gujarati**—check factory rates, track LR orders, calculate exports, explore franchises, or request an instant callback!',
      items: [],
      links: [],
      suggestions: INITIAL_SUGGESTIONS,
    },
  ]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, open]);

  const speakReply = (text) => {
    if (!voiceSpeak || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const clean = String(text || '').replace(/\*\*/g, '').replace(/[•🙏🔥😮]/g, '');
      const utter = new SpeechSynthesisUtterance(clean.slice(0, 320));
      utter.lang = chatLang === 'hi' ? 'hi-IN' : chatLang === 'gu' ? 'gu-IN' : 'en-IN';
      utter.rate = 1.02;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore speech synthesis errors on unsupported browsers
    }
  };

  const askAssistant = async (messageText) => {
    const clean = String(messageText || '').trim();
    if (!clean || loading) return;

    setMessages((prev) => [...prev, { role: 'user', text: clean }]);
    setLoading(true);
    setLeadOpenFor(null);

    try {
      const res = await fetch('/api/ai-concierge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: clean, language: chatLang, currency }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Assistant unavailable');

      const botMsg = {
        role: 'bot',
        text: d.reply,
        items: d.items || [],
        links: d.links || [],
        suggestions: d.suggestions || [],
        leadPrompt: d.leadPrompt || null,
      };
      setMessages((prev) => [...prev, botMsg]);
      speakReply(d.reply);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'bot',
          text: 'Network hiccup reaching our live catalog. Please retry or tap WhatsApp Support below.',
          items: [],
          links: [{ label: 'Direct Enquiry Form', href: '/contact-us' }],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const q = input.trim();
    if (!q) return;
    setInput('');
    askAssistant(q);
  };

  const toggleVoiceMic = () => {
    if (typeof window === 'undefined') return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'bot',
          text: 'Live Voice Mic is supported in Chrome / Edge browsers. You can type in English, Hindi or Gujarati right below!',
          items: [],
        },
      ]);
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const rec = new SR();
    rec.lang = chatLang === 'hi' ? 'hi-IN' : chatLang === 'gu' ? 'gu-IN' : 'en-IN';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (evt) => {
      const transcript = evt.results?.[0]?.[0]?.transcript || '';
      setListening(false);
      if (transcript.trim()) askAssistant(transcript.trim());
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  const handleSaveInlineLead = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/ai-concierge', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'save_chat_lead',
        full_name: leadName || 'AI Chat Buyer',
        phone: leadPhone,
        topic: leadOpenFor || 'Wholesale Inquiry',
      }),
    });
    const d = await res.json();
    if (!res.ok) return;
    setLeadOpenFor(null);
    setLeadPhone('');
    setLeadName('');
    setMessages((prev) => [...prev, { role: 'bot', text: d.reply, items: [] }]);
    speakReply(d.reply);
  };

  const resetChat = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
    setLeadOpenFor(null);
    setMessages([
      {
        role: 'bot',
        text: 'Conversation reset! Ask me anything live—rates, order LR status, exports, franchise ROI, or press the Mic button to speak.',
        items: [],
        links: [],
        suggestions: INITIAL_SUGGESTIONS,
      },
    ]);
  };

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open Ajmera AI Trade Assistant"
          style={{
            position: 'fixed',
            right: '78px',
            bottom: '20px',
            zIndex: 85,
            background: 'linear-gradient(135deg, #0b162a, #13294b)',
            color: '#fff',
            border: '1.5px solid #c8943c',
            borderRadius: '999px',
            padding: '10px 18px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            fontWeight: 700,
            fontSize: '13px',
            cursor: 'pointer',
            boxShadow: '0 10px 28px rgba(11, 22, 42, 0.35)',
          }}
        >
          <Sparkles size={16} color="#f6e7c8" />
          <span>24/7 AI Trade Concierge</span>
        </button>
      )}

      {open && (
        <div
          role="dialog"
          aria-label="Ajmera AI Trade Concierge"
          style={{
            position: 'fixed',
            right: '20px',
            bottom: '20px',
            width: expanded ? 'min(520px, 94vw)' : 'min(410px, 93vw)',
            height: expanded ? 'min(650px, 88dvh)' : 'min(560px, 84dvh)',
            background: '#fff',
            borderRadius: '18px',
            boxShadow: '0 26px 64px rgba(2, 6, 23, 0.38)',
            border: '1px solid var(--border)',
            zIndex: 250,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            animation: 'modalSpringIn 0.24s cubic-bezier(0.22, 1, 0.36, 1) both',
          }}
        >
          {/* Advanced Header Bar with Live Status, Lang, TTS & Expand */}
          <div
            style={{
              background: 'linear-gradient(135deg, #091326, #13294b)',
              color: '#fff',
              padding: '12px 14px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '34px', height: '34px', borderRadius: '10px', background: 'rgba(212,162,76,0.2)', border: '1px solid rgba(212,162,76,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Bot size={19} color="#fde68a" />
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: '13.5px', lineHeight: 1.15 }}>Ajmera AI Trade Assistant</div>
                <div style={{ fontSize: '10.5px', color: '#86efac', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#22c55e', display: 'inline-block' }} />
                  Live MySQL + Voice AI
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <select
                value={chatLang}
                onChange={(e) => setChatLang(e.target.value)}
                aria-label="Assistant Language"
                style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', border: '1px solid rgba(255,255,255,0.22)', borderRadius: '7px', padding: '4px 6px', fontSize: '11px', fontWeight: 700 }}
              >
                <option value="auto" style={{ color: '#0f172a' }}>Auto Lang</option>
                <option value="en" style={{ color: '#0f172a' }}>English</option>
                <option value="hi" style={{ color: '#0f172a' }}>Hindi</option>
                <option value="gu" style={{ color: '#0f172a' }}>Gujarati</option>
              </select>

              <button
                type="button"
                onClick={() => {
                  const next = !voiceSpeak;
                  setVoiceSpeak(next);
                  if (!next && typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
                }}
                title={voiceSpeak ? 'Mute Spoken Replies' : 'Speak AI Replies Aloud'}
                style={{ background: voiceSpeak ? '#16a34a' : 'rgba(255,255,255,0.14)', border: 'none', color: '#fff', width: '28px', height: '28px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
              >
                {voiceSpeak ? <Volume2 size={14} /> : <VolumeX size={14} />}
              </button>

              <button
                type="button"
                onClick={() => setExpanded((p) => !p)}
                title={expanded ? 'Compact Size' : 'Expand Assistant'}
                style={{ background: 'rgba(255,255,255,0.14)', border: 'none', color: '#fff', width: '28px', height: '28px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
              >
                {expanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
              </button>

              <button
                type="button"
                onClick={resetChat}
                title="Reset Conversation"
                style={{ background: 'rgba(255,255,255,0.14)', border: 'none', color: '#fff', width: '28px', height: '28px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
              >
                <RotateCcw size={13} />
              </button>

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close AI Assistant"
                style={{ background: 'rgba(255,255,255,0.14)', border: 'none', color: '#fff', width: '28px', height: '28px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
              >
                <X size={15} />
              </button>
            </div>
          </div>

          {/* Conversation Stream */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px', background: '#f8fafc' }}>
            {messages.map((m, idx) => (
              <div
                key={idx}
                style={{
                  alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '92%',
                  background: m.role === 'user' ? 'linear-gradient(135deg, #13294b, #1e3a8a)' : '#fff',
                  color: m.role === 'user' ? '#fff' : '#0f172a',
                  border: m.role === 'user' ? 'none' : '1px solid #e2e8f0',
                  borderRadius: m.role === 'user' ? '14px 14px 3px 14px' : '14px 14px 14px 3px',
                  padding: '10px 13px',
                  fontSize: '12.8px',
                  lineHeight: 1.48,
                  boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
                }}
              >
                <div>{renderFormattedText(m.text)}</div>

                {/* Linked Catalog Items */}
                {m.items && m.items.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '7px', marginTop: '10px' }}>
                    {m.items.map((item) => (
                      <div
                        key={item.id}
                        style={{
                          display: 'flex',
                          gap: '9px',
                          alignItems: 'center',
                          border: '1px solid #e2e8f0',
                          borderRadius: '10px',
                          padding: '7px',
                          background: '#f8fafc',
                        }}
                      >
                        <img
                          src={item.image_url}
                          alt={item.title}
                          style={{ width: '48px', height: '56px', objectFit: 'cover', borderRadius: '6px' }}
                        />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 700, fontSize: '12px', color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {item.title}
                          </div>
                          <div style={{ fontSize: '11.5px', color: '#b91c24', fontWeight: 800 }}>
                            {formatMoney(item.unit_price_inr, currency)} / Pc • {item.moq || `${item.moq_pieces} pcs`}
                          </div>
                          <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                            <button
                              type="button"
                              onClick={() => addToQuoteCart(item, 1)}
                              style={{
                                fontSize: '11px',
                                fontWeight: 700,
                                border: 'none',
                                background: '#b91c24',
                                color: '#fff',
                                padding: '4px 9px',
                                borderRadius: '999px',
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                              }}
                            >
                              <ShoppingBag size={11} /> Add Set
                            </button>
                            <Link
                              href={`/products/${item.slug}`}
                              onClick={() => setOpen(false)}
                              style={{ fontSize: '11px', fontWeight: 700, color: '#13294b', padding: '4px 6px' }}
                            >
                              View →
                            </Link>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Navigation / Lead Action Buttons */}
                {(m.links?.length > 0 || m.leadPrompt) && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px' }}>
                    {m.links?.map((lk) =>
                      lk.href.startsWith('http') ? (
                        <a
                          key={lk.label}
                          href={lk.href}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-outline btn-sm"
                          style={{ fontSize: '11px', padding: '5px 10px' }}
                        >
                          {lk.label} <ArrowRight size={11} />
                        </a>
                      ) : (
                        <Link
                          key={lk.label}
                          href={lk.href}
                          onClick={() => setOpen(false)}
                          className="btn btn-outline btn-sm"
                          style={{ fontSize: '11px', padding: '5px 10px' }}
                        >
                          {lk.label} <ArrowRight size={11} />
                        </Link>
                      )
                    )}
                    {m.leadPrompt && (
                      <button
                        type="button"
                        onClick={() => setLeadOpenFor(m.leadPrompt)}
                        className="btn btn-gold btn-sm"
                        style={{ fontSize: '11px', padding: '5px 10px' }}
                      >
                        <PhoneCall size={11} /> {m.leadPrompt}
                      </button>
                    )}
                  </div>
                )}

                {/* Quick Follow-Up Suggestion Chips */}
                {idx === messages.length - 1 && m.suggestions && m.suggestions.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginTop: '10px', paddingTop: '8px', borderTop: '1px solid #f1f5f9' }}>
                    {m.suggestions.map((sg) => (
                      <button
                        key={sg}
                        type="button"
                        onClick={() => askAssistant(sg)}
                        style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          padding: '4px 9px',
                          borderRadius: '999px',
                          border: '1px solid #cbd5e1',
                          background: '#f8fafc',
                          color: '#13294b',
                          cursor: 'pointer',
                        }}
                      >
                        {sg}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {leadOpenFor && (
              <form
                onSubmit={handleSaveInlineLead}
                style={{
                  background: '#fff',
                  border: '1.5px solid #d4a24c',
                  borderRadius: '12px',
                  padding: '10px 12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '7px',
                }}
              >
                <div style={{ fontSize: '12px', fontWeight: 800, color: '#0f172a' }}>{leadOpenFor}</div>
                <input
                  required
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  placeholder="Your Name / Shop Name *"
                  style={{ padding: '7px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                />
                <input
                  required
                  value={leadPhone}
                  onChange={(e) => setLeadPhone(e.target.value)}
                  placeholder="WhatsApp / Mobile Number *"
                  style={{ padding: '7px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                />
                <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                  <button type="button" className="btn btn-outline btn-sm" style={{ padding: '4px 10px', fontSize: '11px' }} onClick={() => setLeadOpenFor(null)}>Cancel</button>
                  <button type="submit" className="btn btn-primary btn-sm" style={{ padding: '4px 12px', fontSize: '11px' }}>Send Priority Callback</button>
                </div>
              </form>
            )}

            {listening && (
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#b91c24', textAlign: 'center', padding: '6px' }}>
                Listening live... Speak your question in English, Hindi or Gujarati
              </div>
            )}

            {loading && (
              <div style={{ fontSize: '12px', color: '#64748b', fontStyle: 'italic', paddingLeft: '4px' }}>
                Checking live MySQL catalog &amp; trade desk...
              </div>
            )}
            <div ref={scrollEndRef} />
          </div>

          {/* Input Bar with Live Voice Mic */}
          <form
            onSubmit={handleSubmit}
            style={{
              padding: '10px',
              borderTop: '1px solid #e2e8f0',
              display: 'flex',
              gap: '7px',
              alignItems: 'center',
              background: '#fff',
            }}
          >
            <button
              type="button"
              onClick={toggleVoiceMic}
              title={listening ? 'Stop Listening' : 'Speak Live (Voice Input)'}
              aria-label="Toggle Voice Input"
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                background: listening ? '#b91c24' : '#f8fafc',
                color: listening ? '#fff' : '#13294b',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              {listening ? <MicOff size={16} /> : <Mic size={16} />}
            </button>

            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask in English / Hindi (e.g. Track order, Export USD, Saree < ₹500)..."
              style={{
                flex: 1,
                border: '1px solid #cbd5e1',
                borderRadius: '10px',
                padding: '9px 11px',
                fontSize: '12.5px',
              }}
            />

            <button type="submit" className="btn btn-primary btn-sm" style={{ padding: '9px 12px', borderRadius: '10px' }} aria-label="Send message">
              <Send size={14} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
