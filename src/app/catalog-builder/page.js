import Link from 'next/link';
import { safeCachedQuery } from '@/lib/db';
import CatalogBuilderClient from '@/components/CatalogBuilderClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Custom PDF Quote & WhatsApp Lookbook Builder | Ajmera Fashion',
  description:
    'Select wholesale or retail designs, add your custom margin percentage, print branded PDF lookbooks, and share 1-click WhatsApp catalogs.',
};

export default async function CatalogBuilderPage() {
  const products = await safeCachedQuery('home:products', 'SELECT * FROM products ORDER BY id ASC', [], 15000, []);

  return (
    <>
      <section className="page-hero no-print">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>Catalog &amp; PDF Builder</span>
          </div>
          <h1>1-Click WhatsApp &amp; Custom PDF Lookbook Builder</h1>
          <p>
            Create white-label branded PDFs with your boutique name &amp; custom profit markup in
            seconds — perfect for resellers, sales executives &amp; wholesale buyers.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <CatalogBuilderClient products={products} />
        </div>
      </section>
    </>
  );
}
