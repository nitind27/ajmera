import Link from 'next/link';
import { safeCachedQuery } from '@/lib/db';
import StoreLocatorClient from '@/components/StoreLocatorClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Showroom & Store Locator | Ajmera Trends & Little Wings India',
  description:
    'Find official Ajmera Trends showrooms, Little Wings kidswear boutiques, and Ajmera Fashion Surat HQ across India.',
};

export default async function StoresPage() {
  const stores = await safeCachedQuery('stores:open', 'SELECT * FROM showroom_stores WHERE is_open = 1 ORDER BY id ASC', [], 15000, []);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>Store Locator</span>
          </div>
          <h1>Ajmera Trends &amp; Little Wings Showrooms</h1>
          <p>
            Explore flagship retail &amp; wholesale showrooms across India. Visit our Surat HQ or
            check franchise territory availability in your district.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <StoreLocatorClient stores={stores} />
        </div>
      </section>
    </>
  );
}
