'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { PRODUCTION_SITE_URL } from '@/lib/siteUrl';
import {
  Activity,
  AlertCircle,
  ArrowUpRight,
  Calendar,
  Check,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Clock,
  Edit3,
  Eye,
  EyeOff,
  Film,
  Globe,
  KeyRound,
  Layers,
  Link2,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Square,
  Trash2,
  Upload,
  Video,
  X,
  Zap,
} from 'lucide-react';

const PLATFORMS = [
  { key: 'instagram', name: 'Instagram', sub: 'Reels', short: 'IG', color: '#E1306C', soft: '#FDF2F8', idLabel: 'IG Business ID' },
  { key: 'facebook', name: 'Facebook', sub: 'Page / Reels', short: 'FB', color: '#1877F2', soft: '#EFF6FF', idLabel: 'Facebook Page ID' },
  { key: 'youtube', name: 'YouTube', sub: 'Shorts', short: 'YT', color: '#DC2626', soft: '#FEF2F2', idLabel: 'Channel ID' },
  { key: 'tiktok', name: 'TikTok', sub: 'Business', short: 'TT', color: '#0F766E', soft: '#F0FDFA', idLabel: 'TikTok Open ID' },
];

const PLATFORM_MAP = Object.fromEntries(PLATFORMS.map((p) => [p.key, p]));

const GAPS = [
  { label: 'Every 15 Mins', minutes: 15 },
  { label: 'Every 30 Mins', minutes: 30 },
  { label: 'Every 1 Hour', minutes: 60 },
  { label: 'Every 2 Hours', minutes: 120 },
  { label: 'Every 4 Hours', minutes: 240 },
  { label: 'Every 12 Hours (2/Day)', minutes: 720 },
  { label: 'Every 24 Hours (Daily)', minutes: 1440 },
];

const CATEGORIES = [
  'Wholesale Reels',
  'Jewellery Collection',
  'Wedding Sarees',
  'Festive Kurtis',
  'Bridal Lehengas',
  'Little Wings Kids',
  'Factory Tour',
];

function generateClientAiMeta(rawName, category = 'Wholesale Reels', durationSec = 0) {
  const cleaned = String(rawName || 'Ajmera Showcase')
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const title = cleaned.length > 2 ? cleaned.charAt(0).toUpperCase() + cleaned.slice(1) : 'Ajmera New Collection';
  const h = `${title} ${category}`.toLowerCase();
  const durTag = durationSec > 0 && durationSec <= 60 ? '#Shorts #ReelsIndia' : '#TrendingVideo #FullShowcase';

  if (/(jewel|necklace|bangle|ring|gold|kundan|diamond|earring|jhumka)/.test(h)) {
    return {
      title,
      caption: `${title} ✨ | Latest Trending Bridal & Festive Jewellery Collection! DM or WhatsApp +91 98250 11223 for wholesale catalogue & instant dispatch.`,
      hashtags: `#JewelleryCollection #BridalJewellery #ImitationJewellery #KundanJewellery #SuratJewellery ${durTag}`,
    };
  }
  if (/(lehenga|bridal|dulhan|zardozi|wedding wear)/.test(h)) {
    return {
      title,
      caption: `${title} 👑 | Royal Bridal & Wedding Lehenga Couture direct from Surat Factory! Up to 12% Bulk Slab Off • Live Video Selection worldwide.`,
      hashtags: `#BridalLehenga #DulhanLehenga #WeddingCouture #SuratLehengaFactory #AjmeraFashion ${durTag}`,
    };
  }
  if (/(saree|silk|banarasi|patola|organza|kanjivaram|paithani)/.test(h)) {
    return {
      title,
      caption: `${title} 🪷 | Pure Surat Factory Silk & Wedding Saree Rates! 6% & 12% Bulk Slab Discounts on sets + Worldwide Dispatch.`,
      hashtags: `#SuratSareeWholesale #WeddingSaree #BanarasiSilk #SareeBusiness #AjmeraFashion ${durTag}`,
    };
  }
  if (/(kurti|suit|cord|plazo|dress|gown|ethnic|boutique)/.test(h)) {
    return {
      title,
      caption: `${title} ✨ | Boutique-Ready Festive Kurtis & Ethnic Sets direct from Ajmera Surat! High-margin wholesale lots ready.`,
      hashtags: `#KurtiWholesale #SuratKurtiFactory #BoutiqueCollection #EthnicWearIndia #AjmeraFashion ${durTag}`,
    };
  }
  if (/(kid|child|baby|boy|girl|little wings)/.test(h)) {
    return {
      title,
      caption: `${title} 🧸 | Little Wings 0–15 Yrs Premium Kidswear Showcase! 40+ Subcategories • 35%–42% Retail Margin • 0% Royalty.`,
      hashtags: `#LittleWings #KidswearWholesale #KidsEthnicWear #ZeroRoyaltyFranchise #AjmeraFashion ${durTag}`,
    };
  }
  if (/(ad|promo|offer|discount|business|shop|franchise|motivat|profit|export|surat|factory)/.test(h)) {
    return {
      title,
      caption: `${title} 🚀 | Direct Factory Pricing, Zero Middlemen & High Margin Growth! Book live Video Selection on +91 98250 11223.`,
      hashtags: `#AjmeraFashion #BusinessGrowthIndia #SuratWholesale #DirectFactory #TextileEntrepreneur ${durTag}`,
    };
  }
  return {
    title,
    caption: `${title} | Direct Surat Factory Collection • High Margin Wholesale & Pan-India Dispatch! WhatsApp +91 98250 11223.`,
    hashtags: `#AjmeraFashion #SuratWholesale #TrendingReels #B2BApparel #EthnicWear ${durTag}`,
  };
}

function toLocalInputValue(dt) {
  if (!dt) return '';
  const d = new Date(dt);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatDateShort(dt) {
  if (!dt) return 'Not Scheduled';
  const d = new Date(dt);
  if (Number.isNaN(d.getTime())) return String(dt);
  return d.toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}

function formatBytes(bytes) {
  const b = Number(bytes || 0);
  if (!b) return 'Link';
  if (b < 1024 * 1024) return `${Math.round(b / 1024)} KB`;
  return `${(b / (1024 * 1024)).toFixed(1)} MB`;
}

function formatCountdown(ms) {
  if (ms <= 0) return 'Due now';
  const sec = Math.floor(ms / 1000);
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const pad = (n) => String(n).padStart(2, '0');
  if (d > 0) return `${d}d ${pad(h)}h`;
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

export default function SocialAutopilotClient({ initialData, libraryReels = [] }) {
  const [data, setData] = useState(initialData);
  const [tab, setTab] = useState('queue'); // 'queue' | 'accounts' | 'logs'
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQ, setSearchQ] = useState('');
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [toast, setToast] = useState(null);
  const [busy, setBusy] = useState(false);

  // Selected Local Videos before Upload (each entry: { id, file, previewUrl, selected, customTitle })
  const fileInputRef = useRef(null);
  const [localPicks, setLocalPicks] = useState([]);
  const [targetPlatforms, setTargetPlatforms] = useState(['instagram', 'facebook', 'youtube', 'tiktok']);
  const [uploadCategory, setUploadCategory] = useState('Wholesale Reels');
  const [startAtInput, setStartAtInput] = useState(() => toLocalInputValue(new Date(Date.now() + 60000)));
  const [intervalMinutes, setIntervalMinutes] = useState(120);
  const [autoSchedule, setAutoSchedule] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({ done: 0, total: 0 });

  // Catalog Reel Selective Picker Modal
  const [showReelPicker, setShowReelPicker] = useState(false);
  const [selectedReelIds, setSelectedReelIds] = useState([]);

  // URL Modal
  const [showUrlModal, setShowUrlModal] = useState(false);
  const [urlText, setUrlText] = useState('');

  // Multi-Select Queue Checkboxes
  const [selectedQueueIds, setSelectedQueueIds] = useState([]);
  const [editingVideo, setEditingVideo] = useState(null);
  const [previewVideo, setPreviewVideo] = useState(null);

  // Accounts State
  const [accountDrafts, setAccountDrafts] = useState(() => {
    const map = {};
    for (const a of initialData?.accounts || []) {
      map[a.platform] = {
        account_handle: a.account_handle || '',
        account_id: a.account_id || '',
        access_token: '',
        webhook_url: a.webhook_url || '',
        is_enabled: Boolean(a.is_enabled),
        upload_mode: a.upload_mode || 'smart_queue',
        showToken: false,
      };
    }
    return map;
  });
  const [publicBaseUrl, setPublicBaseUrl] = useState(initialData?.stats?.publicBaseUrl || '');
  const [savingPlatform, setSavingPlatform] = useState('');
  const [showOauthWizard, setShowOauthWizard] = useState(false);
  const [metaAppId, setMetaAppId] = useState('');
  const [metaAppSecret, setMetaAppSecret] = useState('');
  const [metaShortToken, setMetaShortToken] = useState('');
  const [redirectOrigin, setRedirectOrigin] = useState(PRODUCTION_SITE_URL);
  const [metaInspect, setMetaInspect] = useState(null);
  const [inspectBusy, setInspectBusy] = useState(false);
  const [tiktokOauthBusy, setTiktokOauthBusy] = useState(false);
  const [vpsProxyInput, setVpsProxyInput] = useState('');
  const [vpsLabelInput, setVpsLabelInput] = useState(initialData?.vpsBridge?.label || 'Singapore / UAE VPS');
  const [vpsEnabledInput, setVpsEnabledInput] = useState(Boolean(initialData?.vpsBridge?.enabled));
  const [vpsDiag, setVpsDiag] = useState(null);
  const [vpsBusy, setVpsBusy] = useState('');
  const [showVpsGuide, setShowVpsGuide] = useState(false);
  const [tiktokCodeInput, setTiktokCodeInput] = useState('');

  const showNotice = (msg, isError = false) => {
    setToast({ msg, isError });
    setTimeout(() => setToast(null), 4500);
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    setRedirectOrigin(window.location.origin);
    const sp = new URLSearchParams(window.location.search);
    const t = sp.get('tab');
    if (t === 'accounts' || t === 'logs' || t === 'queue') setTab(t);
    const oauthState = sp.get('oauth');
    const ttOauthState = sp.get('tiktok_oauth');
    if (oauthState === 'success') {
      showNotice(`Connected ${sp.get('ig') || 'Instagram'} & ${sp.get('fb') || 'Facebook Page'}!`);
      window.history.replaceState({}, '', '/social-autopilot?tab=accounts');
    } else if (oauthState === 'error') {
      showNotice(sp.get('msg') || 'Meta OAuth failed.', true);
      window.history.replaceState({}, '', '/social-autopilot?tab=accounts');
    } else if (ttOauthState === 'success') {
      showNotice(`Connected TikTok ${sp.get('tt') || '@ajmerafashionglobal'} (Open ID + Live Token saved)!`);
      window.history.replaceState({}, '', '/social-autopilot?tab=accounts');
    } else if (ttOauthState === 'error') {
      showNotice(sp.get('msg') || 'TikTok OAuth failed.', true);
      window.history.replaceState({}, '', '/social-autopilot?tab=accounts');
    }
  }, []);

  useEffect(() => {
    const t = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const poller = setInterval(async () => {
      try {
        const res = await fetch('/api/social-autopilot', { cache: 'no-store' });
        if (res.ok) {
          const json = await res.json();
          if (json.ok) {
            setData({ accounts: json.accounts, queue: json.queue, logs: json.logs, stats: json.stats, vpsBridge: json.vpsBridge });
          }
        }
      } catch {
        // Ignore transient poll errors
      }
    }, 4000);
    return () => clearInterval(poller);
  }, []);

  // Revoke object URLs on cleanup
  useEffect(() => {
    return () => {
      localPicks.forEach((p) => {
        try {
          URL.revokeObjectURL(p.previewUrl);
        } catch {
          // Ignore
        }
      });
    };
  }, [localPicks]);

  const syncAccountDrafts = (accounts) => {
    setAccountDrafts((prev) => {
      const next = { ...prev };
      for (const a of accounts || []) {
        next[a.platform] = {
          ...(next[a.platform] || {}),
          account_handle: a.account_handle || '',
          account_id: a.account_id || '',
          webhook_url: a.webhook_url || '',
          is_enabled: Boolean(a.is_enabled),
          upload_mode: a.upload_mode || 'smart_queue',
          access_token: '',
        };
      }
      return next;
    });
  };

  const runAction = async (payload, customMsg = null) => {
    const res = await fetch('/api/social-autopilot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!json.ok) {
      showNotice(json.error || 'Action failed', true);
      return json;
    }
    setData({ accounts: json.accounts, queue: json.queue, logs: json.logs, stats: json.stats, vpsBridge: json.vpsBridge });
    if (json.vpsBridge) {
      setVpsEnabledInput(Boolean(json.vpsBridge.enabled));
      setVpsLabelInput(json.vpsBridge.label || 'Singapore / UAE VPS');
    }
    syncAccountDrafts(json.accounts);
    if (json.hasError || customMsg || json.message) {
      showNotice(json.hasError ? json.message : (customMsg || json.message), Boolean(json.hasError));
    }
    return json;
  };

  const handleLocalFilesChosen = (fileList) => {
    const valid = Array.from(fileList || []).filter(
      (f) => f.type.startsWith('video/') || /\.(mp4|mov|webm|m4v|mkv)$/i.test(f.name)
    );
    if (valid.length === 0) {
      showNotice('Select valid video files (.mp4, .mov, .webm).', true);
      return;
    }
    const items = valid.slice(0, 100).map((file, idx) => {
      const ai = generateClientAiMeta(file.name, uploadCategory, 0);
      return {
        id: `${Date.now()}-${idx}-${file.name}`,
        file,
        previewUrl: URL.createObjectURL(file),
        selected: true,
        durationSec: 0,
        customTitle: ai.title,
        customCaption: ai.caption,
        customHashtags: ai.hashtags,
      };
    });
    setLocalPicks((prev) => [...prev, ...items].slice(0, 100));
  };

  const activeLocalPicks = useMemo(() => localPicks.filter((p) => p.selected), [localPicks]);

  const uploadSelectedLocalVideos = async () => {
    if (activeLocalPicks.length === 0) return;
    if (targetPlatforms.length === 0) {
      showNotice('Select at least 1 social platform first.', true);
      return;
    }
    setUploading(true);
    setUploadProgress({ done: 0, total: activeLocalPicks.length });
    const batchCode = `SEL-${Date.now().toString().slice(-6)}`;
    const chunkSize = 3;
    let uploaded = 0;

    try {
      for (let i = 0; i < activeLocalPicks.length; i += chunkSize) {
        const chunk = activeLocalPicks.slice(i, i + chunkSize);
        const fd = new FormData();
        chunk.forEach((item) => fd.append('videos', item.file));
        fd.append(
          'customMeta',
          JSON.stringify(
            chunk.map((item) => ({
              title: item.customTitle,
              caption: item.customCaption,
              hashtags: item.customHashtags,
              durationSec: item.durationSec || 0,
            }))
          )
        );
        fd.append('categoryTag', uploadCategory);
        fd.append('batchCode', batchCode);
        fd.append('autoSchedule', autoSchedule ? '1' : '0');
        fd.append('intervalMinutes', String(intervalMinutes));
        fd.append('slotOffset', String(i));
        fd.append('startAt', startAtInput ? new Date(startAtInput).toISOString() : new Date(Date.now() + 2 * 60000).toISOString());
        fd.append('targetPlatforms', JSON.stringify(targetPlatforms));

        const res = await fetch('/api/social-autopilot/upload', { method: 'POST', body: fd });
        const json = await res.json();
        if (!json.ok) {
          showNotice(`Error at video ${i + 1}: ${json.error}`, true);
          break;
        }
        uploaded += json.uploadedCount || chunk.length;
        setUploadProgress({ done: uploaded, total: activeLocalPicks.length });
        setData({ accounts: json.accounts, queue: json.queue, logs: json.logs, stats: json.stats });
      }
      setLocalPicks([]);
      if (fileInputRef.current) fileInputRef.current.value = '';
      showNotice(`Uploaded & queued ${uploaded} selected video(s)!`);
    } catch (err) {
      showNotice(`Upload failed: ${err.message}`, true);
    } finally {
      setUploading(false);
    }
  };

  const importSelectedReels = async () => {
    const picked = libraryReels.filter((r) => selectedReelIds.includes(r.id));
    if (picked.length === 0) {
      showNotice('Check at least 1 video to add.', true);
      return;
    }
    const baseTime = startAtInput ? new Date(startAtInput) : new Date(Date.now() + 2 * 60000);
    const items = picked.map((r, idx) => ({
      media_url: r.reel_url,
      title: r.title,
      caption: `${r.product_title || r.title} • ${r.price_label || 'Surat Direct Wholesale'}. WhatsApp +91 98250 11223.`,
      category_tag: r.category_tag || uploadCategory,
      hashtags: '#AjmeraFashion #SuratWholesale #SareeReels #B2BApparel',
      target_platforms: targetPlatforms,
      scheduled_at: autoSchedule ? new Date(baseTime.getTime() + idx * intervalMinutes * 60000).toISOString() : null,
    }));
    await runAction({ action: 'add_url_videos', items }, `Added ${picked.length} selected video(s) to queue!`);
    setSelectedReelIds([]);
    setShowReelPicker(false);
  };

  const addSelectedUrls = async () => {
    const lines = urlText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return;
    const baseTime = startAtInput ? new Date(startAtInput) : new Date(Date.now() + 2 * 60000);
    const items = lines.slice(0, 100).map((line, idx) => {
      const [urlPart, titlePart] = line.split('|').map((s) => s.trim());
      return {
        media_url: urlPart,
        title: titlePart || `Selected Video #${idx + 1}`,
        category_tag: uploadCategory,
        hashtags: '#AjmeraFashion #SuratWholesale',
        target_platforms: targetPlatforms,
        scheduled_at: autoSchedule ? new Date(baseTime.getTime() + idx * intervalMinutes * 60000).toISOString() : null,
      };
    });
    await runAction({ action: 'add_url_videos', items }, `Queued ${items.length} URL video(s)!`);
    setUrlText('');
    setShowUrlModal(false);
  };

  const filteredQueue = useMemo(() => {
    return (data?.queue || []).filter((item) => {
      if (statusFilter !== 'all') {
        if (statusFilter === 'published' && item.status !== 'published' && item.status !== 'partial') return false;
        if (statusFilter !== 'published' && item.status !== statusFilter) return false;
      }
      if (searchQ.trim()) {
        const s = searchQ.trim().toLowerCase();
        return `${item.title} ${item.caption} ${item.category_tag}`.toLowerCase().includes(s);
      }
      return true;
    });
  }, [data, statusFilter, searchQ]);

  const allFilteredSelected =
    filteredQueue.length > 0 && filteredQueue.every((item) => selectedQueueIds.includes(item.id));

  const nextDue = useMemo(
    () => (data?.queue || []).find((q) => q.status === 'scheduled' && q.scheduled_at),
    [data]
  );

  const stats = data?.stats || {};
  const enabledCount = (data?.accounts || []).filter((a) => a.is_enabled && a.account_handle).length;

  return (
    <div style={{ minHeight: '100vh', background: '#F4F6FA', color: '#0F172A', fontFamily: 'var(--font-sans)' }}>
      {/* Clean Toast */}
      {toast && (
        <div
          style={{
            position: 'fixed',
            bottom: 22,
            right: 22,
            zIndex: 120,
            background: toast.isError ? '#BE123C' : '#059669',
            color: '#fff',
            padding: '11px 16px',
            borderRadius: '12px',
            boxShadow: '0 14px 32px rgba(15,23,42,0.22)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontWeight: 700,
            fontSize: '13px',
          }}
        >
          {toast.isError ? <AlertCircle size={17} /> : <CheckCircle2 size={17} />}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Slim Clean Top Bar */}
      <header style={{ position: 'sticky', top: 0, zIndex: 40, background: '#0B162C', color: '#fff', borderBottom: '1px solid #1E293B' }}>
        <div className="container" style={{ padding: '12px 20px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '11px' }}>
            <div style={{ width: 38, height: 38, borderRadius: '10px', background: 'linear-gradient(135deg, #E1306C, #D4A24C)', display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: '15px' }}>
              4x
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h1 style={{ margin: 0, fontSize: '16.5px', fontWeight: 800 }}>Ajmera Social Auto-Poster</h1>
                <span
                  style={{
                    fontSize: '10.5px',
                    fontWeight: 800,
                    padding: '2px 8px',
                    borderRadius: '99px',
                    background: stats.autopilotEnabled ? '#065F46' : '#78350F',
                    color: stats.autopilotEnabled ? '#A7F3D0' : '#FDE68A',
                  }}
                >
                  {stats.autopilotEnabled ? '● AUTO-ON' : '❚❚ PAUSED'}
                </span>
              </div>
              <div style={{ fontSize: '11.5px', color: '#94A3B8' }}>Instagram • Facebook • YouTube • TikTok</div>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                const r = await runAction({ action: 'tick', ignorePause: true });
                setBusy(false);
                if (!r?.processed) showNotice('Checked schedule — waiting for next timed slot.');
              }}
              style={topBtn('#059669', '#fff')}
            >
              <Zap size={14} /> Run Due Now
            </button>
            <button
              type="button"
              onClick={() => runAction({ action: 'update_global_settings', autopilot_enabled: !stats.autopilotEnabled, public_base_url: publicBaseUrl })}
              style={topBtn(stats.autopilotEnabled ? '#334155' : '#D97706', '#fff')}
            >
              {stats.autopilotEnabled ? <Pause size={14} /> : <Play size={14} />}
              {stats.autopilotEnabled ? 'Pause' : 'Start Auto'}
            </button>
            <Link href="/" style={{ ...topBtn('rgba(255,255,255,0.1)', '#FDE68A'), textDecoration: 'none' }}>
              Website <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>
      </header>

      <div className="container" style={{ padding: '20px 20px 56px', maxWidth: '1220px' }}>
        {data?.dbError && (
          <div style={{ marginBottom: '14px', padding: '12px 16px', borderRadius: '12px', background: '#FFF1F2', border: '1.5px solid #FDA4AF', color: '#9F1239', fontSize: '13px', lineHeight: 1.55 }}>
            <strong>⚠ Database Connected Nahi Hai ({data.dbError}):</strong> Live server par <code>.env</code> / <code>.env.local</code> mein sahi <code>DB_HOST</code>, <code>DB_PORT</code>, <code>DB_USER</code>, <code>DB_PASSWORD</code>, aur <code>DB_NAME</code> set karke MySQL port 3306 allow karein aur app restart karein.
          </div>
        )}
        {/* Clean 4-Metric Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '12px', marginBottom: '18px' }}>
          <StatTile title="Total Videos" value={stats.total || 0} sub="Queued in system" accent="#0B162C" />
          <StatTile
            title="Scheduled Next"
            value={stats.scheduled || 0}
            sub={nextDue ? `In ${formatCountdown(new Date(nextDue.scheduled_at).getTime() - nowMs)}` : 'Ready to schedule'}
            accent="#D97706"
          />
          <StatTile title="Published" value={stats.published || 0} sub="Uploaded across platforms" accent="#059669" />
          <StatTile title="Connected Channels" value={`${enabledCount} / 4`} sub="IG • FB • YT • TikTok" accent="#E1306C" onClick={() => setTab('accounts')} />
        </div>

        {/* Live Account Modes + Next Auto-Upload Live Monitor Banner */}
        <div style={{ ...whiteCard, padding: '12px 16px', marginBottom: '16px', display: 'grid', gap: '10px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
              <span style={{ fontSize: '11.5px', fontWeight: 800, color: '#475569', marginRight: '4px' }}>CONNECTED IDs:</span>
              {(data?.accounts || []).map((a) => {
                const pm = PLATFORM_MAP[a.platform] || {};
                const isLive = a.upload_mode === 'live_api' && a.has_token;
                const isWebhook = a.upload_mode === 'webhook_relay' && Boolean(a.webhook_url);
                const needsToken = !isLive && !isWebhook;
                return (
                  <button
                    key={a.platform}
                    type="button"
                    onClick={() => setTab('accounts')}
                    style={{
                      padding: '4px 10px',
                      borderRadius: '99px',
                      border: `1px solid ${isLive || isWebhook ? '#10B981' : '#FCA5A5'}`,
                      background: isLive || isWebhook ? '#ECFDF5' : '#FFF1F2',
                      color: isLive || isWebhook ? '#047857' : '#BE123C',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {pm.short}: {a.account_handle || 'Not set'} •{' '}
                    <span style={{ fontWeight: 800 }}>
                      {isLive ? 'LIVE API ✓' : isWebhook ? 'WEBHOOK ✓' : 'Token Missing!'}
                    </span>
                  </button>
                );
              })}
            </div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setTab('accounts')}
                style={{
                  padding: '5px 10px',
                  borderRadius: '99px',
                  border: `1px solid ${data?.vpsBridge?.enabled ? '#0F766E' : '#CBD5E1'}`,
                  background: data?.vpsBridge?.enabled ? '#CCFBF1' : '#F8FAFC',
                  color: data?.vpsBridge?.enabled ? '#0F766E' : '#475569',
                  fontSize: '11.5px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                }}
              >
                <Globe size={13} />
                {data?.vpsBridge?.enabled ? `VPS Tunnel: ${data.vpsBridge.label || 'ON'}` : 'VPS Bridge: Off'}
              </button>
              <button type="button" onClick={() => setTab('accounts')} style={outlineSmallBtn}>
                Change IDs / Tokens
              </button>
            </div>
          </div>

          {(data?.queue || []).some((q) => /session has expired|error validating access token|token expired/i.test(q.last_error || '')) && (
            <div style={{ padding: '10px 14px', borderRadius: '11px', background: '#FFF1F2', border: '1.5px solid #FDA4AF', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
              <div style={{ fontSize: '12.5px', color: '#9F1239', fontWeight: 700, flex: '1 1 320px' }}>
                🔴 <strong>Facebook Access Token Expired!</strong> Graph Explorer ka 1-ghante ka token expire ho gaya hai. Naya token paste karein (ya App ID/Secret se <strong>Never-Expiring Page Token</strong> banayein).
              </div>
              <button
                type="button"
                onClick={() => {
                  setTab('accounts');
                  setShowOauthWizard(true);
                }}
                style={{ ...primarySmallBtn('#BE123C', '#fff'), whiteSpace: 'nowrap' }}
              >
                <KeyRound size={13} /> Refresh / Make Permanent Token →
              </button>
            </div>
          )}

          {nextDue && (
            <div style={{ padding: '10px 14px', borderRadius: '11px', background: '#FFFBEB', border: '1px solid #FDE68A', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
              <div style={{ fontSize: '12.5px', color: '#92400E', fontWeight: 700, flex: '1 1 320px' }}>
                ⏳ Next Auto-Upload: <strong style={{ color: '#0F172A' }}>{nextDue.title}</strong> →{' '}
                {(nextDue.target_platforms || []).map((k) => PLATFORM_MAP[k]?.name || k).join(', ')} at{' '}
                <strong>{formatDateShort(nextDue.scheduled_at)}</strong> ({formatCountdown(new Date(nextDue.scheduled_at).getTime() - nowMs)})
              </div>
              <button
                type="button"
                onClick={() => runAction({ action: 'upload_now', id: nextDue.id })}
                style={{ ...primarySmallBtn('#059669', '#fff'), whiteSpace: 'nowrap' }}
              >
                <Send size={12} /> Upload This Now
              </button>
            </div>
          )}
        </div>

        {/* Simple 3-Tab Switcher */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '18px', borderBottom: '1px solid #E2E8F0', paddingBottom: '12px' }}>
          {[
            { id: 'queue', label: `Select & Schedule Videos (${stats.total || 0})`, icon: Layers },
            { id: 'accounts', label: `4 Social Channels (${enabledCount}/4)`, icon: KeyRound },
            { id: 'logs', label: `Upload History (${data?.logs?.length || 0})`, icon: Activity },
          ].map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                style={{
                  padding: '10px 16px',
                  borderRadius: '11px',
                  border: active ? '1px solid #0B162C' : '1px solid #CBD5E1',
                  background: active ? '#0B162C' : '#FFFFFF',
                  color: active ? '#FFFFFF' : '#334155',
                  fontWeight: 700,
                  fontSize: '13.5px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px',
                  cursor: 'pointer',
                }}
              >
                <Icon size={16} />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: CLEAN 2-PART STUDIO (PICK VIDEOS + SCHEDULE -> MANAGE SELECTED QUEUE) */}
        {tab === 'queue' && (
          <div style={{ display: 'grid', gap: '18px' }}>
            {/* Part A: Fast Selected-Video Picker & 4-Platform Scheduler */}
            <div style={whiteCard}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: '17px', fontWeight: 800, color: '#0B162C' }}>1. Select Videos to Post</h2>
                  <p style={{ margin: '2px 0 0', fontSize: '12.5px', color: '#64748B' }}>
                    Live Facebook / Instagram / YouTube upload ke liye apne computer se asli <strong>.MP4 / .MOV</strong> video file chunein.
                  </p>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  <button type="button" onClick={() => fileInputRef.current?.click()} style={primarySmallBtn('#0B162C', '#fff')}>
                    <Upload size={14} /> Browse PC Videos (.MP4)
                  </button>
                  {libraryReels.length > 0 && (
                    <button type="button" onClick={() => setShowReelPicker(true)} style={outlineSmallBtn}>
                      <CheckSquare size={14} /> Demo Reels (Links)
                    </button>
                  )}
                  <button type="button" onClick={() => setShowUrlModal(true)} style={outlineSmallBtn}>
                    <Link2 size={14} /> Paste URL
                  </button>
                </div>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="video/*,.mp4,.mov,.webm"
                multiple
                style={{ display: 'none' }}
                onChange={(e) => handleLocalFilesChosen(e.target.files)}
              />

              {/* Visual Dropzone OR Thumbnail Picker Grid */}
              {localPicks.length === 0 ? (
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleLocalFilesChosen(e.dataTransfer.files);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    border: '2px dashed #CBD5E1',
                    borderRadius: '14px',
                    background: '#F8FAFC',
                    padding: '26px 16px',
                    textAlign: 'center',
                    cursor: 'pointer',
                    marginBottom: '16px',
                  }}
                >
                  <Film size={28} style={{ color: '#0B162C', margin: '0 auto 6px', opacity: 0.7 }} />
                  <div style={{ fontWeight: 800, fontSize: '14px', color: '#0F172A' }}>
                    Click or Drag Videos Here (1 se 100 Selected Videos)
                  </div>
                  <div style={{ fontSize: '12px', color: '#64748B', marginTop: '3px' }}>
                    Select karne ke baad har video ka preview aur checkbox dikhega
                  </div>
                </div>
              ) : (
                <div style={{ marginBottom: '16px', padding: '12px', borderRadius: '14px', background: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                    <span style={{ fontWeight: 800, fontSize: '13px', color: '#0B162C' }}>
                      {activeLocalPicks.length} of {localPicks.length} Videos Checked • Auto AI Captions &amp; Tags Ready
                    </span>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                      <button
                        type="button"
                        onClick={() =>
                          setLocalPicks((p) =>
                            p.map((x) => {
                              const ai = generateClientAiMeta(x.customTitle || x.file.name, uploadCategory, x.durationSec);
                              return { ...x, customTitle: ai.title, customCaption: ai.caption, customHashtags: ai.hashtags };
                            })
                          )
                        }
                        style={{ ...linkBtn, color: '#059669' }}
                      >
                        ✨ Regenerate All AI Tags
                      </button>
                      <button
                        type="button"
                        onClick={() => setLocalPicks((p) => p.map((x) => ({ ...x, selected: true })))}
                        style={linkBtn}
                      >
                        Select All
                      </button>
                      <button type="button" onClick={() => setLocalPicks([])} style={{ ...linkBtn, color: '#BE123C' }}>
                        Clear
                      </button>
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(225px, 1fr))', gap: '10px', maxHeight: '340px', overflowY: 'auto' }}>
                    {localPicks.map((item) => (
                      <div
                        key={item.id}
                        style={{
                          borderRadius: '12px',
                          overflow: 'hidden',
                          border: item.selected ? '2px solid #0B162C' : '1px solid #CBD5E1',
                          background: '#fff',
                          opacity: item.selected ? 1 : 0.6,
                        }}
                      >
                        <div
                          onClick={() =>
                            setLocalPicks((prev) => prev.map((x) => (x.id === item.id ? { ...x, selected: !x.selected } : x)))
                          }
                          style={{ position: 'relative', height: '112px', background: '#0F172A', cursor: 'pointer' }}
                        >
                          <video
                            src={item.previewUrl}
                            muted
                            playsInline
                            onLoadedMetadata={(e) => {
                              const dur = Math.round(e.currentTarget.duration || 0);
                              if (dur > 0 && item.durationSec !== dur) {
                                setLocalPicks((prev) =>
                                  prev.map((x) => {
                                    if (x.id !== item.id) return x;
                                    const ai = generateClientAiMeta(x.customTitle || x.file.name, uploadCategory, dur);
                                    return { ...x, durationSec: dur, customHashtags: ai.hashtags };
                                  })
                                );
                              }
                            }}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                          <div
                            style={{
                              position: 'absolute',
                              top: 6,
                              right: 6,
                              width: 22,
                              height: 22,
                              borderRadius: '6px',
                              background: item.selected ? '#059669' : 'rgba(255,255,255,0.85)',
                              color: item.selected ? '#fff' : '#0F172A',
                              display: 'grid',
                              placeItems: 'center',
                              fontWeight: 900,
                            }}
                          >
                            {item.selected ? <Check size={14} /> : null}
                          </div>
                          <span style={{ position: 'absolute', bottom: 5, left: 6, fontSize: '10px', fontWeight: 700, padding: '1px 6px', borderRadius: '6px', background: 'rgba(0,0,0,0.72)', color: '#fff' }}>
                            {formatBytes(item.file.size)}{item.durationSec ? ` • ${item.durationSec}s` : ''}
                          </span>
                        </div>
                        <div style={{ padding: '8px', display: 'grid', gap: '5px' }}>
                          <input
                            value={item.customTitle}
                            onChange={(e) => {
                              const val = e.target.value;
                              setLocalPicks((prev) => prev.map((x) => (x.id === item.id ? { ...x, customTitle: val } : x)));
                            }}
                            placeholder="Video Title"
                            style={{ ...cleanInput, padding: '5px 7px', fontSize: '12px', fontWeight: 700 }}
                          />
                          <div style={{ fontSize: '10.5px', color: '#475569', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', lineHeight: 1.35 }}>
                            {item.customCaption}
                          </div>
                          <div style={{ fontSize: '10px', color: '#2563EB', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {item.customHashtags}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setLocalPicks((prev) =>
                                prev.map((x) => {
                                  if (x.id !== item.id) return x;
                                  const ai = generateClientAiMeta(x.customTitle || x.file.name, uploadCategory, x.durationSec);
                                  return { ...x, customTitle: ai.title, customCaption: ai.caption, customHashtags: ai.hashtags };
                                })
                              );
                            }}
                            style={{ ...outlineSmallBtn, padding: '4px 8px', fontSize: '10.5px', justifyContent: 'center' }}
                          >
                            <Sparkles size={11} color="#E1306C" /> Auto AI Text &amp; Tags
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 2: 4-Platform Switcher + 1-Line Time Scheduler */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px', paddingTop: '6px' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                    <span style={{ ...cleanLabel, marginBottom: 0 }}>2. Choose Platforms ({targetPlatforms.length} / 4 Selected)</span>
                    {(stats.total || 0) > 0 && (
                      <button
                        type="button"
                        onClick={() => runAction({ action: 'apply_platforms', targetPlatforms })}
                        style={{ ...linkBtn, fontSize: '11px', color: '#2563EB' }}
                        title="Apply selected channels to all pending queue videos"
                      >
                        Apply to Pending Queue
                      </button>
                    )}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
                    {PLATFORMS.map((p) => {
                      const active = targetPlatforms.includes(p.key);
                      const acctObj = (data?.accounts || []).find((a) => a.platform === p.key);
                      const isLive = acctObj?.upload_mode === 'live_api' && acctObj?.has_token;
                      return (
                        <button
                          key={p.key}
                          type="button"
                          onClick={() =>
                            setTargetPlatforms((prev) =>
                              prev.includes(p.key) ? prev.filter((x) => x !== p.key) : [...prev, p.key]
                            )
                          }
                          style={{
                            padding: '9px 11px',
                            borderRadius: '11px',
                            border: active ? `2px solid ${p.color}` : '1px solid #E2E8F0',
                            background: active ? p.soft : '#F8FAFC',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            cursor: 'pointer',
                            textAlign: 'left',
                          }}
                        >
                          <div>
                            <div style={{ fontWeight: 800, fontSize: '12.5px', color: active ? p.color : '#475569' }}>{p.name}</div>
                            <div style={{ fontSize: '10.5px', color: isLive ? '#047857' : '#64748B', fontWeight: isLive ? 700 : 500 }}>
                              {p.sub} • {isLive ? 'LIVE API' : 'Test Mode'}
                            </div>
                          </div>
                          <span
                            style={{
                              width: 18,
                              height: 18,
                              borderRadius: '99px',
                              background: active ? p.color : '#CBD5E1',
                              color: '#fff',
                              display: 'grid',
                              placeItems: 'center',
                            }}
                          >
                            {active ? <Check size={12} /> : null}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div style={cleanLabel}>3. Set Auto-Upload Schedule &amp; Category</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
                    <input
                      type="datetime-local"
                      value={startAtInput}
                      onChange={(e) => setStartAtInput(e.target.value)}
                      style={cleanInput}
                      aria-label="Start date and time"
                    />
                    <select value={intervalMinutes} onChange={(e) => setIntervalMinutes(Number(e.target.value))} style={cleanInput}>
                      {GAPS.map((g) => <option key={g.minutes} value={g.minutes}>{g.label}</option>)}
                    </select>
                  </div>
                  <div style={{ display: 'flex', gap: '6px', marginBottom: '8px', flexWrap: 'wrap' }}>
                    {[
                      { l: '+1 Min', m: 1 },
                      { l: '+5 Mins', m: 5 },
                      { l: '+30 Mins', m: 30 },
                      { l: '+1 Hr', m: 60 },
                    ].map((q) => (
                      <button
                        key={q.l}
                        type="button"
                        onClick={() => setStartAtInput(toLocalInputValue(new Date(Date.now() + q.m * 60000)))}
                        style={{ padding: '3px 9px', borderRadius: '99px', border: '1px solid #CBD5E1', background: '#F8FAFC', fontSize: '11px', fontWeight: 700, cursor: 'pointer', color: '#334155' }}
                      >
                        {q.l}
                      </button>
                    ))}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '8px', alignItems: 'center' }}>
                    <select value={uploadCategory} onChange={(e) => setUploadCategory(e.target.value)} style={cleanInput}>
                      {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                      <input type="checkbox" checked={autoSchedule} onChange={(e) => setAutoSchedule(e.target.checked)} />
                      Auto-Schedule
                    </label>
                  </div>
                </div>
              </div>

              {uploading && (
                <div style={{ marginTop: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 700, color: '#059669', marginBottom: '4px' }}>
                    <span>Uploading selected videos...</span>
                    <span>{uploadProgress.done} / {uploadProgress.total}</span>
                  </div>
                  <div style={{ height: 7, background: '#E2E8F0', borderRadius: 99, overflow: 'hidden' }}>
                    <div
                      style={{
                        height: '100%',
                        width: `${uploadProgress.total ? Math.round((uploadProgress.done / uploadProgress.total) * 100) : 0}%`,
                        background: '#059669',
                      }}
                    />
                  </div>
                </div>
              )}

              {localPicks.length > 0 && (
                <button
                  type="button"
                  disabled={uploading || activeLocalPicks.length === 0}
                  onClick={uploadSelectedLocalVideos}
                  style={{
                    marginTop: '14px',
                    width: '100%',
                    padding: '12px',
                    borderRadius: '12px',
                    border: 'none',
                    background: activeLocalPicks.length === 0 ? '#CBD5E1' : '#0B162C',
                    color: '#fff',
                    fontWeight: 800,
                    fontSize: '14px',
                    cursor: activeLocalPicks.length === 0 ? 'not-allowed' : 'pointer',
                  }}
                >
                  {uploading
                    ? `Uploading ${uploadProgress.done}/${uploadProgress.total}...`
                    : `Upload & ${autoSchedule ? 'Schedule' : 'Save'} ${activeLocalPicks.length} Selected Video(s)`}
                </button>
              )}
            </div>

            {/* Part B: Selected Videos Master Queue */}
            <div style={whiteCard}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px' }}>
                  <button
                    type="button"
                    onClick={() => {
                      if (allFilteredSelected) setSelectedQueueIds([]);
                      else setSelectedQueueIds(filteredQueue.map((q) => q.id));
                    }}
                    style={outlineSmallBtn}
                    title="Select / Unselect visible videos"
                  >
                    {allFilteredSelected ? <CheckSquare size={14} /> : <Square size={14} />}
                    {allFilteredSelected ? 'Unselect All' : 'Select All'}
                  </button>
                  {[
                    { k: 'all', l: `All (${stats.total || 0})` },
                    { k: 'scheduled', l: `Scheduled (${stats.scheduled || 0})` },
                    { k: 'published', l: `Published (${stats.published || 0})` },
                    { k: 'draft', l: `Drafts (${stats.draft || 0})` },
                    { k: 'failed', l: `Failed (${stats.failed || 0})` },
                  ].map((f) => (
                    <button
                      key={f.k}
                      type="button"
                      onClick={() => setStatusFilter(f.k)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '99px',
                        border: statusFilter === f.k ? '1px solid #0B162C' : '1px solid #E2E8F0',
                        background: statusFilter === f.k ? '#0B162C' : '#F8FAFC',
                        color: statusFilter === f.k ? '#fff' : '#475569',
                        fontWeight: 700,
                        fontSize: '12px',
                        cursor: 'pointer',
                      }}
                    >
                      {f.l}
                    </button>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <div style={{ position: 'relative' }}>
                    <Search size={14} style={{ position: 'absolute', left: 10, top: 10, color: '#94A3B8' }} />
                    <input
                      value={searchQ}
                      onChange={(e) => setSearchQ(e.target.value)}
                      placeholder="Filter queue..."
                      style={{ ...cleanInput, paddingLeft: '30px', width: '175px' }}
                    />
                  </div>
                  {(stats.published || 0) > 0 && (
                    <button type="button" onClick={() => runAction({ action: 'clear_published' })} style={outlineSmallBtn}>
                      Clear Published
                    </button>
                  )}
                  {(stats.total || 0) > 0 && (
                    <button type="button" onClick={() => runAction({ action: 'clear_all' })} style={{ ...outlineSmallBtn, color: '#BE123C', borderColor: '#FECDD3' }}>
                      Reset Queue
                    </button>
                  )}
                </div>
              </div>

              {/* Bulk Selected Action Strip */}
              {selectedQueueIds.length > 0 && (
                <div
                  style={{
                    marginBottom: '12px',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    background: '#EEF2FF',
                    border: '1px solid #C7D2FE',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                  }}
                >
                  <span style={{ fontWeight: 800, fontSize: '13px', color: '#1E1B4B' }}>
                    {selectedQueueIds.length} Selected Video(s)
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={async () => {
                        await runAction({ action: 'bulk_action', subAction: 'upload_now', ids: selectedQueueIds });
                        setSelectedQueueIds([]);
                      }}
                      style={primarySmallBtn('#059669', '#fff')}
                    >
                      <Send size={13} /> Post Selected Now
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await runAction({
                          action: 'bulk_action',
                          subAction: 'schedule',
                          ids: selectedQueueIds,
                          startAt: startAtInput ? new Date(startAtInput).toISOString() : undefined,
                          intervalMinutes,
                          targetPlatforms,
                        });
                        setSelectedQueueIds([]);
                      }}
                      style={primarySmallBtn('#0B162C', '#fff')}
                    >
                      <Calendar size={13} /> Schedule Selected Time
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await runAction({ action: 'bulk_action', subAction: 'delete', ids: selectedQueueIds });
                        setSelectedQueueIds([]);
                      }}
                      style={primarySmallBtn('#BE123C', '#fff')}
                    >
                      <Trash2 size={13} /> Delete Selected
                    </button>
                  </div>
                </div>
              )}

              {/* Video Queue List */}
              {filteredQueue.length === 0 ? (
                <div style={{ padding: '42px 16px', textAlign: 'center', color: '#64748B' }}>
                  <Film size={32} style={{ margin: '0 auto 8px', opacity: 0.45 }} />
                  <div style={{ fontWeight: 800, color: '#0F172A', fontSize: '14.5px' }}>Queue empty — Select videos above to start</div>
                  <div style={{ fontSize: '12.5px', marginTop: '3px' }}>Use &quot;Browse PC Videos&quot; or &quot;Pick From Reels&quot; to add exact selected videos.</div>
                </div>
              ) : (
                <div style={{ display: 'grid', gap: '10px' }}>
                  {filteredQueue.map((item, idx) => {
                    const checked = selectedQueueIds.includes(item.id);
                    const schedMs = item.scheduled_at ? new Date(item.scheduled_at).getTime() : null;
                    const diffMs = schedMs ? schedMs - nowMs : null;
                    const platforms = Array.isArray(item.target_platforms) ? item.target_platforms : [];
                    const results = item.platform_results || {};

                    return (
                      <div
                        key={item.id}
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'auto auto 1fr auto',
                          gap: '12px',
                          alignItems: 'center',
                          padding: '11px 14px',
                          borderRadius: '14px',
                          background: checked ? '#F8FAFC' : '#FFFFFF',
                          border: checked ? '1.5px solid #0B162C' : '1px solid #E2E8F0',
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setSelectedQueueIds((prev) =>
                              prev.includes(item.id) ? prev.filter((x) => x !== item.id) : [...prev, item.id]
                            )
                          }
                          style={{ width: 17, height: 17, cursor: 'pointer' }}
                          aria-label={`Select ${item.title}`}
                        />

                        {/* Clean Video Preview Thumbnail */}
                        <button
                          type="button"
                          onClick={() => setPreviewVideo(item)}
                          title="Play Preview"
                          style={{
                            width: 62,
                            height: 76,
                            borderRadius: '10px',
                            overflow: 'hidden',
                            border: '1px solid #CBD5E1',
                            background: '#0F172A',
                            color: '#fff',
                            padding: 0,
                            position: 'relative',
                            cursor: 'pointer',
                          }}
                        >
                          {item.media_source === 'local_upload' ? (
                            <video src={item.media_url} muted playsInline style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            <div style={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center' }}>
                              <Video size={20} color="#FDE68A" />
                            </div>
                          )}
                          <span style={{ position: 'absolute', bottom: 3, right: 3, fontSize: '9px', fontWeight: 800, background: 'rgba(0,0,0,0.72)', padding: '1px 5px', borderRadius: '4px' }}>
                            #{item.slot_order || idx + 1}
                          </span>
                        </button>

                        {/* Middle Info */}
                        <div style={{ minWidth: 0 }}>
                          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', marginBottom: '3px' }}>
                            <CleanStatusBadge status={item.status} />
                            {item.scheduled_at && (
                              <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#B45309' }}>
                                <Clock size={12} style={{ display: 'inline', marginRight: 3, verticalAlign: '-2px' }} />
                                {formatDateShort(item.scheduled_at)}
                                {item.status === 'scheduled' && diffMs !== null && ` • ${formatCountdown(diffMs)}`}
                              </span>
                            )}
                          </div>
                          <div style={{ fontWeight: 800, fontSize: '14px', color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {item.title}
                          </div>
                          <div style={{ fontSize: '12px', color: '#475569', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: '1px' }}>
                            {item.caption}
                          </div>
                          {item.hashtags && (
                            <div style={{ fontSize: '11px', color: '#2563EB', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: '2px' }}>
                              {item.hashtags}
                            </div>
                          )}

                          {/* Crisp Interactive 4-Platform Toggle Chips */}
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginTop: '6px' }}>
                            {PLATFORMS.map((pm) => {
                              const pKey = pm.key;
                              const isSelected = platforms.includes(pKey);
                              const r = results[pKey];
                              const liveUrl =
                                r?.status === 'published' && r?.mode === 'live_api' && r?.remotePostId
                                  ? pKey === 'facebook'
                                    ? `https://www.facebook.com/${r.remotePostId}`
                                    : pKey === 'youtube'
                                      ? `https://youtu.be/${r.remotePostId}`
                                      : null
                                  : null;
                              return (
                                <span
                                  key={pKey}
                                  style={{
                                    padding: '2px 8px',
                                    borderRadius: '99px',
                                    fontSize: '10.5px',
                                    fontWeight: 800,
                                    background: !isSelected
                                      ? '#F8FAFC'
                                      : r?.status === 'published'
                                        ? '#ECFDF5'
                                        : r?.status === 'failed'
                                          ? '#FFF1F2'
                                          : pm.soft,
                                    color: !isSelected
                                      ? '#94A3B8'
                                      : r?.status === 'published'
                                        ? '#047857'
                                        : r?.status === 'failed'
                                          ? '#BE123C'
                                          : pm.color,
                                    border: `1px solid ${
                                      !isSelected
                                        ? '#E2E8F0'
                                        : r?.status === 'published'
                                          ? '#A7F3D0'
                                          : r?.status === 'failed'
                                            ? '#FECDD3'
                                            : `${pm.color}66`
                                    }`,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                  }}
                                >
                                  <button
                                    type="button"
                                    onClick={() => runAction({ action: 'toggle_video_platform', id: item.id, platform: pKey })}
                                    title={r?.message || `Click to ${isSelected ? 'remove' : 'add'} ${pm.name}`}
                                    style={{
                                      background: 'none',
                                      border: 'none',
                                      padding: 0,
                                      color: 'inherit',
                                      font: 'inherit',
                                      cursor: 'pointer',
                                    }}
                                  >
                                    {!isSelected
                                      ? `+ ${pm.short}`
                                      : `${pm.short} ${
                                          r?.status === 'published' && r?.mode !== 'smart_queue'
                                            ? 'LIVE ✓'
                                            : r?.status === 'failed'
                                              ? '✕'
                                              : '•'
                                        }`}
                                  </button>
                                  {liveUrl && (
                                    <a href={liveUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#047857', textDecoration: 'underline' }}>
                                      View ↗
                                    </a>
                                  )}
                                </span>
                              );
                            })}
                          </div>
                          {item.last_error && (
                            <div style={{ marginTop: '5px', padding: '5px 8px', borderRadius: '8px', background: '#FFF1F2', border: '1px solid #FECDD3', color: '#BE123C', fontSize: '11px', fontWeight: 700 }}>
                              ⚠ {item.last_error}
                            </div>
                          )}
                        </div>

                        {/* Clean Row Actions */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', alignItems: 'flex-end' }}>
                          <button
                            type="button"
                            onClick={() => runAction({ action: 'upload_now', id: item.id })}
                            style={primarySmallBtn('#059669', '#fff')}
                          >
                            <Send size={12} /> Post Now
                          </button>
                          <div style={{ display: 'flex', gap: '5px' }}>
                            <button
                              type="button"
                              onClick={() => runAction({ action: 'regenerate_tags', id: item.id })}
                              style={cleanIconBtn}
                              title="Auto-Generate Smart AI Text & Tags from Video"
                            >
                              <Sparkles size={13} color="#E1306C" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingVideo({ ...item, scheduled_at_input: toLocalInputValue(item.scheduled_at) })}
                              style={cleanIconBtn}
                              title="Edit Title, Caption, Tags & Time"
                            >
                              <Edit3 size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() => runAction({ action: 'delete_video', id: item.id })}
                              style={{ ...cleanIconBtn, color: '#BE123C' }}
                              title="Delete Locally & From Facebook/YouTube"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: CLEAN 4 CHANNELS SETUP */}
        {tab === 'accounts' && (
          <div style={{ display: 'grid', gap: '16px' }}>
            {/* Self-Hosted VPS Network Bridge (TikTok VPN & Isolated Browser) */}
            <div style={{ ...whiteCard, borderTop: '3px solid #0F766E' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: 38, height: 38, borderRadius: '10px', background: '#CCFBF1', color: '#0F766E', display: 'grid', placeItems: 'center' }}>
                    <Globe size={19} />
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 800, fontSize: '15px', color: '#0F172A' }}>
                        TikTok Private VPS / VPN Network Bridge
                      </span>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 800,
                          padding: '2px 8px',
                          borderRadius: '999px',
                          background: data?.vpsBridge?.enabled ? '#DCFCE7' : '#F1F5F9',
                          color: data?.vpsBridge?.enabled ? '#166534' : '#475569',
                        }}
                      >
                        {data?.vpsBridge?.enabled ? `CONNECTED (${data.vpsBridge.label})` : 'DIRECT ISP (VPS OFF)'}
                      </span>
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                      India ISP block ke liye apna Singapore/UAE VPS Proxy jodein — server uploads &amp; dedicated Chrome window dono VPS IP se chalenge.
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={vpsBusy === 'browser'}
                  onClick={async () => {
                    setVpsBusy('browser');
                    const res = await fetch('/api/social-autopilot', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        action: 'launch_vps_browser',
                        targetUrl: `${redirectOrigin}/social-autopilot?tab=accounts`,
                      }),
                    });
                    const json = await res.json();
                    setVpsBusy('');
                    showNotice(json.message || json.error || 'Done', !json.ok || json.launched === false);
                  }}
                  style={primarySmallBtn('#0B162C', '#fff')}
                >
                  <ArrowUpRight size={14} />
                  {vpsBusy === 'browser' ? 'Opening...' : 'Open Isolated VPS Browser Window'}
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '10px', marginBottom: '10px' }}>
                <div>
                  <div style={cleanLabel}>
                    VPS Proxy URL {data?.vpsBridge?.hasProxyUrl ? `(Saved: ${data.vpsBridge.maskedUrl})` : '(socks5:// ya http://)'}
                  </div>
                  <input
                    value={vpsProxyInput}
                    onChange={(e) => setVpsProxyInput(e.target.value)}
                    placeholder={data?.vpsBridge?.hasProxyUrl ? data.vpsBridge.maskedUrl : 'socks5://127.0.0.1:1080  or  http://user:pass@VPS_IP:8888'}
                    style={cleanInput}
                  />
                </div>
                <div>
                  <div style={cleanLabel}>VPS Location Label</div>
                  <input
                    value={vpsLabelInput}
                    onChange={(e) => setVpsLabelInput(e.target.value)}
                    placeholder="Singapore VPS"
                    style={cleanInput}
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '10px',
                      border: `1.5px solid ${vpsEnabledInput ? '#0F766E' : '#CBD5E1'}`,
                      background: vpsEnabledInput ? '#F0FDFA' : '#F8FAFC',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      color: '#0F172A',
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={vpsEnabledInput}
                      onChange={(e) => setVpsEnabledInput(e.target.checked)}
                    />
                    Route TikTok API &amp; Uploads via VPS
                  </label>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                <button
                  type="button"
                  disabled={vpsBusy === 'save'}
                  onClick={async () => {
                    setVpsBusy('save');
                    await runAction({
                      action: 'save_vps_bridge',
                      vps_proxy_url: vpsProxyInput,
                      vps_proxy_enabled: vpsEnabledInput,
                      vps_label: vpsLabelInput,
                    });
                    setVpsProxyInput('');
                    setVpsBusy('');
                  }}
                  style={primarySmallBtn('#0F766E', '#fff')}
                >
                  <ShieldCheck size={14} />
                  {vpsBusy === 'save' ? 'Saving...' : 'Save & Connect VPS'}
                </button>
                <button
                  type="button"
                  disabled={vpsBusy === 'test'}
                  onClick={async () => {
                    setVpsBusy('test');
                    const res = await fetch('/api/social-autopilot', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ action: 'test_vps_bridge', vps_proxy_url: vpsProxyInput }),
                    });
                    const json = await res.json();
                    setVpsBusy('');
                    if (json.ok && json.diagnostic) {
                      setVpsDiag(json.diagnostic);
                      showNotice(json.message);
                    } else {
                      showNotice(json.error || 'Diagnostic failed', true);
                    }
                  }}
                  style={outlineSmallBtn}
                >
                  <RefreshCw size={13} />
                  {vpsBusy === 'test' ? 'Testing IPs...' : 'Test Direct vs VPS Network'}
                </button>
                {data?.vpsBridge?.hasProxyUrl && (
                  <button
                    type="button"
                    disabled={vpsBusy === 'clear'}
                    onClick={async () => {
                      setVpsBusy('clear');
                      await runAction({ action: 'save_vps_bridge', clear_proxy: true, vps_proxy_enabled: false });
                      setVpsProxyInput('');
                      setVpsDiag(null);
                      setVpsBusy('');
                    }}
                    style={{ ...outlineSmallBtn, color: '#BE123C', borderColor: '#FECDD3' }}
                  >
                    Disconnect &amp; Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowVpsGuide((s) => !s)}
                  style={{ ...outlineSmallBtn, marginLeft: 'auto' }}
                >
                  {showVpsGuide ? 'Hide Own VPS Setup Guide' : 'Apna Khud Ka VPS Kaise Set Karein? (30s Guide)'}
                </button>
              </div>

              {vpsDiag && (
                <div style={{ marginTop: '12px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '10px' }}>
                  {[vpsDiag.direct, vpsDiag.vps].filter(Boolean).map((item, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '10px',
                        background: item.tiktokApiReachable ? '#F0FDF4' : '#FFF1F2',
                        border: `1px solid ${item.tiktokApiReachable ? '#86EFAC' : '#FECDD3'}`,
                        fontSize: '12px',
                        lineHeight: 1.5,
                      }}
                    >
                      <div style={{ fontWeight: 800, color: '#0F172A' }}>{item.label}</div>
                      <div>Exit IP: <strong>{item.ip || 'Unavailable'}</strong> {item.country ? `• ${item.country}` : ''}</div>
                      <div>
                        TikTok API (<code>open.tiktokapis.com</code>):{' '}
                        <strong style={{ color: item.tiktokApiReachable ? '#15803D' : '#BE123C' }}>
                          {item.tiktokApiReachable ? 'REACHABLE ✓' : 'BLOCKED / UNREACHABLE'}
                        </strong>
                      </div>
                      <div>
                        TikTok Web (<code>www.tiktok.com</code>):{' '}
                        <strong style={{ color: item.tiktokWebReachable ? '#15803D' : '#BE123C' }}>
                          {item.tiktokWebReachable ? 'REACHABLE ✓' : 'BLOCKED / UNREACHABLE'}
                        </strong>
                      </div>
                      {item.error && <div style={{ fontSize: '11px', color: '#9F1239' }}>{item.error}</div>}
                    </div>
                  ))}
                </div>
              )}

              {showVpsGuide && (
                <div style={{ marginTop: '12px', padding: '12px', borderRadius: '10px', background: '#F8FAFC', border: '1px solid #E2E8F0', fontSize: '12px', color: '#334155', lineHeight: 1.6, display: 'grid', gap: '8px' }}>
                  <div>
                    <strong>Important Reality:</strong> Koi bhi website bina foreign server ke khud apna IP India se bahar nahi badal sakti. Apna private VPS proxy banane ke liye koi bhi Singapore / UAE Ubuntu VPS (e.g. DigitalOcean / Vultr / Hostinger ~$4–6/month) lein aur in 2 mein se ek use karein:
                  </div>
                  <div style={{ padding: '8px 10px', borderRadius: '8px', background: '#FFFFFF', border: '1px solid #CBD5E1' }}>
                    <strong>Option A — Zero-Install Instant SSH VPN Tunnel (Recommended):</strong> Windows Terminal mein chalayein, phir upar Proxy URL mein <code>socks5://127.0.0.1:1080</code> daalein:
                    <div style={{ marginTop: '4px', display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                      <code style={{ color: '#0F766E' }}>ssh -D 1080 -N root@YOUR_VPS_IP</code>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText('ssh -D 1080 -N root@YOUR_VPS_IP');
                          showNotice('SSH tunnel command copied!');
                        }}
                        style={{ ...outlineSmallBtn, padding: '2px 8px', fontSize: '11px' }}
                      >
                        Copy
                      </button>
                    </div>
                  </div>
                  <div style={{ padding: '8px 10px', borderRadius: '8px', background: '#FFFFFF', border: '1px solid #CBD5E1' }}>
                    <strong>Option B — Always-On Ubuntu VPS HTTP Proxy (Password Protected):</strong> Apne Singapore/UAE Ubuntu VPS par 1 baar run karein, phir upar <code>http://ajmera:Ajmera2026!@YOUR_VPS_IP:8888</code> save karein:
                    <div style={{ marginTop: '4px', display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                      <code style={{ color: '#0F766E', wordBreak: 'break-all' }}>
                        sudo apt update &amp;&amp; sudo apt install -y tinyproxy &amp;&amp; sudo sed -i &apos;s/^Allow 127.0.0.1/#Allow 127.0.0.1/&apos; /etc/tinyproxy/tinyproxy.conf &amp;&amp; printf &quot;\nBasicAuth ajmera Ajmera2026!\n&quot; | sudo tee -a /etc/tinyproxy/tinyproxy.conf &amp;&amp; sudo systemctl restart tinyproxy
                      </code>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(`sudo apt update && sudo apt install -y tinyproxy && sudo sed -i 's/^Allow 127.0.0.1/#Allow 127.0.0.1/' /etc/tinyproxy/tinyproxy.conf && printf "\\nBasicAuth ajmera Ajmera2026!\\n" | sudo tee -a /etc/tinyproxy/tinyproxy.conf && sudo systemctl restart tinyproxy`);
                          showNotice('Ubuntu proxy setup command copied!');
                        }}
                        style={{ ...outlineSmallBtn, padding: '2px 8px', fontSize: '11px' }}
                      >
                        Copy
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Collapsible Instagram 60-Day OAuth Generator */}
            <div style={whiteCard}>
              <div
                onClick={() => setShowOauthWizard((s) => !s)}
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: 36, height: 36, borderRadius: '10px', background: '#FDF2F8', color: '#E1306C', display: 'grid', placeItems: 'center' }}>
                    <Sparkles size={18} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '14.5px', color: '#0F172A' }}>
                      Need an Instagram 60-Day Access Token? (1-Click Generator)
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748B' }}>
                      Meta App ID + Secret se automatic 60-day token &amp; IG ID fetch karein, ya 1-hr token extend karein
                    </div>
                  </div>
                </div>
                {showOauthWizard ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </div>

              {showOauthWizard && (
                <div style={{ marginTop: '14px', paddingTop: '14px', borderTop: '1px solid #E2E8F0', display: 'grid', gap: '10px' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', padding: '8px 12px', background: '#F8FAFC', borderRadius: '10px', border: '1px solid #E2E8F0', fontSize: '12px' }}>
                    <strong style={{ color: '#475569' }}>Redirect URI:</strong>
                    <code style={{ color: '#059669' }}>{redirectOrigin}/api/social-autopilot/oauth/meta/callback</code>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(`${redirectOrigin}/api/social-autopilot/oauth/meta/callback`);
                        showNotice('Redirect URI copied!');
                      }}
                      style={outlineSmallBtn}
                    >
                      Copy
                    </button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '10px' }}>
                    <input value={metaAppId} onChange={(e) => setMetaAppId(e.target.value)} placeholder="Meta App ID" style={cleanInput} />
                    <input type="password" value={metaAppSecret} onChange={(e) => setMetaAppSecret(e.target.value)} placeholder="Meta App Secret" style={cleanInput} />
                    <button
                      type="button"
                      onClick={async () => {
                        if (!metaAppId.trim() || !metaAppSecret.trim()) {
                          showNotice('Enter Meta App ID & Secret first.', true);
                          return;
                        }
                        const res = await fetch('/api/social-autopilot/oauth/meta/start', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ appId: metaAppId.trim(), appSecret: metaAppSecret.trim() }),
                        });
                        const json = await res.json();
                        if (json.ok && json.authUrl) window.location.href = json.authUrl;
                        else showNotice(json.error || 'OAuth error', true);
                      }}
                      style={primarySmallBtn('#E1306C', '#fff')}
                    >
                      Authorize Instagram &amp; Save Token →
                    </button>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    <input
                      value={metaShortToken}
                      onChange={(e) => setMetaShortToken(e.target.value)}
                      placeholder="Or paste 1-hr EAAG... token from Graph Explorer"
                      style={{ ...cleanInput, flex: 1 }}
                    />
                    <button
                      type="button"
                      onClick={() => runAction({ action: 'exchange_meta_token', shortToken: metaShortToken, appId: metaAppId, appSecret: metaAppSecret })}
                      style={primarySmallBtn('#0B162C', '#fff')}
                    >
                      Extend 60 Days &amp; Link
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Clean 2x2 Grid for Instagram, Facebook, YouTube, TikTok */}
            {metaInspect && (
              <div style={{ ...whiteCard, border: '1.5px solid #1877F2', background: '#F8FAFF' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '15px', color: '#0F172A' }}>
                      Meta Token Diagnostics: {metaInspect.me?.name} (User/App ID: {metaInspect.me?.id})
                    </div>
                    <div style={{ fontSize: '12px', color: '#475569' }}>
                      Permissions:{' '}
                      {(metaInspect.permissions || [])
                        .filter((p) => p.status === 'granted')
                        .map((p) => p.permission)
                        .join(', ') || 'None granted'}
                    </div>
                  </div>
                  <button type="button" onClick={() => setMetaInspect(null)} style={cleanIconBtn}><X size={15} /></button>
                </div>

                {metaInspect.pages?.length > 0 ? (
                  <div style={{ display: 'grid', gap: '8px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 800, color: '#047857' }}>
                      Select Your Uploadable Facebook Page Below (Auto-fills Page ID &amp; Page Access Token):
                    </div>
                    {metaInspect.pages.map((pg) => (
                      <div
                        key={pg.id}
                        style={{
                          padding: '10px 12px',
                          borderRadius: '10px',
                          background: '#FFFFFF',
                          border: '1px solid #BFDBFE',
                          display: 'flex',
                          flexWrap: 'wrap',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '8px',
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 800, fontSize: '13.5px' }}>{pg.name}</div>
                          <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                            Page ID: <strong>{pg.id}</strong> ({pg.category})
                            {pg.instagramUsername ? ` • Linked IG: ${pg.instagramUsername} (${pg.instagramId})` : ''}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            await runAction({ action: 'select_meta_page', pageId: pg.id });
                            setMetaInspect(null);
                          }}
                          style={primarySmallBtn('#1877F2', '#fff')}
                        >
                          Use This Page
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ padding: '10px 12px', borderRadius: '10px', background: '#FFF1F2', border: '1px solid #FECDD3', color: '#9F1239', fontSize: '12.5px', lineHeight: 1.55 }}>
                    <strong>0 Uploadable Facebook Pages Found!</strong> ({metaInspect.accountsError || 'Aapne Personal Account ID ya bina Page permission ke User Token dala hai.'})
                    <br />
                    <strong>Fix karne ke 3 easy steps:</strong>
                    <br />1.{' '}
                    <a href="https://developers.facebook.com/tools/explorer/" target="_blank" rel="noopener noreferrer" style={{ color: '#1877F2', fontWeight: 800 }}>
                      Meta Graph API Explorer
                    </a>{' '}
                    kholen aur right side <strong>Permissions</strong> mein <code>pages_show_list</code>, <code>pages_read_engagement</code>, aur <code>pages_manage_posts</code> add karein.
                    <br />2. <strong>User or Page</strong> dropdown par click karke <strong>Get Page Access Token</strong> chunein aur apna <strong>Facebook Page</strong> select karein (Personal Profile ID <code>6158...</code> par Meta video upload block karta hai).
                    <br />3. Naya token aur upar box mein dikha Page ID yahan paste karke Save karein!
                  </div>
                )}
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(460px, 1fr))', gap: '14px' }}>
              {(data?.accounts || []).map((acct) => {
                const pm = PLATFORM_MAP[acct.platform] || {};
                const draft = accountDrafts[acct.platform] || {};
                return (
                  <div key={acct.platform} style={{ ...whiteCard, borderTop: `3px solid ${pm.color}` }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: '16px', color: '#0F172A' }}>
                          {pm.name} <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>({pm.sub})</span>
                        </div>
                        <div style={{ fontSize: '11.5px', color: acct.has_token ? '#059669' : '#64748B', fontWeight: 600 }}>
                          {acct.has_token ? `Token Saved (${acct.masked_token})` : 'Ready with Handle / ID'}
                        </div>
                      </div>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={Boolean(draft.is_enabled)}
                          onChange={(e) =>
                            setAccountDrafts((p) => ({
                              ...p,
                              [acct.platform]: { ...p[acct.platform], is_enabled: e.target.checked },
                            }))
                          }
                        />
                        Enabled
                      </label>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
                      <div>
                        <div style={cleanLabel}>Account Handle</div>
                        <input
                          value={draft.account_handle || ''}
                          onChange={(e) =>
                            setAccountDrafts((p) => ({
                              ...p,
                              [acct.platform]: { ...p[acct.platform], account_handle: e.target.value },
                            }))
                          }
                          placeholder="@handle"
                          style={cleanInput}
                        />
                      </div>
                      <div>
                        <div style={cleanLabel}>{pm.idLabel}</div>
                        <input
                          value={draft.account_id || ''}
                          onChange={(e) =>
                            setAccountDrafts((p) => ({
                              ...p,
                              [acct.platform]: { ...p[acct.platform], account_id: e.target.value },
                            }))
                          }
                          placeholder="Numeric / Channel ID"
                          style={cleanInput}
                        />
                      </div>
                    </div>

                    <div style={{ marginBottom: '8px' }}>
                      <div style={cleanLabel}>Dispatch Mode</div>
                      <select
                        value={draft.upload_mode || 'smart_queue'}
                        onChange={(e) =>
                          setAccountDrafts((p) => ({
                            ...p,
                            [acct.platform]: { ...p[acct.platform], upload_mode: e.target.value },
                          }))
                        }
                        style={cleanInput}
                      >
                        <option value="smart_queue">Smart Agent Queue (Instant Verification)</option>
                        <option value="live_api">Live Official API (With OAuth Token)</option>
                        <option value="webhook_relay">Webhook URL (Make / n8n / Zapier)</option>
                      </select>
                    </div>

                    <div style={{ marginBottom: '10px' }}>
                      <div style={cleanLabel}>Access Token {acct.has_token ? `(Saved: ${acct.masked_token})` : '(Optional)'}</div>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <input
                          type={draft.showToken ? 'text' : 'password'}
                          value={draft.access_token || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setAccountDrafts((p) => {
                              const curr = p[acct.platform] || {};
                              const nextMode = val.trim().length > 10 && (!curr.upload_mode || curr.upload_mode === 'smart_queue') ? 'live_api' : curr.upload_mode;
                              return {
                                ...p,
                                [acct.platform]: { ...curr, access_token: val, upload_mode: nextMode },
                              };
                            });
                          }}
                          placeholder={acct.has_token ? acct.masked_token : 'Paste OAuth / Graph Token'}
                          style={{ ...cleanInput, flex: 1 }}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setAccountDrafts((p) => ({
                              ...p,
                              [acct.platform]: { ...p[acct.platform], showToken: !p[acct.platform]?.showToken },
                            }))
                          }
                          style={cleanIconBtn}
                        >
                          {draft.showToken ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      </div>
                    </div>

                    {draft.upload_mode === 'webhook_relay' && (
                      <div style={{ marginBottom: '10px' }}>
                        <div style={cleanLabel}>Webhook URL</div>
                        <input
                          value={draft.webhook_url || ''}
                          onChange={(e) =>
                            setAccountDrafts((p) => ({
                              ...p,
                              [acct.platform]: { ...p[acct.platform], webhook_url: e.target.value },
                            }))
                          }
                          placeholder="https://hook.make.com/..."
                          style={cleanInput}
                        />
                      </div>
                    )}

                    {acct.platform === 'tiktok' && (
                      <div style={{ marginBottom: '10px', padding: '10px 12px', borderRadius: '10px', background: '#F0FDFA', border: '1px solid #99F6E4', display: 'grid', gap: '8px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <div style={{ fontSize: '12px', fontWeight: 800, color: '#0F172A' }}>
                            1-Click TikTok OAuth Connect (App Key Pre-Configured)
                          </div>
                          <span style={{ fontSize: '10.5px', fontWeight: 700, padding: '2px 7px', borderRadius: '999px', background: '#CCFBF1', color: '#0F766E' }}>
                            {acct.has_refresh_token ? '365-Day Auto-Refresh ON ✓' : 'Auto Token + Open ID'}
                          </span>
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px', fontSize: '11px', color: '#334155' }}>
                          <strong>Redirect URI:</strong>
                          <code style={{ background: '#FFFFFF', padding: '2px 6px', borderRadius: '6px', border: '1px solid #CBD5E1', color: '#0F766E', wordBreak: 'break-all' }}>
                            {redirectOrigin}/api/social-autopilot/oauth/tiktok/callback
                          </code>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(`${redirectOrigin}/api/social-autopilot/oauth/tiktok/callback`);
                              showNotice('TikTok Redirect URI copied!');
                            }}
                            style={{ ...outlineSmallBtn, padding: '3px 8px', fontSize: '11px' }}
                          >
                            Copy
                          </button>
                        </div>
                        <div style={{ fontSize: '11px', color: '#475569', lineHeight: 1.45 }}>
                          <strong>Good News:</strong> <code>open.tiktokapis.com</code> aapke Wi-Fi se direct chalta hai (API upload &amp; 365-day refresh bina VPN chalta hai)! Sirf <strong>1-time TikTok Login</strong> ke liye apne Phone/PC par VPN ON karke link kholen, ya VPS Browser use karein:
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                          <button
                            type="button"
                            disabled={tiktokOauthBusy}
                            onClick={async () => {
                              setTiktokOauthBusy(true);
                              try {
                                const res = await fetch('/api/social-autopilot/oauth/tiktok/start', {
                                  method: 'POST',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({}),
                                });
                                const json = await res.json();
                                if (json.ok && json.authUrl) {
                                  window.location.href = json.authUrl;
                                } else {
                                  showNotice(json.error || 'Could not start TikTok OAuth', true);
                                  setTiktokOauthBusy(false);
                                }
                              } catch (err) {
                                showNotice(err?.message || 'Network error starting TikTok OAuth', true);
                                setTiktokOauthBusy(false);
                              }
                            }}
                            style={{ ...primarySmallBtn('#0F766E', '#fff'), flex: '1 1 180px', justifyContent: 'center', padding: '9px 10px' }}
                          >
                            {tiktokOauthBusy ? 'Opening TikTok Login...' : 'Authorize TikTok & Save Token →'}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              const res = await fetch('/api/social-autopilot/oauth/tiktok/start', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({}),
                              });
                              const json = await res.json();
                              if (json.ok && json.authUrl) {
                                navigator.clipboard?.writeText(json.authUrl);
                                showNotice('TikTok Auth URL copied! Phone/VPN browser mein open karke redirect URL niche paste karein.');
                              } else {
                                showNotice(json.error || 'Could not copy auth URL', true);
                              }
                            }}
                            style={{ ...outlineSmallBtn, padding: '9px 10px' }}
                            title="Copy login URL to open on a VPN Phone / another VPN browser"
                          >
                            Copy Auth URL (For Phone VPN)
                          </button>
                          <button
                            type="button"
                            disabled={vpsBusy === 'tt_browser'}
                            onClick={async () => {
                              setVpsBusy('tt_browser');
                              try {
                                const startRes = await fetch('/api/social-autopilot/oauth/tiktok/start', {
                                  method: 'POST',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({}),
                                });
                                const startJson = await startRes.json();
                                const target = startJson.ok && startJson.authUrl ? startJson.authUrl : `${redirectOrigin}/social-autopilot?tab=accounts`;
                                const res = await fetch('/api/social-autopilot', {
                                  method: 'POST',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({ action: 'launch_vps_browser', targetUrl: target }),
                                });
                                const json = await res.json();
                                showNotice(json.message || json.error || 'Launched', !json.ok || json.launched === false);
                              } catch (err) {
                                showNotice(err?.message || 'Could not launch VPS browser', true);
                              }
                              setVpsBusy('');
                            }}
                            style={{ ...outlineSmallBtn, padding: '9px 10px' }}
                            title="Opens TikTok login inside an isolated Chrome window connected to your VPS Proxy"
                          >
                            {vpsBusy === 'tt_browser' ? 'Launching...' : 'Open in VPS Browser ↗'}
                          </button>
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '2px' }}>
                          <input
                            value={tiktokCodeInput}
                            onChange={(e) => setTiktokCodeInput(e.target.value)}
                            placeholder={`Phone/VPN login ke baad mila Redirect URL (${redirectOrigin}/...?code=...) ya code paste karein`}
                            style={{ ...cleanInput, flex: '1 1 220px', fontSize: '11.5px', padding: '7px 10px' }}
                          />
                          <button
                            type="button"
                            disabled={vpsBusy === 'tt_code'}
                            onClick={async () => {
                              if (!tiktokCodeInput.trim()) {
                                showNotice('Pehle redirect URL ya code paste karein.', true);
                                return;
                              }
                              setVpsBusy('tt_code');
                              const res = await runAction({
                                action: 'exchange_tiktok_code',
                                codeOrUrl: tiktokCodeInput.trim(),
                                origin: redirectOrigin,
                              });
                              if (res?.ok) setTiktokCodeInput('');
                              setVpsBusy('');
                            }}
                            style={{ ...primarySmallBtn('#0B162C', '#fff'), padding: '7px 11px', fontSize: '11.5px' }}
                          >
                            {vpsBusy === 'tt_code' ? 'Exchanging...' : 'Save 365-Day Token'}
                          </button>
                        </div>
                      </div>
                    )}

                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        type="button"
                        disabled={savingPlatform === acct.platform}
                        onClick={async () => {
                          setSavingPlatform(acct.platform);
                          await runAction({
                            action: 'save_account',
                            platform: acct.platform,
                            account_handle: draft.account_handle,
                            account_id: draft.account_id,
                            access_token: draft.access_token,
                            webhook_url: draft.webhook_url,
                            is_enabled: draft.is_enabled,
                            upload_mode: draft.upload_mode,
                          });
                          setSavingPlatform('');
                        }}
                        style={{ ...primarySmallBtn(pm.color, '#fff'), flex: 1, justifyContent: 'center', padding: '10px' }}
                      >
                        {savingPlatform === acct.platform ? 'Saving...' : `Save ${pm.name}`}
                      </button>
                      {(acct.platform === 'instagram' || acct.platform === 'facebook') && acct.has_token && (
                        <>
                          <button
                            type="button"
                            disabled={inspectBusy}
                            onClick={async () => {
                              setInspectBusy(true);
                              const res = await fetch('/api/social-autopilot', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ action: 'inspect_meta_token', platform: acct.platform }),
                              });
                              const json = await res.json();
                              setInspectBusy(false);
                              if (!json.ok) showNotice(json.error || 'Could not inspect token', true);
                              else {
                                setMetaInspect(json.inspect);
                                showNotice(json.message);
                              }
                            }}
                            style={outlineSmallBtn}
                          >
                            {inspectBusy ? 'Checking...' : 'Find Page IDs'}
                          </button>
                          <button type="button" onClick={() => runAction({ action: 'verify_meta_token', platform: acct.platform })} style={outlineSmallBtn}>
                            Verify
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Public HTTPS Base URL Row */}
            <div style={{ ...whiteCard, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
              <div style={{ fontSize: '12.5px', color: '#475569' }}>
                <strong>Public HTTPS Origin (For Live Meta/TikTok Pulls):</strong> Enter your HTTPS domain or tunnel URL if uploading local files via Meta Cloud.
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input value={publicBaseUrl} onChange={(e) => setPublicBaseUrl(e.target.value)} placeholder={PRODUCTION_SITE_URL} style={{ ...cleanInput, width: '240px' }} />
                <button
                  type="button"
                  onClick={() => runAction({ action: 'update_global_settings', autopilot_enabled: stats.autopilotEnabled, public_base_url: publicBaseUrl })}
                  style={primarySmallBtn('#0B162C', '#fff')}
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: CLEAN LOGS TABLE */}
        {tab === 'logs' && (
          <div style={whiteCard}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 800 }}>Publish History Across 4 Platforms</h2>
              <button type="button" onClick={() => runAction({ action: 'tick', ignorePause: true })} style={outlineSmallBtn}>
                <RefreshCw size={13} /> Refresh
              </button>
            </div>
            {(data?.logs || []).length === 0 ? (
              <div style={{ padding: '32px', textAlign: 'center', color: '#64748B' }}>No uploads executed yet.</div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
                  <thead>
                    <tr style={{ textAlign: 'left', color: '#64748B', borderBottom: '1px solid #E2E8F0' }}>
                      <th style={{ padding: '9px 8px' }}>Time</th>
                      <th style={{ padding: '9px 8px' }}>Video</th>
                      <th style={{ padding: '9px 8px' }}>Platform</th>
                      <th style={{ padding: '9px 8px' }}>Handle</th>
                      <th style={{ padding: '9px 8px' }}>Status</th>
                      <th style={{ padding: '9px 8px' }}>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data?.logs || []).map((log) => (
                      <tr key={log.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                        <td style={{ padding: '9px 8px', whiteSpace: 'nowrap', color: '#64748B' }}>{formatDateShort(log.created_at)}</td>
                        <td style={{ padding: '9px 8px', fontWeight: 700 }}>{log.video_title}</td>
                        <td style={{ padding: '9px 8px', fontWeight: 800, textTransform: 'uppercase', color: PLATFORM_MAP[log.platform]?.color || '#0F172A' }}>{log.platform}</td>
                        <td style={{ padding: '9px 8px' }}>{log.account_handle}</td>
                        <td style={{ padding: '9px 8px' }}><CleanStatusBadge status={log.status} /></td>
                        <td style={{ padding: '9px 8px', color: '#475569' }}>{log.message}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Selective Reels Picker Modal */}
      {showReelPicker && (
        <div className="modal-backdrop" onClick={() => setShowReelPicker(false)}>
          <div style={cleanModal} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800 }}>Pick Specific Catalog Reels ({selectedReelIds.length} Selected)</h3>
              <button type="button" onClick={() => setShowReelPicker(false)} style={cleanIconBtn}><X size={16} /></button>
            </div>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
              <button type="button" onClick={() => setSelectedReelIds(libraryReels.slice(0, 5).map((r) => r.id))} style={outlineSmallBtn}>Top 5</button>
              <button type="button" onClick={() => setSelectedReelIds(libraryReels.map((r) => r.id))} style={outlineSmallBtn}>Select All ({libraryReels.length})</button>
              <button type="button" onClick={() => setSelectedReelIds([])} style={outlineSmallBtn}>Clear</button>
            </div>
            <div style={{ maxHeight: '52vh', overflowY: 'auto', overflowX: 'hidden', display: 'grid', gap: '6px', marginBottom: '12px' }}>
              {libraryReels.map((r) => {
                const picked = selectedReelIds.includes(r.id);
                return (
                  <label
                    key={r.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      width: '100%',
                      minWidth: 0,
                      boxSizing: 'border-box',
                      padding: '8px 10px',
                      borderRadius: '10px',
                      border: picked ? '1.5px solid #0B162C' : '1px solid #E2E8F0',
                      background: picked ? '#F8FAFC' : '#fff',
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={picked}
                      onChange={() =>
                        setSelectedReelIds((p) => (p.includes(r.id) ? p.filter((x) => x !== r.id) : [...p, r.id]))
                      }
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: '13px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.title}</div>
                      <div style={{ fontSize: '11px', color: '#64748B' }}>{r.category_tag} • {r.price_label || 'Wholesale'}</div>
                    </div>
                  </label>
                );
              })}
            </div>
            <button
              type="button"
              disabled={selectedReelIds.length === 0}
              onClick={importSelectedReels}
              style={{ ...primarySmallBtn('#0B162C', '#fff'), width: '100%', justifyContent: 'center', padding: '11px' }}
            >
              Add {selectedReelIds.length} Selected Video(s) to Queue
            </button>
          </div>
        </div>
      )}

      {/* Paste Video URL Modal */}
      {showUrlModal && (
        <div className="modal-backdrop" onClick={() => setShowUrlModal(false)}>
          <div style={cleanModal} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800 }}>Add Videos by URL</h3>
              <button type="button" onClick={() => setShowUrlModal(false)} style={cleanIconBtn}><X size={16} /></button>
            </div>
            <textarea
              rows={5}
              value={urlText}
              onChange={(e) => setUrlText(e.target.value)}
              placeholder="https://example.com/saree.mp4 | Saree New Lot&#10;https://example.com/kurti.mp4 | Festive Kurti"
              style={{ ...cleanInput, fontFamily: 'monospace', marginBottom: '10px' }}
            />
            <button type="button" onClick={addSelectedUrls} style={{ ...primarySmallBtn('#0B162C', '#fff'), width: '100%', justifyContent: 'center', padding: '11px' }}>
              <Plus size={14} /> Add Video URLs
            </button>
          </div>
        </div>
      )}

      {/* Video Preview Modal */}
      {previewVideo && (
        <div className="modal-backdrop" onClick={() => setPreviewVideo(null)}>
          <div style={cleanModal} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800 }}>{previewVideo.title}</h3>
              <button type="button" onClick={() => setPreviewVideo(null)} style={cleanIconBtn}><X size={16} /></button>
            </div>
            {previewVideo.media_source === 'local_upload' ? (
              <video src={previewVideo.media_url} controls autoPlay style={{ width: '100%', maxHeight: '62vh', borderRadius: '10px', background: '#000' }} />
            ) : (
              <a href={previewVideo.media_url} target="_blank" rel="noopener noreferrer" style={{ color: '#0B162C', wordBreak: 'break-all', fontWeight: 700 }}>
                Open Source Link: {previewVideo.media_url}
              </a>
            )}
          </div>
        </div>
      )}

      {/* Edit Video Slot Modal */}
      {editingVideo && (
        <div className="modal-backdrop" onClick={() => setEditingVideo(null)}>
          <div style={cleanModal} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800 }}>Edit Slot #{editingVideo.slot_order}</h3>
              <button type="button" onClick={() => setEditingVideo(null)} style={cleanIconBtn}><X size={16} /></button>
            </div>
            <div style={{ display: 'grid', gap: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#64748B' }}>Title, Caption &amp; Hashtags</span>
                <button
                  type="button"
                  onClick={() => {
                    const ai = generateClientAiMeta(editingVideo.title || editingVideo.file_name, editingVideo.category_tag, 30);
                    setEditingVideo((p) => ({ ...p, title: ai.title, caption: ai.caption, hashtags: ai.hashtags }));
                  }}
                  style={outlineSmallBtn}
                >
                  <Sparkles size={12} color="#E1306C" /> Auto-Generate AI Text &amp; Tags
                </button>
              </div>
              <input value={editingVideo.title} onChange={(e) => setEditingVideo((p) => ({ ...p, title: e.target.value }))} placeholder="Video Title" style={cleanInput} />
              <textarea rows={3} value={editingVideo.caption || ''} onChange={(e) => setEditingVideo((p) => ({ ...p, caption: e.target.value }))} placeholder="Caption" style={cleanInput} />
              <input value={editingVideo.hashtags || ''} onChange={(e) => setEditingVideo((p) => ({ ...p, hashtags: e.target.value }))} placeholder="#Hashtags" style={cleanInput} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <input
                  type="datetime-local"
                  value={editingVideo.scheduled_at_input || ''}
                  onChange={(e) => setEditingVideo((p) => ({ ...p, scheduled_at_input: e.target.value }))}
                  style={cleanInput}
                />
                <select value={editingVideo.status} onChange={(e) => setEditingVideo((p) => ({ ...p, status: e.target.value }))} style={cleanInput}>
                  <option value="scheduled">Scheduled</option>
                  <option value="draft">Draft</option>
                  <option value="paused">Paused</option>
                  <option value="published">Published</option>
                </select>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await runAction({
                    action: 'update_video',
                    id: editingVideo.id,
                    title: editingVideo.title,
                    caption: editingVideo.caption,
                    hashtags: editingVideo.hashtags,
                    category_tag: editingVideo.category_tag,
                    target_platforms: editingVideo.target_platforms,
                    scheduled_at: editingVideo.scheduled_at_input ? new Date(editingVideo.scheduled_at_input).toISOString() : null,
                    status: editingVideo.status,
                  });
                  setEditingVideo(null);
                }}
                style={{ ...primarySmallBtn('#0B162C', '#fff'), width: '100%', justifyContent: 'center', padding: '11px' }}
              >
                Save Slot Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatTile({ title, value, sub, accent, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        ...whiteCard,
        padding: '14px 16px',
        cursor: onClick ? 'pointer' : 'default',
        borderLeft: `4px solid ${accent}`,
      }}
    >
      <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>{title}</div>
      <div style={{ fontSize: '24px', fontWeight: 900, color: '#0F172A', margin: '2px 0' }}>{value}</div>
      <div style={{ fontSize: '11.5px', color: '#64748B' }}>{sub}</div>
    </div>
  );
}

function CleanStatusBadge({ status }) {
  const map = {
    scheduled: { label: 'Scheduled', bg: '#FEF3C7', color: '#B45309' },
    uploading: { label: 'Uploading', bg: '#DBEAFE', color: '#1D4ED8' },
    published: { label: 'Published', bg: '#D1FAE5', color: '#047857' },
    partial: { label: 'Partial', bg: '#FFEDD5', color: '#C2410C' },
    failed: { label: 'Failed', bg: '#FFE4E6', color: '#BE123C' },
    draft: { label: 'Draft', bg: '#F1F5F9', color: '#475569' },
    paused: { label: 'Paused', bg: '#F1F5F9', color: '#475569' },
  };
  const s = map[status] || { label: String(status || '').toUpperCase(), bg: '#F1F5F9', color: '#334155' };
  return (
    <span style={{ padding: '2px 8px', borderRadius: '99px', fontSize: '10.5px', fontWeight: 800, background: s.bg, color: s.color }}>
      {s.label}
    </span>
  );
}

const whiteCard = {
  background: '#FFFFFF',
  border: '1px solid #E2E8F0',
  borderRadius: '16px',
  padding: '18px',
  boxShadow: '0 2px 10px rgba(15, 23, 42, 0.04)',
};

const cleanLabel = { fontSize: '11.5px', fontWeight: 700, color: '#475569', marginBottom: '5px' };

const cleanInput = {
  width: '100%',
  padding: '8px 10px',
  borderRadius: '10px',
  border: '1px solid #CBD5E1',
  background: '#FFFFFF',
  color: '#0F172A',
  fontSize: '13px',
  boxSizing: 'border-box',
};

const topBtn = (bg, color) => ({
  background: bg,
  color,
  border: 'none',
  borderRadius: '9px',
  padding: '7px 12px',
  fontSize: '12px',
  fontWeight: 700,
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '5px',
});

const primarySmallBtn = (bg, color) => ({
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

const outlineSmallBtn = {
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

const cleanIconBtn = {
  background: '#F8FAFC',
  color: '#475569',
  border: '1px solid #E2E8F0',
  borderRadius: '8px',
  padding: '6px',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const linkBtn = {
  background: 'none',
  border: 'none',
  color: '#0B162C',
  fontWeight: 800,
  fontSize: '12px',
  cursor: 'pointer',
};

const cleanModal = {
  background: '#FFFFFF',
  borderRadius: '16px',
  padding: '20px',
  width: 'min(520px, 92vw)',
  color: '#0F172A',
  boxShadow: '0 24px 48px rgba(15, 23, 42, 0.25)',
};
