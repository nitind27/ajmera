import { fetchGlobalLeadsBootstrap } from '@/lib/globalLeadsData';
import GlobalBuyersClient from '@/components/GlobalBuyersClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Global Buyer Finder, Business Matchmaker & Auto Video Session | Ajmera Fashion',
  description:
    'Discover verified international textile importers and ethnic boutiques across USA, UK, UAE, Canada, Australia & Singapore. Auto-book timezone-synced Surat Live Video Sessions.',
};

export default async function GlobalBuyersPage() {
  const initialData = await fetchGlobalLeadsBootstrap();
  return <GlobalBuyersClient initialData={initialData} />;
}
