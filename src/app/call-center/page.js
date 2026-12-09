import { fetchCallCenterBootstrap } from '@/lib/callCenter';
import CallCenterClient from '@/components/CallCenterClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Ajmera Multi-PC Shared Number Call Center | 12-Seat Cloud Switchboard',
  description:
    'Concurrent 10–12+ PC Cloud Call Desk connected to a single global business number with busy-overflow hunt routing and real-time WebRTC/SIP voice calling.',
};

export default async function CallCenterPage() {
  const initialData = await fetchCallCenterBootstrap();
  return <CallCenterClient initialData={initialData} />;
}
