import { fetchSocialAutopilotBootstrap } from '@/lib/socialAutopilot';
import { query } from '@/lib/db';
import SocialAutopilotClient from '@/components/SocialAutopilotClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Ajmera AI Social Autopilot Agent | Multi-Platform 100-Video Auto Scheduler',
  description:
    'Standalone Social Media Autopilot Agent for Ajmera Fashion: bulk upload up to 100 videos, connect Instagram, Facebook, YouTube & TikTok IDs, and auto-publish strictly on scheduled time slots.',
};

export default async function SocialAutopilotPage() {
  const initialData = await fetchSocialAutopilotBootstrap();
  let libraryReels = [];
  try {
    libraryReels = await query(
      'SELECT id, title, reel_url, category_tag, product_title, price_label FROM insta_reels ORDER BY is_featured DESC, id DESC LIMIT 24'
    );
  } catch {
    libraryReels = [];
  }

  return <SocialAutopilotClient initialData={initialData} libraryReels={libraryReels} />;
}
