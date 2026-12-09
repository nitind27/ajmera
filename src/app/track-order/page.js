import Link from 'next/link';
import TrackOrderClient from '@/components/TrackOrderClient';

export const metadata = {
  title: 'Track Wholesale Order & LR Dispatch | Ajmera Fashion Limited',
  description:
    'Check real-time wholesale dispatch status, GST proforma status, transport partner and LR/Bilte number for Ajmera Fashion Surat orders.',
};

export default function TrackOrderPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>Track Order &amp; LR</span>
          </div>
          <h1>Live Order &amp; Transport LR Tracker</h1>
          <p>
            Enter your Quote Number (e.g. `RFQ-2026-xxxx`) or registered mobile number to check live
            QC, packing, transport partner &amp; LR/Bilte dispatch status.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <TrackOrderClient />
        </div>
      </section>
    </>
  );
}
