import Link from 'next/link';
import SampleKitClient from '@/components/SampleKitClient';

export const metadata = {
  title: 'Order ₹999 Refundable Fabric Swatch & Sample Box | Ajmera Fashion',
  description:
    'Inspect Surat saree, kurti, lehenga and Little Wings kidswear fabric quality firsthand with our ₹999 refundable courier sample kit.',
};

export default function SampleKitPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>Fabric Sample Kit</span>
          </div>
          <h1>Order ₹999 Refundable Fabric Swatch &amp; Sample Box</h1>
          <p>
            Verify Surat mill fabric feel, embroidery, and colorfastness before placing your bulk
            wholesale order — 100% refundable on your first invoice.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SampleKitClient />
        </div>
      </section>
    </>
  );
}
