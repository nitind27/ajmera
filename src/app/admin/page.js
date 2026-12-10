import { safeQuery } from '@/lib/db';
import { getSiteSettingsMap } from '@/lib/siteSettings';
import { getAdminSession } from '@/lib/adminAuth';
import AdminMasterConsole from '@/components/AdminMasterConsole';
import AdminLoginGate from '@/components/AdminLoginGate';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Ajmera Master Admin Panel | Full Website, Little Wings & MySQL CMS',
  description:
    'Enterprise control panel to manage wholesale orders, LR dispatch, Little Wings kids franchise, catalog SKUs, stores, video slots, sample kits, and staff RBAC.',
};

export default async function AdminMasterPage() {
  const session = await getAdminSession();
  if (!session) {
    return <AdminLoginGate />;
  }

  const [
    orders,
    buyers,
    enquiries,
    franchiseApps,
    suppliers,
    promos,
    categories,
    products,
    blogs,
    testimonials,
    leadership,
    investorDocs,
    statsRows,
    settings,
    videoSlots,
    stores,
    sampleBoxes,
    adminUsers,
    auditLogs,
    reels,
  ] = await Promise.all([
    safeQuery('SELECT * FROM wholesale_orders ORDER BY created_at DESC LIMIT 60'),
    safeQuery('SELECT * FROM b2b_buyers ORDER BY created_at DESC LIMIT 60'),
    safeQuery('SELECT * FROM enquiries ORDER BY created_at DESC LIMIT 60'),
    safeQuery('SELECT * FROM franchise_applications ORDER BY created_at DESC LIMIT 60'),
    safeQuery('SELECT * FROM supplier_applications ORDER BY created_at DESC LIMIT 60'),
    safeQuery('SELECT * FROM promo_codes ORDER BY id DESC'),
    safeQuery('SELECT * FROM categories ORDER BY display_order ASC'),
    safeQuery('SELECT * FROM products ORDER BY id DESC'),
    safeQuery('SELECT * FROM blogs ORDER BY published_date DESC'),
    safeQuery('SELECT * FROM testimonials ORDER BY display_order ASC'),
    safeQuery('SELECT * FROM leadership ORDER BY display_order ASC'),
    safeQuery('SELECT * FROM investor_documents ORDER BY published_date DESC'),
    safeQuery('SELECT COALESCE(SUM(total_inr), 0) AS pipeline_inr FROM wholesale_orders'),
    getSiteSettingsMap(),
    safeQuery('SELECT * FROM video_slots ORDER BY id DESC LIMIT 40'),
    safeQuery('SELECT * FROM showroom_stores ORDER BY id ASC'),
    safeQuery('SELECT * FROM sample_box_requests ORDER BY id DESC LIMIT 40'),
    safeQuery('SELECT id, username, full_name, role, is_active, created_at FROM admin_users ORDER BY id ASC'),
    safeQuery('SELECT * FROM admin_activity_logs ORDER BY id DESC LIMIT 40'),
    safeQuery('SELECT * FROM insta_reels ORDER BY is_featured DESC, display_order ASC, id DESC'),
  ]);

  const pipelineInr = Number(statsRows[0]?.pipeline_inr || 0);

  return (
    <AdminMasterConsole
      initialOrders={orders}
      initialBuyers={buyers}
      initialEnquiries={enquiries}
      initialFranchise={franchiseApps}
      initialSuppliers={suppliers}
      initialPromos={promos}
      initialCategories={categories}
      initialProducts={products}
      initialBlogs={blogs}
      initialTestimonials={testimonials}
      initialLeadership={leadership}
      initialInvestorDocs={investorDocs}
      initialSettings={settings}
      initialVideoSlots={videoSlots}
      initialStores={stores}
      initialSampleBoxes={sampleBoxes}
      initialAdminUsers={adminUsers}
      initialAuditLogs={auditLogs}
      initialReels={reels}
      currentUser={session}
      pipelineInr={pipelineInr}
    />
  );
}
