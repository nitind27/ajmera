import { fetchSocialAutopilotBootstrap, SOCIAL_PLATFORMS } from '@/lib/socialAutopilot';
import { query } from '@/lib/db';
import { PRODUCTION_SITE_URL } from '@/lib/siteUrl';
import SocialAutopilotClient from '@/components/SocialAutopilotClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Ajmera AI Social Autopilot Agent | Multi-Platform 100-Video Auto Scheduler',
  description:
    'Standalone Social Media Autopilot Agent for Ajmera Fashion: bulk upload up to 100 videos, connect Instagram, Facebook, YouTube & TikTok IDs, and auto-publish strictly on scheduled time slots.',
};

export default async function SocialAutopilotPage() {
  let initialData;
  try {
    initialData = await fetchSocialAutopilotBootstrap();
  } catch (err) {
    initialData = {
      dbError: err?.message || 'MySQL database connection failed.',
      accounts: SOCIAL_PLATFORMS.map((p, idx) => ({
        id: idx + 1,
        platform: p.key,
        display_name: p.name,
        account_handle: '',
        account_id: '',
        has_token: false,
        masked_token: '',
        webhook_url: '',
        is_enabled: true,
        upload_mode: 'smart_queue',
        public_base_url: PRODUCTION_SITE_URL,
        autopilot_enabled: false,
        has_refresh_token: false,
      })),
      queue: [],
      logs: [],
      stats: {
        total: 0,
        scheduled: 0,
        published: 0,
        draft: 0,
        failed: 0,
        uploading: 0,
        autopilotEnabled: false,
        publicBaseUrl: PRODUCTION_SITE_URL,
      },
      vpsBridge: {
        enabled: false,
        label: 'Global TikTok VPS',
        maskedUrl: '',
        hasProxyUrl: false,
      },
    };
  }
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
