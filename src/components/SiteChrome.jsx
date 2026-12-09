'use client';

import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import Header from './Header';
import Footer from './Footer';
import ModalsAndDock from './ModalsAndDock';
import QuoteCartDrawer from './QuoteCartDrawer';
import AiSalesConcierge from './AiSalesConcierge';
import MotionEnhancer from './MotionEnhancer';
import ProductQuickViewModal from './ProductQuickViewModal';
import { useUi } from './UiContext';

export default function SiteChrome({ children }) {
  const pathname = usePathname();
  const isStandalone =
    pathname?.startsWith('/founder') ||
    pathname?.startsWith('/kids-franchise') ||
    pathname?.startsWith('/admin') ||
    pathname?.startsWith('/erp-billing') ||
    pathname?.startsWith('/staff-erp') ||
    pathname?.startsWith('/export-erp') ||
    pathname?.startsWith('/social-autopilot') ||
    pathname?.startsWith('/call-center');
  const { videoModal, closeVideo } = useUi();

  if (isStandalone) {
    return (
      <>
        <main>{children}</main>
        {videoModal.open && (
          <div className="modal-backdrop" onClick={closeVideo}>
            <div
              className="modal-card modal-video-card"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
            >
              <div className="modal-head" style={{ background: '#0b1220' }}>
                <h3 style={{ fontSize: '16px' }}>{videoModal.title || 'Ajay Ajmera Keynote & Podcast'}</h3>
                <button type="button" className="modal-close" onClick={closeVideo} aria-label="Close video">
                  <X size={18} />
                </button>
              </div>
              <div style={{ position: 'relative', aspectRatio: '16 / 9', width: '100%' }}>
                <iframe
                  src={`https://www.youtube.com/embed/${videoModal.videoId}?autoplay=1`}
                  title={videoModal.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  style={{ width: '100%', height: '100%', border: 'none' }}
                />
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <>
      <MotionEnhancer />
      <Header />
      <main key={pathname} className="page-motion-stage">{children}</main>
      <Footer />
      <QuoteCartDrawer />
      <ProductQuickViewModal />
      <AiSalesConcierge />
      <ModalsAndDock />
    </>
  );
}
