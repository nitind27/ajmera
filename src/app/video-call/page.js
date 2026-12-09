import Link from 'next/link';
import VideoCallBookingClient from '@/components/VideoCallBookingClient';

export const metadata = {
  title: 'Book Live Video Call Stock Inspection | Ajmera Fashion Surat',
  description:
    'Reserve a multilingual live HD video call slot with Ajmera Fashion Surat wholesale advisors to inspect sarees, lehengas, kurtis and kids wear live.',
};

export default function VideoCallPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>Book Video Call</span>
          </div>
          <h1>Live Video Call Appointment Calendar</h1>
          <p>
            Select your preferred date, time slot, and regional language advisor for a 1-on-1 live
            virtual tour of Surat&apos;s factory floor.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <VideoCallBookingClient />
        </div>
      </section>
    </>
  );
}
