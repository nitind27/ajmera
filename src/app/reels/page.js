import Link from 'next/link';
import { getReelsPageData } from '@/lib/catalogQueries';
import InstagramReelsSection from '@/components/InstagramReelsSection';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Instagram Reels & Factory Lookbook Shorts | Ajmera Fashion Limited',
  description:
    'Watch live Saree, Bridal Lehenga, Kurti & Factory Dispatch Reels from @ajmerafashion Surat with direct wholesale factory pricing & 1-click Quote Cart.',
};

export default async function ReelsGalleryPage() {
  const { reels, products } = await getReelsPageData();

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>Instagram Reels &amp; Lookbook</span>
          </div>
          <h1>@ajmerafashion Live Reels &amp; Shoppable Textile Feed</h1>
          <p>
            Fast-loading vertical fashion reels direct from our Surat manufacturing hub—tap any reel
            for instant theater playback, linked wholesale pricing, and 1-click catalog ordering.
          </p>
        </div>
      </section>

      <InstagramReelsSection reels={reels} products={products} isFullPage />
    </>
  );
}
