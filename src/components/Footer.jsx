'use client';

import Link from 'next/link';
import {
  Phone,
  Mail,
  MapPin,
  Youtube,
  Facebook,
  Instagram,
  Linkedin,
  FileText,
  ExternalLink,
  ShieldCheck,
  Globe,
  Store,
  Sparkles,
} from 'lucide-react';
import { BRAND } from '@/lib/siteData';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-watermark" />
      <div className="container" style={{ position: 'relative', zIndex: 2 }}>
        {/* Top Executive Trust & Quick Ecosystem Strip */}
        <div className="footer-top-strip">
          <div className="footer-trust-pills">
            <span><ShieldCheck size={14} color="#a7f3d0" /> Factory-Direct Surat Mill Rates</span>
            <span><Store size={14} color="#fde68a" /> 250+ Zero-Royalty Franchises</span>
            <span><Globe size={14} color="#7dd3fc" /> 30+ Export Countries (LUT &amp; IEC)</span>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <Link href="/reels" className="btn btn-sm" style={{ background: 'rgba(244, 114, 182, 0.16)', color: '#fbcfe8', border: '1px solid rgba(244, 114, 182, 0.35)' }}>
              <Sparkles size={13} /> Watch Live Reels
            </Link>
            <Link href="/global-buyers" className="btn btn-gold btn-sm">
              Global Buyer Finder
            </Link>
          </div>
        </div>

        {/* Balanced 5-Column Luxury Footer Grid */}
        <div className="footer-grid">
          {/* Col 1: Brand Identity, Legacy & Socials */}
          <div>
            <img
              src={BRAND.logo}
              alt="Ajmera Fashion Limited"
              style={{ height: '50px', width: 'auto', marginBottom: '14px', background: '#fff', padding: '6px 10px', borderRadius: '10px' }}
            />
            <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.8)', lineHeight: 1.6, marginBottom: '10px' }}>
              Surat&apos;s premier textile manufacturer, B2B wholesale hub, and zero-royalty retail franchisor
              serving 100,000+ partners globally since 1992.
            </p>
            <div style={{ fontSize: '11.5px', color: 'var(--gold-light)', fontWeight: 700, marginBottom: '14px' }}>
              {BRAND.cin}
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
              <Link href="/founder" target="_blank" rel="noopener noreferrer" className="btn btn-gold btn-sm">
                Founder Portfolio ↗
              </Link>
              <Link href="/about-us" className="btn btn-primary btn-sm">
                About Us
              </Link>
            </div>
            <div className="social-row" style={{ marginTop: 0 }}>
              <a href={BRAND.socials.youtube} target="_blank" rel="noreferrer" className="social-btn" aria-label="YouTube">
                <Youtube size={16} />
              </a>
              <a href={BRAND.socials.facebook} target="_blank" rel="noreferrer" className="social-btn" aria-label="Facebook">
                <Facebook size={16} />
              </a>
              <a href={BRAND.socials.instagram} target="_blank" rel="noreferrer" className="social-btn" aria-label="Instagram">
                <Instagram size={16} />
              </a>
              <a href={BRAND.socials.linkedin} target="_blank" rel="noreferrer" className="social-btn" aria-label="LinkedIn">
                <Linkedin size={16} />
              </a>
            </div>
          </div>

          {/* Col 2: Wholesale Catalog (8 balanced items) */}
          <div>
            <h4 className="footer-title">Wholesale Catalog</h4>
            <ul className="footer-links">
              <li><Link href="/shop" style={{ color: '#fde68a', fontWeight: 700 }}>Online Single-Piece Shop</Link></li>
              <li><Link href="/products">All Products (Live Filter)</Link></li>
              <li><Link href="/category/saree">Sarees &amp; Palmera Edit</Link></li>
              <li><Link href="/category/lehenga">Bridal Velvet Lehengas</Link></li>
              <li><Link href="/category/suit">Salwar Suits &amp; Fabrics</Link></li>
              <li><Link href="/category/kurti">Kurtis &amp; Tunic Sets</Link></li>
              <li><Link href="/category/gown">Designer Ethnic Gowns</Link></li>
              <li><Link href="/category/kids-wear">Kids Wear (Little Wings)</Link></li>
            </ul>
          </div>

          {/* Col 3: Trade Services & Global (8 balanced items) */}
          <div>
            <h4 className="footer-title">Buyer &amp; Trade Desk</h4>
            <ul className="footer-links">
              <li><Link href="/b2b-portal">B2B Buyer Registration</Link></li>
              <li><Link href="/buyer-account">Buyer Account &amp; Reorder</Link></li>
              <li><Link href="/track-order">Track Order &amp; LR Status</Link></li>
              <li><Link href="/sample-kit">₹999 Fabric Sample Kit</Link></li>
              <li><Link href="/video-call">Book Live Video Showroom</Link></li>
              <li><Link href="/catalog-builder">PDF &amp; WhatsApp Catalogs</Link></li>
              <li><Link href="/reels" style={{ color: '#f9a8d4', fontWeight: 700 }}>Instagram Reels Lookbook</Link></li>
              <li><Link href="/global-buyers" style={{ color: '#7dd3fc', fontWeight: 700 }}>Global Buyer Finder &amp; Auto Call</Link></li>
            </ul>
          </div>

          {/* Col 4: Franchise & ERP Suite (8 balanced items) */}
          <div>
            <h4 className="footer-title">Franchise &amp; ERP OS</h4>
            <ul className="footer-links">
              <li><Link href="/franchise">Ajmera Trends Franchise</Link></li>
              <li><Link href="/kids-franchise" target="_blank" rel="noopener noreferrer">Little Wings Kids Franchise ↗</Link></li>
              <li><Link href="/stores">250+ Showrooms Locator</Link></li>
              <li><Link href="/exports">Global Export Desk (30+ Nations)</Link></li>
              <li><Link href="/erp-billing" target="_blank" rel="noopener noreferrer" style={{ color: '#a7f3d0', fontWeight: 700 }}>ERP &amp; POS Billing OS ↗</Link></li>
              <li><Link href="/staff-erp" target="_blank" rel="noopener noreferrer" style={{ color: '#fde68a', fontWeight: 700 }}>Staff HR &amp; Payroll ERP ↗</Link></li>
              <li><Link href="/export-erp" target="_blank" rel="noopener noreferrer" style={{ color: '#7dd3fc', fontWeight: 700 }}>Global Export ERP OS ↗</Link></li>
              <li><Link href="/admin" target="_blank" rel="noopener noreferrer">Master Admin Console ↗</Link></li>
            </ul>
          </div>

          {/* Col 5: Surat HQ Contact & Official Catalog Brochure */}
          <div>
            <h4 className="footer-title">Surat HQ &amp; Catalog</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '9px', fontSize: '12.5px', marginBottom: '14px' }}>
              <a href={BRAND.phoneHref} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#fff', fontWeight: 700 }}>
                <Phone size={14} color="#d4a24c" />
                {BRAND.phoneDisplay}
              </a>
              <a href={`mailto:${BRAND.email}`} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#f6e7c8' }}>
                <Mail size={14} color="#d4a24c" />
                {BRAND.email}
              </a>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', color: 'rgba(255,255,255,0.78)', lineHeight: 1.45 }}>
                <MapPin size={15} color="#d4a24c" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>Ring Road, Sahara Darwaja, Surat - 395002</span>
              </div>
            </div>

            <div className="brochure-box">
              <img src={BRAND.brochureCover} alt="Ajmera Fashion Product Brochure" />
              <a
                href={BRAND.brochurePdf}
                target="_blank"
                rel="noreferrer"
                className="btn btn-gold btn-sm"
                style={{ width: '100%' }}
              >
                <FileText size={14} />
                Download 2026 Brochure
              </a>
            </div>
          </div>
        </div>

        {/* Clean Flush Bottom Bar */}
        <div className="footer-bottom">
          <span>Ajmera Fashion Limited © 1992 – 2026. All Rights Reserved.</span>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
            <Link href="/suppliers" style={{ color: 'rgba(255,255,255,0.75)' }}>Suppliers &amp; Mills</Link>
            <Link href="/investors" style={{ color: 'rgba(255,255,255,0.75)' }}>Investor Relations</Link>
            <Link href="/policies" style={{ color: 'rgba(255,255,255,0.75)' }}>Privacy &amp; Terms</Link>
            {BRAND.otherWebsites.map((site) => (
              <a key={site.url} href={site.url} target="_blank" rel="noreferrer" style={{ color: '#f6ead3', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                {site.label} <ExternalLink size={11} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
