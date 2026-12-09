import { query } from '@/lib/db';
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
    query('SELECT * FROM wholesale_orders ORDER BY created_at DESC LIMIT 60'),
    query('SELECT * FROM b2b_buyers ORDER BY created_at DESC LIMIT 60'),
    query('SELECT * FROM enquiries ORDER BY created_at DESC LIMIT 60'),
    query('SELECT * FROM franchise_applications ORDER BY created_at DESC LIMIT 60'),
    query('SELECT * FROM supplier_applications ORDER BY created_at DESC LIMIT 60'),
    query('SELECT * FROM promo_codes ORDER BY id DESC'),
    query('SELECT * FROM categories ORDER BY display_order ASC'),
    query('SELECT * FROM products ORDER BY id DESC'),
    query('SELECT * FROM blogs ORDER BY published_date DESC'),
    query('SELECT * FROM testimonials ORDER BY display_order ASC'),
    query('SELECT * FROM leadership ORDER BY display_order ASC'),
    query('SELECT * FROM investor_documents ORDER BY published_date DESC'),
    query('SELECT COALESCE(SUM(total_inr), 0) AS pipeline_inr FROM wholesale_orders'),
    getSiteSettingsMap(),
    query('SELECT * FROM video_slots ORDER BY id DESC LIMIT 40'),
    query('SELECT * FROM showroom_stores ORDER BY id ASC'),
    query('SELECT * FROM sample_box_requests ORDER BY id DESC LIMIT 40'),
    query('SELECT id, username, full_name, role, is_active, created_at FROM admin_users ORDER BY id ASC'),
    query('SELECT * FROM admin_activity_logs ORDER BY id DESC LIMIT 40'),
    query('SELECT * FROM insta_reels ORDER BY is_featured DESC, display_order ASC, id DESC'),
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
