import { fetchHrBootstrap } from '@/lib/hrData';
import { getAdminSession } from '@/lib/adminAuth';
import AdminLoginGate from '@/components/AdminLoginGate';
import StaffHrErpClient from '@/components/StaffHrErpClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Ajmera Textile Staff, Attendance, Payroll & Tally HR ERP',
  description:
    'Manage multi-category textile staff (Office, Sales, Accounts, Master & Karigar, Packing, Security), attendance register, advances, automated PF/ESIC payroll, printable payslips & Tally salary XML.',
};

export default async function StaffHrErpPage({ searchParams }) {
  const session = await getAdminSession();
  if (!session) {
    return (
      <AdminLoginGate
        title="Staff HR & Payroll Sign-In"
        subtitle="Authenticated access for HR Managers, Payroll Officers & Factory Attendance Supervisors."
      />
    );
  }
  const params = await searchParams;
  const initialData = await fetchHrBootstrap(params?.branch || '', params?.month || '', params?.date || '');
  return <StaffHrErpClient initialData={initialData} currentUser={session} />;
}
