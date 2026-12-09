import Link from 'next/link';
import { Phone, MapPin, Video, FileText } from 'lucide-react';
import { BRAND } from '@/lib/siteData';
import ContactForm from '@/components/ContactForm';

export default function ContactPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>Contact Us</span>
          </div>
          <h1>Contact Ajmera Fashion Limited</h1>
          <p>
            Visit our flagship Surat textile showroom on Ring Road or connect directly with our B2B
            wholesale &amp; export specialists.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="founder-grid" style={{ alignItems: 'start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="seo-card">
                <h3>Surat Head Office &amp; Wholesale Showroom</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '14px' }}>
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                    <MapPin size={20} color="var(--crimson)" style={{ flexShrink: 0, marginTop: '3px' }} />
                    <div>
                      <strong>Address:</strong>
                      <p>{BRAND.address}</p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <Phone size={20} color="var(--royal)" style={{ flexShrink: 0 }} />
                    <div>
                      <strong>Wholesale Helpline:</strong>{' '}
                      <a href={BRAND.phoneHref} style={{ color: 'var(--royal)', fontWeight: 700 }}>
                        {BRAND.phoneDisplay}
                      </a>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <Video size={20} color="var(--royal)" style={{ flexShrink: 0 }} />
                    <div>
                      <strong>Video Call Shopping:</strong>{' '}
                      <a
                        href={`https://api.whatsapp.com/send?phone=${BRAND.videoCallWhatsapp}`}
                        target="_blank"
                        rel="noreferrer"
                        style={{ color: 'var(--crimson)', fontWeight: 700 }}
                      >
                        +91-9016230468 (WhatsApp Video)
                      </a>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '20px' }}>
                  <a href={BRAND.brochurePdf} target="_blank" rel="noreferrer" className="btn btn-gold btn-sm">
                    <FileText size={15} />
                    Download Brochure PDF
                  </a>
                  <a href={BRAND.phoneHref} className="btn btn-royal btn-sm">
                    <Phone size={15} />
                    Call Now
                  </a>
                </div>
              </div>

              <img
                src="/images/hero/slide-7-b2b-online.jpeg"
                alt="Ajmera Fashion B2B Surat Showroom"
                style={{ borderRadius: '16px', boxShadow: 'var(--shadow-sm)' }}
              />
            </div>

            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
