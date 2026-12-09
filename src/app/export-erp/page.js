import { fetchExportBootstrap } from '@/lib/exportData';
import { getAdminSession } from '@/lib/adminAuth';
import AdminLoginGate from '@/components/AdminLoginGate';
import ExportErpClient from '@/components/ExportErpClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Ajmera Global Textile Export ERP (DGFT, Customs, FEMA e-BRC & Tally)',
  description:
    'Complete Surat Textile Export Management OS: Export Commercial Invoices, Packing List & CBM, Shipping Bill/LEO, FEMA Remittances & e-BRC, RoDTEP/DBK Incentives, and Tally Export XML.',
};

export default async function ExportErpPage() {
  const session = await getAdminSession();
  if (!session) {
    return (
      <AdminLoginGate
        title="Global Export ERP Sign-In"
        subtitle="Authenticated access for International Export Managers, CHA Compliance & FEMA Trade Finance."
      />
    );
  }
  const initialData = await fetchExportBootstrap();
  return <ExportErpClient initialData={initialData} currentUser={session} />;
}
