import './globals.css';
import { UiProvider } from '@/components/UiContext';
import SiteChrome from '@/components/SiteChrome';
import { PRODUCTION_SITE_URL } from '@/lib/siteUrl';

export const metadata = {
  metadataBase: new URL(PRODUCTION_SITE_URL),
  title: 'Ajmera Fashion Limited | Unified B2B Wholesale, Franchise & Global Exports Hub',
  description:
    'Surat’s leading Saree, Lehenga, Suit, Kurti & Kids Wear manufacturer. Live set-wise wholesale pricing, bulk tier slabs, zero-royalty FOFO franchises & 30+ country exports.',
  manifest: '/manifest.json',
  icons: {
    icon: '/images/brand/favicon.png',
    apple: '/images/brand/favicon.png',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <UiProvider>
          <SiteChrome>{children}</SiteChrome>
        </UiProvider>
      </body>
    </html>
  );
}
