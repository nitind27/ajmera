'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import {
  Phone,
  Search,
  ChevronDown,
  Menu,
  X,
  Building2,
  Sparkles,
  ShoppingBag,
  ArrowRight,
  Database,
  Globe,
  ShieldCheck,
} from 'lucide-react';
import { BRAND, CURRENCIES, LANGUAGES, NAV_MEGA_CATEGORIES, formatMoney } from '@/lib/siteData';
import { useUi } from './UiContext';

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const { currency, changeCurrency, lang, changeLang, setCartOpen, cartSummary, siteSettings } = useUi();

  const announcementText = siteSettings?.announcement_text || BRAND.announcement;
  const displayPhone = siteSettings?.brand_phone_display || BRAND.phoneDisplay;
  const displayPhoneHref = siteSettings?.brand_phone_display
    ? `tel:${siteSettings.brand_phone_display.replace(/[^+\d]/g, '')}`
    : BRAND.phoneHref;

  const [scrolled, setScrolled] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const [stickySearchOpen, setStickySearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openUtilMenu, setOpenUtilMenu] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      setScrolled((prev) => {
        if (y > 140) return true;
        if (y < 60) return false;
        return prev;
      });
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.round((y / docHeight) * 100)) : 0;
      setScrollPct(pct);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setShowSuggestions(false);
    setStickySearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    const q = searchTerm.trim();
    if (q.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/products?q=${encodeURIComponent(q)}&limit=5`);
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data.products || []);
          setShowSuggestions(true);
        }
      } catch {
        // Ignore transient network errors
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setShowSuggestions(false);
    setStickySearchOpen(false);
    router.push(`/search?q=${encodeURIComponent(searchTerm.trim())}`);
  };

  return (
    <>
      <div className="top-utility">
        <div className="container top-utility-inner">
          <div className="marquee-wrap" aria-label="Company announcement">
            <div className="marquee-track">
              <span>{announcementText}</span>
              <span>{announcementText}</span>
            </div>
          </div>
          <div className="utility-links">
            <select
              aria-label="Select regional language"
              className="currency-select"
              value={lang}
              onChange={(e) => changeLang(e.target.value)}
            >
              {Object.values(LANGUAGES).map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
            <select
              aria-label="Display currency"
              className="currency-select"
              value={currency}
              onChange={(e) => changeCurrency(e.target.value)}
            >
              {Object.values(CURRENCIES).map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
            <a href={displayPhoneHref}>
              <Phone size={13} />
              {displayPhone}
            </a>

            <div className={`utility-drop-wrap ${openUtilMenu === 'trade' ? 'open' : ''}`}>
              <button
                type="button"
                className="utility-drop-btn"
                onClick={() => setOpenUtilMenu((p) => (p === 'trade' ? null : 'trade'))}
              >
                <Globe size={13} />
                Trade Services
                <ChevronDown size={12} />
              </button>
              <div className="utility-drop-menu" onClick={() => setOpenUtilMenu(null)}>
                <Link href="/reels"><span style={{ color: '#f9a8d4' }}>Instagram Reels &amp; Lookbook</span><span className="utility-drop-tag">Live</span></Link>
                <Link href="/global-buyers"><span style={{ color: '#7dd3fc' }}>Global Buyer Finder &amp; Auto Call</span><span className="utility-drop-tag">Int&apos;l</span></Link>
                <Link href="/track-order"><span>Track Dispatch / LR</span><span className="utility-drop-tag">Live</span></Link>
                <Link href="/stores"><span>250+ Showrooms</span><span className="utility-drop-tag">Stores</span></Link>
                <Link href="/video-call"><span>Book Video Call</span><span className="utility-drop-tag">Slot</span></Link>
                <Link href="/sample-kit"><span>₹999 Sample Kit</span><span className="utility-drop-tag">Trial</span></Link>
                <Link href="/catalog-builder"><span>PDF Catalog Builder</span><span className="utility-drop-tag">Share</span></Link>
                <Link href="/buyer-account"><span>Buyer Account Login</span><span className="utility-drop-tag">B2B</span></Link>
              </div>
            </div>

            <div className={`utility-drop-wrap ${openUtilMenu === 'erp' ? 'open' : ''}`}>
              <button
                type="button"
                className="utility-drop-btn erp-pill"
                onClick={() => setOpenUtilMenu((p) => (p === 'erp' ? null : 'erp'))}
              >
                <Sparkles size={13} />
                ERP &amp; Portals
                <ChevronDown size={12} />
              </button>
              <div className="utility-drop-menu" onClick={() => setOpenUtilMenu(null)}>
                <Link href="/call-center" target="_blank" rel="noopener noreferrer">
                  <span style={{ color: '#93c5fd', fontWeight: 700 }}>Multi-PC Call Desk (12 Seats)</span>
                  <span className="utility-drop-tag">New Tab ↗</span>
                </Link>
                <Link href="/social-autopilot" target="_blank" rel="noopener noreferrer">
                  <span style={{ color: '#f9a8d4', fontWeight: 700 }}>AI Social Video Autopilot (100x)</span>
                  <span className="utility-drop-tag">New Tab ↗</span>
                </Link>
                <Link href="/erp-billing" target="_blank" rel="noopener noreferrer">
                  <span style={{ color: '#6ee7b7' }}>ERP &amp; POS Billing</span>
                  <span className="utility-drop-tag">New Tab ↗</span>
                </Link>
                <Link href="/staff-erp" target="_blank" rel="noopener noreferrer">
                  <span style={{ color: '#fde68a' }}>Staff HR &amp; Payroll</span>
                  <span className="utility-drop-tag">New Tab ↗</span>
                </Link>
                <Link href="/export-erp" target="_blank" rel="noopener noreferrer">
                  <span style={{ color: '#7dd3fc' }}>Global Export ERP</span>
                  <span className="utility-drop-tag">New Tab ↗</span>
                </Link>
                <Link href="/kids-franchise" target="_blank" rel="noopener noreferrer">
                  <span>Little Wings Kids Franchise</span>
                  <span className="utility-drop-tag">New Tab ↗</span>
                </Link>
                <Link href="/founder" target="_blank" rel="noopener noreferrer">
                  <span>Founder Portfolio</span>
                  <span className="utility-drop-tag">New Tab ↗</span>
                </Link>
              </div>
            </div>

            <Link
              href="/call-center"
              target="_blank"
              rel="noopener noreferrer"
              className="utility-admin-pill"
              style={{ background: 'linear-gradient(135deg, #047857, #065f46)', color: '#fff' }}
              title="Open Multi-PC Shared Number Cloud Call Center in New Tab"
            >
              <Phone size={13} />
              Call Desk
            </Link>
            <Link
              href="/social-autopilot"
              target="_blank"
              rel="noopener noreferrer"
              className="utility-admin-pill"
              style={{ background: 'linear-gradient(135deg, #be123c, #9f1239)', color: '#fff' }}
              title="Open AI Social Video Autopilot Agent in New Tab"
            >
              <Sparkles size={13} />
              Social Agent
            </Link>
            <Link
              href="/admin"
              target="_blank"
              rel="noopener noreferrer"
              className="utility-admin-pill"
              title="Full-Website Master Admin Panel"
            >
              <Database size={13} />
              Admin
            </Link>
          </div>
        </div>
      </div>

      <header className={`site-header ${scrolled ? 'scrolled' : ''}`}>
        {/* Full Header Row (visible at top of page) */}
        <div className="container main-header-row header-expandable">
          <Link href="/" className="brand-logo">
            <img src={BRAND.logo} alt="Ajmera Fashion Limited Logo" />
            <div className="brand-meta">
              <strong>Ajmera Fashion</strong>
              <span>{BRAND.taglineHindi} • {BRAND.cin}</span>
            </div>
          </Link>

          <div className="header-search">
            <form className="search-box" onSubmit={handleSearchSubmit}>
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                placeholder="Search SKU, Saree, Lehenga, Kurti, Fabric..."
                aria-label="Search wholesale catalog"
              />
              <button type="submit" className="search-submit-btn">
                <Search size={14} />
                <span>Search</span>
              </button>
            </form>

            {showSuggestions && suggestions.length > 0 && (
              <div className="search-suggestions">
                {suggestions.map((item) => (
                  <Link
                    key={item.id}
                    href={`/products/${item.slug}`}
                    className="search-suggestion-item"
                    onClick={() => setShowSuggestions(false)}
                  >
                    <img src={item.image_url} alt={item.title} />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '13.5px' }}>{item.title}</div>
                      <div style={{ fontSize: '12px', color: 'var(--crimson)' }}>
                        {formatMoney(item.unit_price_inr, currency)} / Pc • {item.moq}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="header-cta-group">
            <Link
              href="/shop"
              className="pill-cta"
              style={{ background: 'linear-gradient(135deg, #d4a24c, #b58024)', color: '#091326' }}
            >
              <ShoppingBag size={14} />
              Shop Online
            </Link>
            <Link href="/products" className="pill-cta pill-navy">
              <Sparkles size={14} />
              Wholesale
            </Link>
            <Link href="/franchise" className="pill-cta pill-burgundy">
              <Building2 size={14} />
              Franchise
            </Link>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="cart-trigger-btn"
              aria-label="Open B2B Quote Cart"
            >
              <ShoppingBag size={15} />
              <span>Quote Cart</span>
              <span className="cart-badge-count">{cartSummary.totalSets}</span>
            </button>
          </div>

          <button
            type="button"
            className="mobile-menu-toggle"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>
        </div>

        {/* Full Mega Navigation Bar (visible at top of page) */}
        <nav className="mega-navbar" aria-label="Primary categories">
          <div className="container">
            <ul className="mega-nav-list">
              {NAV_MEGA_CATEGORIES.map((cat) => {
                const isActive = pathname === `/category/${cat.slug}`;
                return (
                  <li key={cat.slug} className="mega-nav-item">
                    <Link
                      href={`/category/${cat.slug}`}
                      className={`mega-nav-link ${isActive ? 'active' : ''}`}
                    >
                      <span>{cat.name}</span>
                      {cat.sublinks.length > 0 && <ChevronDown size={13} />}
                    </Link>

                    {cat.sublinks.length > 0 && (
                      <div className="mega-dropdown">
                        <div className="mega-dropdown-title">Explore {cat.name}</div>
                        {cat.sublinks.map((sub) => (
                          <Link
                            key={sub.slug}
                            href={`/category/${cat.slug}?sub=${encodeURIComponent(sub.slug)}`}
                          >
                            <span>{sub.name}</span>
                            <ArrowRight size={13} />
                          </Link>
                        ))}
                        <Link
                          href={`/category/${cat.slug}`}
                          style={{
                            marginTop: '6px',
                            background: 'var(--royal-soft)',
                            color: 'var(--royal)',
                            fontWeight: 700,
                          }}
                        >
                          <span>View All {cat.name}</span>
                          <ArrowRight size={13} />
                        </Link>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>

        {/* Unique Morphing Compact Glassmorphic Bar (ONLY shown on scroll!) */}
        <div className="container sticky-compact-bar">
          <Link href="/" className="sticky-brand">
            <img src={BRAND.logo} alt="Ajmera Fashion" />
            <span>Ajmera Fashion</span>
          </Link>

          <div className="sticky-cat-strip">
            <Link
              href="/shop"
              className={`sticky-cat-link ${pathname === '/shop' ? 'active' : ''}`}
              style={{ color: '#fde68a', fontWeight: 700 }}
            >
              Shop Online
            </Link>
            <Link href="/products" className={`sticky-cat-link ${pathname === '/products' ? 'active' : ''}`}>
              All Catalog
            </Link>
            {NAV_MEGA_CATEGORIES.slice(0, 5).map((cat) => (
              <Link
                key={cat.slug}
                href={`/category/${cat.slug}`}
                className={`sticky-cat-link ${pathname === `/category/${cat.slug}` ? 'active' : ''}`}
              >
                {cat.name}
              </Link>
            ))}
            <Link href="/franchise" className={`sticky-cat-link ${pathname === '/franchise' ? 'active' : ''}`}>
              Franchise
            </Link>
            <Link href="/founder" target="_blank" rel="noopener noreferrer" className="sticky-cat-link">
              Founder
            </Link>
          </div>

          <div className="sticky-actions">
            <button
              type="button"
              className="sticky-search-toggle"
              onClick={() => setStickySearchOpen((s) => !s)}
              aria-label="Toggle quick search"
            >
              {stickySearchOpen ? <X size={16} /> : <Search size={16} />}
            </button>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="cart-trigger-btn"
              style={{ padding: '7px 13px', fontSize: '12.5px' }}
              aria-label="Open Quote Cart"
            >
              <ShoppingBag size={14} />
              <span>Cart</span>
              <span className="cart-badge-count">{cartSummary.totalSets}</span>
            </button>
            <button
              type="button"
              className="mobile-menu-toggle"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              style={{ width: '36px', height: '36px' }}
            >
              <Menu size={18} />
            </button>
          </div>
        </div>

        {/* Inline Dropdown Search when toggled in sticky scroll mode */}
        {scrolled && stickySearchOpen && (
          <div className="container" style={{ paddingBottom: '12px' }}>
            <form className="search-box" onSubmit={handleSearchSubmit}>
              <input
                autoFocus
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Quick search SKU, Saree, Lehenga, Kurti..."
              />
              <button type="submit" className="search-submit-btn">
                <Search size={14} /> Search
              </button>
            </form>
          </div>
        )}

        {/* Glowing Scroll Progress Indicator */}
        <div className="sticky-progress-track" aria-hidden="true">
          <div className="sticky-progress-fill" style={{ width: `${scrollPct}%` }} />
        </div>
      </header>
      {scrolled && <div style={{ height: '124px' }} aria-hidden="true" />}

      {mobileOpen && (
        <>
          <div className="mobile-drawer-backdrop" onClick={() => setMobileOpen(false)} />
          <aside className="mobile-drawer" aria-label="Mobile navigation">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <strong style={{ fontFamily: 'var(--font-display)', fontSize: '18px', color: 'var(--royal-deep)' }}>
                Ajmera Fashion Menu
              </strong>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  width: '36px',
                  height: '36px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                aria-label="Close menu"
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '18px' }}>
              <Link href="/shop" className="btn btn-gold btn-sm">
                Shop Single-Piece Online (/shop)
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setCartOpen(true);
                }}
                className="btn btn-outline btn-sm"
              >
                Open Quote Cart ({cartSummary.totalSets} Sets)
              </button>
              <Link href="/products" className="btn btn-royal btn-sm">
                Full B2B Catalog
              </Link>
              <Link href="/franchise" className="btn btn-primary btn-sm">
                Franchise &amp; ROI Calculator
              </Link>
              <Link href="/b2b-portal" className="btn btn-outline btn-sm">
                B2B Buyer GST Portal
              </Link>
            </div>

            <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--crimson)', textTransform: 'uppercase', marginBottom: '8px' }}>
              Wholesale Categories
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '18px' }}>
              {NAV_MEGA_CATEGORIES.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/category/${cat.slug}`}
                  style={{
                    padding: '9px 12px',
                    borderRadius: '8px',
                    background: 'var(--surface)',
                    fontWeight: 600,
                    fontSize: '14px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <span>{cat.name}</span>
                  <ArrowRight size={14} />
                </Link>
              ))}
            </div>

            <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--royal)', textTransform: 'uppercase', marginBottom: '8px' }}>
              Corporate &amp; Trade
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14px' }}>
              <Link href="/founder" target="_blank" rel="noopener noreferrer">Ajay Ajmera Portfolio</Link>
              <Link href="/kids-franchise" target="_blank" rel="noopener noreferrer">Little Wings Kids Franchise</Link>
              <Link href="/about-us">About &amp; Leadership</Link>
              <Link href="/exports">Global Exports</Link>
              <Link href="/global-buyers" style={{ color: 'var(--royal)', fontWeight: 700 }}>Global Buyer Finder &amp; Auto Session</Link>
              <Link href="/investors">Investor Relations</Link>
              <Link href="/blogs">Blogs</Link>
              <Link href="/contact-us">Contact Us</Link>
              <Link href="/erp-billing" target="_blank" rel="noopener noreferrer">ERP &amp; POS Billing System</Link>
              <Link href="/staff-erp" target="_blank" rel="noopener noreferrer">Staff HR, Attendance &amp; Salary ERP</Link>
              <Link href="/export-erp" target="_blank" rel="noopener noreferrer">Global Export ERP System</Link>
              <Link href="/social-autopilot" target="_blank" rel="noopener noreferrer" style={{ color: '#be123c', fontWeight: 700 }}>AI Social Video Autopilot Agent (New Tab ↗)</Link>
              <Link href="/call-center" target="_blank" rel="noopener noreferrer" style={{ color: '#047857', fontWeight: 700 }}>Multi-PC Cloud Call Desk (12 Seats ↗)</Link>
              <Link href="/admin" target="_blank" rel="noopener noreferrer">Master Admin Panel</Link>
            </div>
          </aside>
        </>
      )}
    </>
  );
}
