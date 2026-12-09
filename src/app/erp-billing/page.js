import { fetchErpBootstrap } from '@/lib/erpData';
import { getAdminSession } from '@/lib/adminAuth';
import AdminLoginGate from '@/components/AdminLoginGate';
import ErpBillingClient from '@/components/ErpBillingClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Ajmera Vastra ERP & Petpooja POS | Complete Textile Billing, GST & Inventory',
  description:
    'Full garment & saree ERP with Petpooja-speed POS counter, Hold Bills, Inclusive/Exclusive GST Tax Invoices, 80mm Thermal Receipts, Karigar Jobwork, Stock Transfers & EOD Close.',
};

export default async function ErpBillingPage({ searchParams }) {
  const session = await getAdminSession();
  if (!session) {
    return (
      <AdminLoginGate
        title="ERP & POS Billing Sign-In"
        subtitle="Authenticated access for Branch POS Cashiers, GST Billing Accountants & Franchise Operators."
      />
    );
  }
  const params = await searchParams;
  const initialData = await fetchErpBootstrap(params?.branch || '');
  return <ErpBillingClient initialData={initialData} currentUser={session} />;
}
