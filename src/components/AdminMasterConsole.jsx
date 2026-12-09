'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  Baby,
  ShoppingBag,
  Layers,
  FileSpreadsheet,
  Store,
  PhoneCall,
  Users,
  Factory,
  Tag,
  Newspaper,
  Sliders,
  Search,
  Database,
  ExternalLink,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  MessageCircle,
  Download,
  Menu,
  X,
  Save,
  Award,
  Power,
  Truck,
  BellRing,
  Video,
  Package,
  MapPin,
  ShieldCheck,
  LogOut,
  Instagram,
  RefreshCw,
} from 'lucide-react';
import { formatMoney } from '@/lib/siteData';

const ASSET_PRESETS = [
  '/images/products/palmera-adhira-276.png',
  '/images/products/palmera-womaniya-2502.jpg',
  '/images/products/af-saree-1.jpg',
  '/images/products/af-lehenga-1.jpg',
  '/images/products/af-suit-1.jpg',
  '/images/products/af-kurti-1.jpg',
  '/images/products/af-gown-1.jpg',
  '/images/kids/kids-lehenga-choli.jpg',
  '/images/kids/kids-kurta-sets.jpg',
  '/images/kids/kids-dress.jpg',
  '/images/kids/kids-tops.jpg',
  '/images/kids/girls-tshirts.jpg',
  '/images/blogs/surat-kurti-manufacturer.png',
  '/images/blogs/chikankari-kurti-lucknow.png',
  '/images/blogs/mehndi-lehengas.png',
  '/images/founder/portrait-about.jpg',
];

const EMPTY_PRODUCT = {
  id: null,
  sku: '',
  title: '',
  category_slug: 'saree',
  section_group: 'catalog',
  fabric: 'Viscose Dola Silk',
  color_name: 'Royal Maroon',
  occasion: 'Festive & Retail',
  unit_price_inr: 695,
  suggested_mrp_inr: 1299,
  moq_pieces: 4,
  stock_status: 'Ready Stock',
  badge: 'New Launch',
  image_url: '/images/products/palmera-adhira-276.png',
  short_description: 'Factory-direct Surat wholesale catalog set with assorted shades.',
  is_featured: 1,
};

function cleanPhone(p) {
  return String(p || '').replace(/\D/g, '');
}

function downloadCsv(filename, rows) {
  if (!rows || rows.length === 0) return;
  const keys = Object.keys(rows[0]);
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = [keys.join(','), ...rows.map((r) => keys.map((k) => esc(r[k])).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function statusPillClass(status) {
  const s = String(status || '').toLowerCase();
  if (['confirmed', 'dispatched', 'approved', 'converted', 'onboarded', 'ready stock'].includes(s)) {
    return 'adm-pill adm-pill-green';
  }
  if (['proforma_sent', 'reviewing', 'contacted', 'made to order'].includes(s)) {
    return 'adm-pill adm-pill-amber';
  }
  if (['declined', 'archived'].includes(s)) {
    return 'adm-pill adm-pill-red';
  }
  return 'adm-pill adm-pill-blue';
}

export default function AdminMasterConsole({
  initialOrders = [],
  initialBuyers = [],
  initialEnquiries = [],
  initialFranchise = [],
  initialSuppliers = [],
  initialPromos = [],
  initialCategories = [],
  initialProducts = [],
  initialBlogs = [],
  initialTestimonials = [],
  initialLeadership = [],
  initialInvestorDocs = [],
  initialSettings = {},
  initialVideoSlots = [],
  initialStores = [],
  initialSampleBoxes = [],
  initialAdminUsers = [],
  initialAuditLogs = [],
  initialReels = [],
  currentUser = { username: 'admin', full_name: 'Executive Admin', role: 'super_admin' },
  pipelineInr = 0,
}) {
  const [activeNav, setActiveNav] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [toast, setToast] = useState('');

  // Core data states synced live with MySQL
  const [orders, setOrders] = useState(initialOrders);
  const [buyers, setBuyers] = useState(initialBuyers);
  const [enquiries, setEnquiries] = useState(initialEnquiries);
  const [franchise, setFranchise] = useState(initialFranchise);
  const [suppliers, setSuppliers] = useState(initialSuppliers);
  const [promos, setPromos] = useState(initialPromos);
  const [categories, setCategories] = useState(initialCategories);
  const [products, setProducts] = useState(initialProducts);
  const [blogs, setBlogs] = useState(initialBlogs);
  const [testimonials, setTestimonials] = useState(initialTestimonials);
  const [leadership, setLeadership] = useState(initialLeadership);
  const [investorDocs, setInvestorDocs] = useState(initialInvestorDocs);
  const [settings, setSettings] = useState(initialSettings);
  const [videoSlots, setVideoSlots] = useState(initialVideoSlots);
  const [stores, setStores] = useState(initialStores);
  const [sampleBoxes, setSampleBoxes] = useState(initialSampleBoxes);
  const [staffUsers, setStaffUsers] = useState(initialAdminUsers);
  const [auditLogs] = useState(initialAuditLogs);
  const [reels, setReels] = useState(initialReels);
  const [territoryQuery, setTerritoryQuery] = useState('');
  const [broadcastCity, setBroadcastCity] = useState('All');
  const [broadcastSku, setBroadcastSku] = useState(initialProducts[0]?.sku || '');
  const [igTokenInput, setIgTokenInput] = useState(initialSettings?.ig_access_token || '');
  const [syncingReels, setSyncingReels] = useState(false);
  const [reelForm, setReelForm] = useState({
    title: '',
    reel_url: '',
    category_tag: 'Sarees',
    poster_image: '/images/products/af-saree-1.jpg',
    product_slug: 'adhira-276-viscose-saree',
    product_title: 'Adhira 276 Viscose Wedding Saree',
    price_label: '₹395 / Pc',
  });

  const handleAddReel = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/reels', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'add_reel', ...reelForm }),
    });
    const d = await res.json();
    if (!res.ok) return notify(d.error || 'Could not add Reel.');
    setReels((prev) => [d.reel, ...prev.filter((r) => r.id !== d.reel.id)]);
    setReelForm({ ...reelForm, title: '', reel_url: '' });
    notify(`Added Reel "${d.reel.title}" to Homepage & /reels!`);
  };

  const handleSyncReels = async () => {
    setSyncingReels(true);
    try {
      const res = await fetch('/api/reels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'auto_sync', ig_access_token: igTokenInput }),
      });
      const d = await res.json();
      if (!res.ok) return notify(d.error || 'Auto-sync failed.');
      if (d.reels) setReels(d.reels);
      notify(`Synced ${d.syncedCount} new Reels via ${d.sourceUsed}!`);
    } finally {
      setSyncingReels(false);
    }
  };

  const handleDeleteReel = async (id) => {
    const res = await fetch(`/api/reels?id=${id}`, { method: 'DELETE' });
    if (!res.ok) return notify('Delete reel failed.');
    setReels((prev) => prev.filter((r) => r.id !== id));
    notify('Removed Reel from website!');
  };

  const [dispatchEdits, setDispatchEdits] = useState({});
  const [storeForm, setStoreForm] = useState({
    brand: 'Ajmera Trends',
    store_name: '',
    city: '',
    state: '',
    address: '',
    phone: '+91-63521-77288',
    sqft: 900,
  });
  const [staffForm, setStaffForm] = useState({
    username: '',
    full_name: '',
    role: 'sales_manager',
    password: '',
  });

  // Filters & Sub-tabs
  const [productCatFilter, setProductCatFilter] = useState('all');
  const [franchiseFilter, setFranchiseFilter] = useState('all');
  const [cmsSubTab, setCmsSubTab] = useState('blogs');

  // Product Modal (Create or Edit)
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
  const [saving, setSaving] = useState(false);

  // Quick forms
  const [newPromo, setNewPromo] = useState({
    code: '',
    discount_type: 'percent',
    discount_value: 8,
    min_order_inr: 15000,
    description: '',
  });
  const [catForm, setCatForm] = useState({
    id: null,
    name: '',
    slug: '',
    tagline: '',
    description: '',
    image_url: '/images/products/af-saree-1.jpg',
    subcategory_count: 5,
    display_order: 13,
    is_active: 1,
  });
  const [blogForm, setBlogForm] = useState({
    title: '',
    category_label: 'Wholesale Guide',
    excerpt: '',
    content: '',
    image_url: '/images/blogs/surat-kurti-manufacturer.png',
  });
  const [testiForm, setTestiForm] = useState({
    customer_name: '',
    location: '',
    rating: 5,
    quote: '',
    photo_url: '/images/brand/company-story.webp',
  });
  const [leaderForm, setLeaderForm] = useState({
    name: '',
    role: '',
    bio: '',
    photo_url: '/images/founder/portrait-about.jpg',
  });
  const [docForm, setDocForm] = useState({
    title: '',
    doc_type: 'Corporate Governance',
    fiscal_year: 'FY 2025-26',
    summary: '',
  });

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const qLower = globalSearch.trim().toLowerCase();

  const kidsFranchiseLeads = useMemo(
    () => franchise.filter((f) => f.franchise_model === 'kids_franchise'),
    [franchise]
  );

  const kidsProducts = useMemo(
    () =>
      products.filter(
        (p) => p.section_group === 'kids_collection' || p.category_slug === 'kids-wear'
      ),
    [products]
  );

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const catOk = productCatFilter === 'all' || p.category_slug === productCatFilter;
      const textOk =
        !qLower ||
        `${p.sku} ${p.title} ${p.fabric} ${p.category_slug}`.toLowerCase().includes(qLower);
      return catOk && textOk;
    });
  }, [products, productCatFilter, qLower]);

  const filteredFranchise = useMemo(() => {
    return franchise.filter((f) => {
      const modOk = franchiseFilter === 'all' || f.franchise_model === franchiseFilter;
      const textOk =
        !qLower ||
        `${f.applicant_name} ${f.city} ${f.phone} ${f.franchise_model}`.toLowerCase().includes(qLower);
      return modOk && textOk;
    });
  }, [franchise, franchiseFilter, qLower]);

  const livePipeline = useMemo(
    () => orders.reduce((sum, o) => sum + Number(o.total_inr || 0), 0) || pipelineInr,
    [orders, pipelineInr]
  );

  // API Handlers
  const updateStatus = async (table, id, status) => {
    const res = await fetch('/api/admin/status', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ table, id, status }),
    });
    if (!res.ok) return notify('Status update failed.');
    if (table === 'wholesale_orders') {
      setOrders((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    } else if (table === 'enquiries') {
      setEnquiries((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    } else if (table === 'franchise_applications') {
      setFranchise((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    } else if (table === 'supplier_applications') {
      setSuppliers((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    }
    notify(`Updated #${id} status to "${status}" in MySQL.`);
  };

  const deleteRecord = async (table, id) => {
    const res = await fetch(`/api/admin/records?table=${table}&id=${id}`, { method: 'DELETE' });
    if (!res.ok) return notify('Could not remove record.');
    if (table === 'wholesale_orders') setOrders((p) => p.filter((r) => r.id !== id));
    if (table === 'enquiries') setEnquiries((p) => p.filter((r) => r.id !== id));
    if (table === 'franchise_applications') setFranchise((p) => p.filter((r) => r.id !== id));
    if (table === 'supplier_applications') setSuppliers((p) => p.filter((r) => r.id !== id));
    if (table === 'b2b_buyers') setBuyers((p) => p.filter((r) => r.id !== id));
    notify(`Deleted record #${id} from ${table}.`);
  };

  const toggleBuyerVerified = async (buyer) => {
    const nextVal = buyer.is_verified ? 0 : 1;
    const res = await fetch('/api/admin/records', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ table: 'b2b_buyers', id: buyer.id, is_verified: nextVal }),
    });
    if (!res.ok) return notify('Failed to update verification.');
    setBuyers((prev) => prev.map((b) => (b.id === buyer.id ? { ...b, is_verified: nextVal } : b)));
    notify(`${buyer.business_name} marked ${nextVal ? 'Verified GST' : 'Pending'}.`);
  };

  const openCreateProduct = (preset = {}) => {
    setProductForm({ ...EMPTY_PRODUCT, ...preset, id: null });
    setProductModalOpen(true);
  };

  const openEditProduct = (prod) => {
    setProductForm({ ...EMPTY_PRODUCT, ...prod });
    setProductModalOpen(true);
  };

  const saveProduct = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const isEdit = Boolean(productForm.id);
      const res = await fetch('/api/admin/products', {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productForm),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || 'Product save failed.');
        return;
      }
      if (isEdit) {
        setProducts((prev) => prev.map((p) => (p.id === data.product.id ? data.product : p)));
        notify(`Updated SKU ${data.product.sku} in live MySQL catalog!`);
      } else {
        setProducts((prev) => [data.product, ...prev]);
        notify(`Published new SKU ${data.product.sku} live!`);
      }
      setProductModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const deleteProduct = async (prod) => {
    const res = await fetch(`/api/admin/products?id=${prod.id}`, { method: 'DELETE' });
    if (!res.ok) return notify('Delete product failed.');
    setProducts((prev) => prev.filter((p) => p.id !== prod.id));
    notify(`Removed SKU ${prod.sku} from catalog.`);
  };

  const saveCategory = async (e) => {
    e.preventDefault();
    const isEdit = Boolean(catForm.id);
    const res = await fetch('/api/admin/categories', {
      method: isEdit ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(catForm),
    });
    const data = await res.json();
    if (!res.ok) return notify(data.error || 'Category save failed.');
    if (isEdit) {
      setCategories((prev) => prev.map((c) => (c.id === data.category.id ? data.category : c)));
      notify(`Updated category "${data.category.name}".`);
    } else {
      setCategories((prev) => [...prev, data.category]);
      notify(`Created category "${data.category.name}".`);
    }
    setCatForm({
      id: null,
      name: '',
      slug: '',
      tagline: '',
      description: '',
      image_url: '/images/products/af-saree-1.jpg',
      subcategory_count: 5,
      display_order: categories.length + 1,
      is_active: 1,
    });
  };

  const toggleCategoryActive = async (cat) => {
    const res = await fetch('/api/admin/categories', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...cat, is_active: cat.is_active ? 0 : 1 }),
    });
    const data = await res.json();
    if (!res.ok) return notify('Failed to toggle category.');
    setCategories((prev) => prev.map((c) => (c.id === cat.id ? data.category : c)));
    notify(`Category "${cat.name}" is now ${data.category.is_active ? 'Visible' : 'Hidden'}.`);
  };

  const handleCreatePromo = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/promo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'create', ...newPromo }),
    });
    const data = await res.json();
    if (!res.ok) return notify(data.error || 'Could not create promo.');
    setPromos((prev) => [
      {
        id: Date.now(),
        code: data.code,
        discount_type: newPromo.discount_type,
        discount_value: Number(newPromo.discount_value),
        min_order_inr: Number(newPromo.min_order_inr),
        description: newPromo.description || `${data.code} Trade Promo`,
        is_active: 1,
      },
      ...prev.filter((p) => p.code !== data.code),
    ]);
    notify(`Promo code ${data.code} activated!`);
    setNewPromo({ code: '', discount_type: 'percent', discount_value: 8, min_order_inr: 15000, description: '' });
  };

  const togglePromo = async (promo) => {
    const nextState = promo.is_active ? 0 : 1;
    const res = await fetch('/api/admin/content', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ entity: 'promo_codes', id: promo.id, is_active: nextState }),
    });
    if (!res.ok) return notify('Promo toggle failed.');
    setPromos((prev) => prev.map((p) => (p.id === promo.id ? { ...p, is_active: nextState } : p)));
    notify(`Promo ${promo.code} ${nextState ? 'Activated' : 'Paused'}.`);
  };

  const deleteContent = async (entity, id) => {
    const res = await fetch(`/api/admin/content?entity=${entity}&id=${id}`, { method: 'DELETE' });
    if (!res.ok) return notify('Delete failed.');
    if (entity === 'blogs') setBlogs((p) => p.filter((x) => x.id !== id));
    if (entity === 'testimonials') setTestimonials((p) => p.filter((x) => x.id !== id));
    if (entity === 'leadership') setLeadership((p) => p.filter((x) => x.id !== id));
    if (entity === 'investor_documents') setInvestorDocs((p) => p.filter((x) => x.id !== id));
    if (entity === 'promo_codes') setPromos((p) => p.filter((x) => x.id !== id));
    notify(`Removed item #${id} from ${entity}.`);
  };

  const createCmsItem = async (entity, payload, resetFn) => {
    const res = await fetch('/api/admin/content', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ entity, ...payload }),
    });
    const data = await res.json();
    if (!res.ok) return notify(data.error || 'Could not save CMS entry.');
    if (entity === 'blogs') setBlogs((p) => [data.row, ...p]);
    if (entity === 'testimonials') setTestimonials((p) => [data.row, ...p]);
    if (entity === 'leadership') setLeadership((p) => [...p, data.row]);
    if (entity === 'investor_documents') setInvestorDocs((p) => [data.row, ...p]);
    notify(`Published new ${entity.replace('_', ' ')} item in MySQL!`);
    resetFn();
  };

  const saveSettingsGroup = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings }),
      });
      const data = await res.json();
      if (!res.ok) return notify(data.error || 'Settings save failed.');
      setSettings(data.settings);
      notify('Live website & Little Wings / Founder settings saved to MySQL!');
    } finally {
      setSaving(false);
    }
  };

  const handleDispatchUpdate = async (order) => {
    const edits = dispatchEdits[order.id] || {};
    const res = await fetch('/api/admin/enterprise', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'update_dispatch',
        id: order.id,
        status: edits.status || order.status,
        transport_partner: edits.transport_partner ?? order.transport_partner ?? 'VRL Logistics',
        lr_number: edits.lr_number ?? order.lr_number ?? '',
      }),
    });
    const data = await res.json();
    if (!res.ok) return notify(data.error || 'Failed to update LR dispatch.');
    setOrders((prev) => prev.map((o) => (o.id === order.id ? data.order : o)));
    notify(`Dispatch / LR synced for ${order.quote_number}!`);
  };

  const handleLogFollowUp = async (order) => {
    const res = await fetch('/api/admin/enterprise', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'log_followup', id: order.id }),
    });
    const data = await res.json();
    if (!res.ok) return notify('Follow-up update failed.');
    setOrders((prev) => prev.map((o) => (o.id === order.id ? data.order : o)));
    notify(`Logged follow-up reminder #${data.order.follow_up_count} for ${order.quote_number}.`);
  };

  const updateEnterpriseStatus = async (action, id, status) => {
    const res = await fetch('/api/admin/enterprise', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, id, status }),
    });
    if (!res.ok) return notify('Status update failed.');
    if (action === 'video_status') {
      setVideoSlots((prev) => prev.map((v) => (v.id === id ? { ...v, status } : v)));
    } else if (action === 'sample_status') {
      setSampleBoxes((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)));
    }
    notify(`Updated #${id} status cleanly.`);
  };

  const handleAddStore = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/admin/enterprise', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'add_store', ...storeForm }),
    });
    const data = await res.json();
    if (!res.ok) return notify(data.error || 'Could not add store.');
    setStores((prev) => [...prev, data.store]);
    setStoreForm({
      brand: 'Ajmera Trends',
      store_name: '',
      city: '',
      state: '',
      address: '',
      phone: '+91-63521-77288',
      sqft: 900,
    });
    notify(`Showroom "${data.store.store_name}" published live to /stores!`);
  };

  const deleteStore = async (id) => {
    const res = await fetch(`/api/admin/enterprise?store_id=${id}`, { method: 'DELETE' });
    if (!res.ok) return notify('Store delete failed.');
    setStores((prev) => prev.filter((s) => s.id !== id));
    notify(`Removed store #${id}.`);
  };

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/admin/enterprise', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'create_admin_user', ...staffForm }),
    });
    const data = await res.json();
    if (!res.ok) return notify(data.error || 'Could not create staff.');
    setStaffUsers((prev) => [...prev, data.user]);
    setStaffForm({ username: '', full_name: '', role: 'sales_manager', password: '' });
    notify(`Created admin user "${data.user.username}" (${data.user.role}).`);
  };

  const handleSignOut = async () => {
    await fetch('/api/admin/auth', { method: 'DELETE' });
    window.location.reload();
  };

  const pendingRecoveryOrders = useMemo(
    () => orders.filter((o) => o.status === 'submitted' || o.status === 'proforma_sent'),
    [orders]
  );

  const NAV_GROUPS = [
    {
      label: 'Command',
      items: [
        { key: 'overview', label: 'Master Overview', icon: LayoutDashboard },
        { key: 'little_wings', label: 'Little Wings Hub', icon: Baby, count: kidsFranchiseLeads.length },
        { key: 'followup', label: 'Recovery Follow-Ups', icon: BellRing, count: pendingRecoveryOrders.length },
      ],
    },
    {
      label: 'Sales & Leads',
      items: [
        { key: 'orders', label: 'Orders & Dispatch LR', icon: Truck, count: orders.length },
        { key: 'franchise', label: 'Franchise Leads', icon: Store, count: franchise.length },
        { key: 'enquiries', label: 'Trade Enquiries', icon: PhoneCall, count: enquiries.length },
        { key: 'logistics_ops', label: 'Video, Kits & Stores', icon: MapPin, count: videoSlots.length + sampleBoxes.length },
        { key: 'buyers', label: 'GST B2B Buyers', icon: Users, count: buyers.length },
        { key: 'suppliers', label: 'Mill Suppliers', icon: Factory, count: suppliers.length },
      ],
    },
    {
      label: 'Catalog & Growth',
      items: [
        { key: 'products', label: 'Products & SKUs', icon: ShoppingBag, count: products.length },
        { key: 'categories', label: 'Categories', icon: Layers, count: categories.length },
        { key: 'reels', label: 'Instagram Reels', icon: Instagram, count: reels.length },
        { key: 'promos', label: 'Promo Engine', icon: Tag, count: promos.length },
      ],
    },
    {
      label: 'Website & Security',
      items: [
        { key: 'cms', label: 'Blogs, Team & Docs', icon: Newspaper },
        { key: 'settings', label: 'Site, Hero & Founder', icon: Sliders },
        { key: 'security', label: 'RBAC & Audit Logs', icon: ShieldCheck, count: staffUsers.length },
      ],
    },
  ];

  return (
    <div className="adm-shell">
      {/* Left Enterprise Sidebar */}
      <aside className={`adm-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="adm-brand">
          <div className="adm-brand-badge">AF</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '15px', lineHeight: 1.15 }}>Ajmera Master Admin</div>
            <div style={{ fontSize: '11px', color: '#fde68a', fontWeight: 600 }}>Full Ecosystem Control</div>
          </div>
        </div>

        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <div className="adm-nav-group-label">{group.label}</div>
            <div className="adm-nav-list">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.key}
                    type="button"
                    className={`adm-nav-item ${activeNav === item.key ? 'active' : ''}`}
                    onClick={() => {
                      setActiveNav(item.key);
                      setSidebarOpen(false);
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '9px' }}>
                      <Icon size={16} />
                      {item.label}
                    </span>
                    {item.count !== undefined && <span className="adm-nav-count">{item.count}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        <div style={{ marginTop: 'auto', borderTop: '1px solid rgba(255,255,255,0.12)', paddingTop: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <Link
            href="/erp-billing"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-sm"
            style={{ width: '100%', background: 'linear-gradient(135deg, #10b981, #059669)', color: '#fff', fontWeight: 700 }}
          >
            ERP &amp; POS Billing ↗
          </Link>
          <Link
            href="/staff-erp"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-sm"
            style={{ width: '100%', background: 'linear-gradient(135deg, #f59e0b, #d97706)', color: '#091326', fontWeight: 800 }}
          >
            Staff HR &amp; Payroll ↗
          </Link>
          <Link
            href="/export-erp"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-sm"
            style={{ width: '100%', background: 'linear-gradient(135deg, #0ea5e9, #0284c7)', color: '#fff', fontWeight: 800 }}
          >
            Global Export ERP ↗
          </Link>
          <a
            href="http://localhost/phpmyadmin/index.php?route=/database/structure&db=ajmera_fashion_db"
            target="_blank"
            rel="noreferrer"
            className="btn btn-gold btn-sm"
            style={{ width: '100%' }}
          >
            <Database size={14} /> Open phpMyAdmin
          </a>
          <Link href="/" target="_blank" rel="noopener noreferrer" className="adm-nav-item" style={{ background: 'rgba(255,255,255,0.06)' }}>
            <span>View Live Website</span>
            <ExternalLink size={14} />
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="btn btn-sm"
            style={{ width: '100%', background: '#991b1b', color: '#fff', fontWeight: 800, border: '1px solid rgba(255,255,255,0.18)' }}
          >
            <LogOut size={14} /> Logout Panel
          </button>
        </div>
      </aside>

      {/* Main Right Workspace */}
      <div className="adm-workspace">
        <header className="adm-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              type="button"
              className="adm-mobile-toggle"
              onClick={() => setSidebarOpen((p) => !p)}
              aria-label="Toggle Admin Menu"
            >
              {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
              Menu
            </button>
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
                ajmera_fashion_db • Live MySQL Sync
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '18px' }}>
                {NAV_GROUPS.flatMap((g) => g.items).find((i) => i.key === activeNav)?.label}
              </div>
            </div>
          </div>

          <div className="adm-search-wrap">
            <Search size={15} color="#64748b" />
            <input
              type="search"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Filter SKUs, buyers, cities, leads..."
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => openCreateProduct()}>
              <Plus size={14} /> Add SKU
            </button>
            <Link
              href="/erp-billing"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-sm"
              style={{ background: '#059669', color: '#fff', fontWeight: 700 }}
            >
              ERP Billing OS <ExternalLink size={12} />
            </Link>
            <Link
              href="/staff-erp"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-sm"
              style={{ background: '#d97706', color: '#fff', fontWeight: 700 }}
            >
              Staff &amp; Salary ERP <ExternalLink size={12} />
            </Link>
            <Link
              href="/export-erp"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-sm"
              style={{ background: '#0284c7', color: '#fff', fontWeight: 700 }}
            >
              Export ERP <ExternalLink size={12} />
            </Link>
            <Link href="/shop" target="_blank" rel="noopener noreferrer" className="adm-btn-icon">
              Online Shop <ExternalLink size={12} />
            </Link>
            <Link href="/kids-franchise" target="_blank" rel="noopener noreferrer" className="adm-btn-icon">
              Little Wings <ExternalLink size={12} />
            </Link>
            <Link href="/founder" target="_blank" rel="noopener noreferrer" className="adm-btn-icon">
              Founder <ExternalLink size={12} />
            </Link>
            <Link href="/" target="_blank" rel="noopener noreferrer" className="adm-btn-icon">
              Storefront <ExternalLink size={12} />
            </Link>
            <span className="adm-pill adm-pill-purple">
              {currentUser.username} • {currentUser.role}
            </span>
            <button type="button" className="adm-btn-icon adm-btn-danger" onClick={handleSignOut} title="Logout">
              <LogOut size={13} /> Logout
            </button>
          </div>
        </header>

        <main className="adm-main">
          {toast && (
            <div className="alert-success" style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: 0 }}>
              <CheckCircle2 size={18} />
              <strong>{toast}</strong>
            </div>
          )}

          {/* ===================== OVERVIEW TAB ===================== */}
          {activeNav === 'overview' && (
            <>
              <div className="adm-kpi-grid">
                <div className="adm-kpi-card">
                  <div className="adm-kpi-top">
                    <span>RFQ Pipeline</span>
                    <FileSpreadsheet size={15} color="#b91c24" />
                  </div>
                  <div className="adm-kpi-val">{formatMoney(livePipeline, 'INR')}</div>
                  <div className="adm-kpi-sub">{orders.length} wholesale proformas</div>
                </div>
                <div className="adm-kpi-card">
                  <div className="adm-kpi-top">
                    <span>Little Wings Leads</span>
                    <Baby size={15} color="#e11d48" />
                  </div>
                  <div className="adm-kpi-val">{kidsFranchiseLeads.length}</div>
                  <div className="adm-kpi-sub">{kidsProducts.length} kids catalog SKUs</div>
                </div>
                <div className="adm-kpi-card">
                  <div className="adm-kpi-top">
                    <span>Franchise Total</span>
                    <Store size={15} color="#13294b" />
                  </div>
                  <div className="adm-kpi-val">{franchise.length}</div>
                  <div className="adm-kpi-sub">Trends + Kids Franchise</div>
                </div>
                <div className="adm-kpi-card">
                  <div className="adm-kpi-top">
                    <span>Trade Enquiries</span>
                    <PhoneCall size={15} color="#0284c7" />
                  </div>
                  <div className="adm-kpi-val">{enquiries.length}</div>
                  <div className="adm-kpi-sub">{buyers.length} registered B2B buyers</div>
                </div>
                <div className="adm-kpi-card">
                  <div className="adm-kpi-top">
                    <span>Live Catalog</span>
                    <ShoppingBag size={15} color="#7c3aed" />
                  </div>
                  <div className="adm-kpi-val">{products.length}</div>
                  <div className="adm-kpi-sub">{categories.filter((c) => c.is_active).length} active categories</div>
                </div>
                <div className="adm-kpi-card">
                  <div className="adm-kpi-top">
                    <span>Active Promos</span>
                    <Tag size={15} color="#059669" />
                  </div>
                  <div className="adm-kpi-val">{promos.filter((p) => p.is_active).length}</div>
                  <div className="adm-kpi-sub">{blogs.length} blogs • {suppliers.length} suppliers</div>
                </div>
              </div>

              <div className="founder-grid" style={{ alignItems: 'start' }}>
                <div className="adm-panel">
                  <div className="adm-panel-head">
                    <h3>Recent Wholesale Orders</h3>
                    <button type="button" className="adm-btn-icon" onClick={() => setActiveNav('orders')}>
                      Manage All
                    </button>
                  </div>
                  <div className="adm-table-wrap">
                    <table className="adm-table">
                      <thead>
                        <tr>
                          <th>Quote</th>
                          <th>Buyer</th>
                          <th>Total</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.slice(0, 6).map((o) => (
                          <tr key={o.id}>
                            <td>
                              <Link href={`/proforma/${o.quote_number}`} target="_blank" style={{ fontWeight: 700, color: '#b91c24' }}>
                                {o.quote_number}
                              </Link>
                            </td>
                            <td>{o.business_name || o.buyer_name}</td>
                            <td><strong>{formatMoney(o.total_inr, 'INR')}</strong></td>
                            <td><span className={statusPillClass(o.status)}>{o.status}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="adm-panel">
                  <div className="adm-panel-head">
                    <h3>Latest Franchise &amp; Kids Leads</h3>
                    <button type="button" className="adm-btn-icon" onClick={() => setActiveNav('little_wings')}>
                      Open Little Wings Hub
                    </button>
                  </div>
                  <div className="adm-table-wrap">
                    <table className="adm-table">
                      <thead>
                        <tr>
                          <th>Applicant</th>
                          <th>Model</th>
                          <th>City</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {franchise.slice(0, 6).map((f) => (
                          <tr key={f.id}>
                            <td><strong>{f.applicant_name}</strong></td>
                            <td>
                              <span className={f.franchise_model === 'kids_franchise' ? 'adm-pill adm-pill-purple' : 'adm-pill adm-pill-blue'}>
                                {f.franchise_model === 'kids_franchise' ? 'Little Wings' : f.franchise_model}
                              </span>
                            </td>
                            <td>{f.city}</td>
                            <td><span className={statusPillClass(f.status)}>{f.status}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ===================== LITTLE WINGS COMMAND HUB ===================== */}
          {activeNav === 'little_wings' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
              <div className="adm-panel" style={{ background: 'linear-gradient(135deg, #fff5f5, #fefce8)', borderColor: '#fecdd3' }}>
                <div className="adm-panel-head" style={{ borderColor: 'rgba(190,18,60,0.12)' }}>
                  <div>
                    <h2 style={{ color: '#9f1239' }}>Little Wings (/kids-franchise) Command Hub</h2>
                    <p style={{ fontSize: '13px', color: '#475569', marginTop: '4px' }}>
                      Manage Little Wings franchise leads, 0–15 years kidswear wholesale SKUs, and live hero metrics synced directly to <strong>/kids-franchise</strong>.
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() =>
                        openCreateProduct({
                          category_slug: 'kids-wear',
                          section_group: 'kids_collection',
                          image_url: '/images/kids/kids-lehenga-choli.jpg',
                          fabric: '100% Bio-Wash Cotton',
                          badge: 'Little Wings Exclusive',
                        })
                      }
                    >
                      <Plus size={14} /> Add Kids SKU
                    </button>
                    <Link href="/kids-franchise" target="_blank" rel="noopener noreferrer" className="btn btn-royal btn-sm">
                      Preview /kids-franchise <ExternalLink size={13} />
                    </Link>
                  </div>
                </div>

                <form onSubmit={saveSettingsGroup} className="form-grid">
                  <div className="form-field form-field-full">
                    <label>Little Wings Hero Headline</label>
                    <input
                      value={settings.lw_headline || ''}
                      onChange={(e) => setSettings({ ...settings, lw_headline: e.target.value })}
                    />
                  </div>
                  <div className="form-field form-field-full">
                    <label>Hero Subheadline</label>
                    <textarea
                      rows={2}
                      value={settings.lw_subheadline || ''}
                      onChange={(e) => setSettings({ ...settings, lw_subheadline: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>Investment Label</label>
                    <input
                      value={settings.lw_investment_label || ''}
                      onChange={(e) => setSettings({ ...settings, lw_investment_label: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>Profit Margin Label</label>
                    <input
                      value={settings.lw_margin_label || ''}
                      onChange={(e) => setSettings({ ...settings, lw_margin_label: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>Store Area Label</label>
                    <input
                      value={settings.lw_area_label || ''}
                      onChange={(e) => setSettings({ ...settings, lw_area_label: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>Break-Even Label</label>
                    <input
                      value={settings.lw_payback_label || ''}
                      onChange={(e) => setSettings({ ...settings, lw_payback_label: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>Little Wings Phone</label>
                    <input
                      value={settings.lw_phone || ''}
                      onChange={(e) => setSettings({ ...settings, lw_phone: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>Little Wings Email</label>
                    <input
                      value={settings.lw_email || ''}
                      onChange={(e) => setSettings({ ...settings, lw_email: e.target.value })}
                    />
                  </div>
                  <div className="form-field-full">
                    <button type="submit" className="btn btn-primary" disabled={saving}>
                      <Save size={15} /> {saving ? 'Saving...' : 'Publish Changes to /kids-franchise'}
                    </button>
                  </div>
                </form>
              </div>

              <div className="adm-panel">
                <div className="adm-panel-head">
                  <h3>Little Wings Franchise Applications ({kidsFranchiseLeads.length})</h3>
                  <button
                    type="button"
                    className="adm-btn-icon"
                    onClick={() => downloadCsv('little-wings-leads.csv', kidsFranchiseLeads)}
                  >
                    <Download size={13} /> Export CSV
                  </button>
                </div>
                <div className="adm-table-wrap">
                  <table className="adm-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Applicant</th>
                        <th>City / State</th>
                        <th>Area</th>
                        <th>Budget</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {kidsFranchiseLeads.map((f) => (
                        <tr key={f.id}>
                          <td>#{f.id}</td>
                          <td>
                            <strong>{f.applicant_name}</strong>
                            <div style={{ fontSize: '11.5px', color: '#64748b' }}>{f.phone}</div>
                          </td>
                          <td>{f.city}{f.state ? `, ${f.state}` : ''}</td>
                          <td>{f.shop_area_sqft || '-'}</td>
                          <td>{f.investment_budget || '-'}</td>
                          <td>
                            <select
                              value={f.status}
                              onChange={(ev) => updateStatus('franchise_applications', f.id, ev.target.value)}
                              style={{ padding: '5px 8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                            >
                              <option value="new">new</option>
                              <option value="reviewing">reviewing</option>
                              <option value="approved">approved</option>
                              <option value="declined">declined</option>
                            </select>
                          </td>
                          <td style={{ display: 'flex', gap: '6px' }}>
                            <a
                              href={`https://api.whatsapp.com/send?phone=${cleanPhone(f.phone)}&text=${encodeURIComponent(
                                `Namaste ${f.applicant_name}, thank you for applying for Little Wings Kids Franchise in ${f.city}. Sharing store layout & ₹20L-₹30L investment deck!`
                              )}`}
                              target="_blank"
                              rel="noreferrer"
                              className="adm-btn-icon"
                            >
                              <MessageCircle size={13} /> WhatsApp
                            </a>
                            <button
                              type="button"
                              className="adm-btn-icon adm-btn-danger"
                              onClick={() => deleteRecord('franchise_applications', f.id)}
                            >
                              <Trash2 size={13} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="adm-panel">
                <div className="adm-panel-head">
                  <h3>Kids Wear Live SKUs ({kidsProducts.length})</h3>
                </div>
                <div className="adm-table-wrap">
                  <table className="adm-table">
                    <thead>
                      <tr>
                        <th>Image</th>
                        <th>SKU</th>
                        <th>Title</th>
                        <th>Rate / Pc</th>
                        <th>MRP</th>
                        <th>Stock</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {kidsProducts.map((p) => (
                        <tr key={p.id}>
                          <td>
                            <img src={p.image_url} alt={p.title} style={{ width: '44px', height: '44px', objectFit: 'cover', borderRadius: '8px' }} />
                          </td>
                          <td><strong>{p.sku}</strong></td>
                          <td>{p.title}</td>
                          <td><strong>{formatMoney(p.unit_price_inr, 'INR')}</strong></td>
                          <td>{formatMoney(p.suggested_mrp_inr, 'INR')}</td>
                          <td><span className={statusPillClass(p.stock_status)}>{p.stock_status}</span></td>
                          <td style={{ display: 'flex', gap: '6px' }}>
                            <button type="button" className="adm-btn-icon" onClick={() => openEditProduct(p)}>
                              <Pencil size={13} /> Edit
                            </button>
                            <button type="button" className="adm-btn-icon adm-btn-danger" onClick={() => deleteProduct(p)}>
                              <Trash2 size={13} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ===================== ORDERS TAB ===================== */}
          {activeNav === 'orders' && (
            <div className="adm-panel">
              <div className="adm-panel-head">
                <h3>Proforma RFQ &amp; Wholesale Orders ({orders.length})</h3>
                <button type="button" className="adm-btn-icon" onClick={() => downloadCsv('ajmera-orders.csv', orders)}>
                  <Download size={14} /> Export CSV
                </button>
              </div>
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Quote #</th>
                      <th>Business / Buyer</th>
                      <th>Value</th>
                      <th>Status &amp; Transport / LR Dispatch</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((o) => {
                      const edits = dispatchEdits[o.id] || {};
                      return (
                      <tr key={o.id}>
                        <td>
                          <Link href={`/proforma/${o.quote_number}`} target="_blank" style={{ color: '#b91c24', fontWeight: 700, textDecoration: 'underline' }}>
                            {o.quote_number}
                          </Link>
                          <div style={{ fontSize: '11px', color: '#64748b' }}>{o.city || o.country}</div>
                        </td>
                        <td>
                          <strong>{o.business_name || o.buyer_name}</strong>
                          <div style={{ fontSize: '11.5px', color: '#64748b' }}>{o.phone} {o.gstin ? `• ${o.gstin}` : ''}</div>
                        </td>
                        <td><strong>{formatMoney(o.total_inr, 'INR')}</strong> ({o.total_pieces} pcs)</td>
                        <td>
                          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                            <select
                              value={edits.status ?? o.status}
                              onChange={(e) => setDispatchEdits({ ...dispatchEdits, [o.id]: { ...edits, status: e.target.value } })}
                              style={{ padding: '4px 7px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                            >
                              <option value="submitted">submitted</option>
                              <option value="proforma_sent">proforma_sent</option>
                              <option value="confirmed">confirmed</option>
                              <option value="dispatched">dispatched</option>
                            </select>
                            <input
                              placeholder="Transport (VRL)"
                              value={edits.transport_partner ?? o.transport_partner ?? ''}
                              onChange={(e) => setDispatchEdits({ ...dispatchEdits, [o.id]: { ...edits, transport_partner: e.target.value } })}
                              style={{ width: '105px', padding: '4px 7px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                            />
                            <input
                              placeholder="LR / Bilte #"
                              value={edits.lr_number ?? o.lr_number ?? ''}
                              onChange={(e) => setDispatchEdits({ ...dispatchEdits, [o.id]: { ...edits, lr_number: e.target.value } })}
                              style={{ width: '105px', padding: '4px 7px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                            />
                            <button type="button" className="adm-btn-icon" onClick={() => handleDispatchUpdate(o)}>
                              <Save size={12} /> Save
                            </button>
                          </div>
                        </td>
                        <td style={{ display: 'flex', gap: '6px' }}>
                          <a
                            href={`https://api.whatsapp.com/send?phone=${cleanPhone(o.phone)}&text=${encodeURIComponent(
                              `Namaste ${o.buyer_name}, your Ajmera Fashion Order ${o.quote_number} (${formatMoney(
                                o.total_inr,
                                'INR'
                              )}) status: ${o.status}${o.lr_number ? ` | Transport: ${o.transport_partner || ''} LR: ${o.lr_number}` : ''}. Track at ${(typeof window !== 'undefined' ? window.location.origin : 'https://ajmera.codeatinfotech.com')}/track-order`
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            className="adm-btn-icon"
                          >
                            <MessageCircle size={13} /> WhatsApp
                          </a>
                          <button type="button" className="adm-btn-icon adm-btn-danger" onClick={() => deleteRecord('wholesale_orders', o.id)}>
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ===================== FRANCHISE LEADS TAB ===================== */}
          {activeNav === 'franchise' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {/* Territory Conflict & Pin-Code Lock Checker */}
              <div className="adm-panel" style={{ background: 'linear-gradient(135deg, #0b162c, #172554)', color: '#fff', border: 'none' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                  <div>
                    <div style={{ fontSize: '11px', fontWeight: 800, color: '#fde68a', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                      <MapPin size={13} style={{ verticalAlign: 'middle', marginRight: '4px' }} /> FOFO Exclusivity &amp; Territory Lock Check
                    </div>
                    <h3 style={{ color: '#fff', fontSize: '18px', marginTop: '4px' }}>Verify City / Pin-Code Availability ({stores.length} Active Stores)</h3>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <input
                      value={territoryQuery}
                      onChange={(e) => setTerritoryQuery(e.target.value)}
                      placeholder="Type City or Pin Code (e.g. Surat, Purnia, Indore)..."
                      style={{ padding: '8px 14px', borderRadius: '999px', border: '1px solid rgba(255,255,255,0.28)', background: '#0f172a', color: '#fff', minWidth: '280px', fontSize: '13px' }}
                    />
                    {territoryQuery.trim().length > 1 && (() => {
                      const q = territoryQuery.trim().toLowerCase();
                      const hits = stores.filter((st) =>
                        `${st.city} ${st.state} ${st.address} ${st.store_name}`.toLowerCase().includes(q)
                      );
                      return hits.length === 0 ? (
                        <span className="adm-pill adm-pill-green">Territory Clear (0 Active Stores)</span>
                      ) : (
                        <span className="adm-pill adm-pill-amber">Overlap Alert: {hits.length} Store(s) Active ({hits.map((h) => h.store_name).join(', ').slice(0, 55)})</span>
                      );
                    })()}
                  </div>
                </div>
              </div>

              <div className="adm-panel">
              <div className="adm-panel-head">
                <h3>All Franchise Applications ({filteredFranchise.length})</h3>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <select
                    value={franchiseFilter}
                    onChange={(e) => setFranchiseFilter(e.target.value)}
                    style={{ padding: '6px 10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                  >
                    <option value="all">All Models</option>
                    <option value="kids_franchise">Little Wings Kids</option>
                    <option value="model_a_12_5l">Model A (₹12.5L)</option>
                    <option value="model_b_26l">Model B (₹26L)</option>
                    <option value="model_c_58l">Model C (₹58L)</option>
                    <option value="model_d_1_12cr">Model D (₹1.12Cr)</option>
                  </select>
                  <button type="button" className="adm-btn-icon" onClick={() => downloadCsv('franchise-applications.csv', filteredFranchise)}>
                    <Download size={14} /> Export CSV
                  </button>
                </div>
              </div>
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Model</th>
                      <th>Applicant</th>
                      <th>City / Territory Lock</th>
                      <th>Budget</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredFranchise.map((f) => {
                      const cityQ = String(f.city || '').trim().toLowerCase();
                      const nearby = cityQ ? stores.filter((st) => String(st.city || '').toLowerCase().includes(cityQ)) : [];
                      return (
                      <tr key={f.id}>
                        <td>#{f.id}</td>
                        <td>
                          <span className={f.franchise_model === 'kids_franchise' ? 'adm-pill adm-pill-purple' : 'adm-pill adm-pill-blue'}>
                            {f.franchise_model}
                          </span>
                        </td>
                        <td><strong>{f.applicant_name}</strong><div style={{ fontSize: '11.5px' }}>{f.phone}</div></td>
                        <td>
                          <div>{f.city}{f.state ? `, ${f.state}` : ''}</div>
                          <span className={nearby.length > 0 ? 'adm-pill adm-pill-amber' : 'adm-pill adm-pill-green'} style={{ marginTop: '3px' }}>
                            {nearby.length > 0 ? `${nearby.length} Active Store(s)` : 'Territory Clear'}
                          </span>
                        </td>
                        <td>{f.investment_budget || '-'}</td>
                        <td>
                          <select
                            value={f.status}
                            onChange={(ev) => updateStatus('franchise_applications', f.id, ev.target.value)}
                            style={{ padding: '5px 8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                          >
                            <option value="new">new</option>
                            <option value="reviewing">reviewing</option>
                            <option value="approved">approved</option>
                            <option value="declined">declined</option>
                          </select>
                        </td>
                        <td style={{ display: 'flex', gap: '6px' }}>
                          <a
                            href={`https://api.whatsapp.com/send?phone=${cleanPhone(f.phone)}&text=${encodeURIComponent(
                              `Namaste ${f.applicant_name}, we received your Ajmera Franchise request (${f.franchise_model}) for ${f.city}.`
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            className="adm-btn-icon"
                          >
                            <MessageCircle size={13} /> WhatsApp
                          </a>
                          <button type="button" className="adm-btn-icon adm-btn-danger" onClick={() => deleteRecord('franchise_applications', f.id)}>
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </tr>
                    );
                    })}
                  </tbody>
                </table>
              </div>
              </div>
            </div>
          )}

          {/* ===================== ENQUIRIES TAB ===================== */}
          {activeNav === 'enquiries' && (
            <div className="adm-panel">
              <div className="adm-panel-head">
                <h3>Trade, Video Call &amp; Contact Enquiries ({enquiries.length})</h3>
                <button type="button" className="adm-btn-icon" onClick={() => downloadCsv('ajmera-enquiries.csv', enquiries)}>
                  <Download size={14} /> Export CSV
                </button>
              </div>
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Type</th>
                      <th>Contact</th>
                      <th>Interest</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {enquiries.map((e) => (
                      <tr key={e.id}>
                        <td>#{e.id}</td>
                        <td><span className="adm-pill adm-pill-amber">{e.enquiry_type}</span></td>
                        <td>
                          <strong>{e.full_name}</strong> ({e.city || '-'})
                          <div style={{ fontSize: '11.5px', color: '#64748b' }}>{e.phone}</div>
                        </td>
                        <td>{e.product_interest || '-'}</td>
                        <td>
                          <select
                            value={e.status}
                            onChange={(ev) => updateStatus('enquiries', e.id, ev.target.value)}
                            style={{ padding: '5px 8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                          >
                            <option value="new">new</option>
                            <option value="contacted">contacted</option>
                            <option value="converted">converted</option>
                            <option value="archived">archived</option>
                          </select>
                        </td>
                        <td style={{ display: 'flex', gap: '6px' }}>
                          <a
                            href={`https://api.whatsapp.com/send?phone=${cleanPhone(e.phone)}&text=${encodeURIComponent(
                              `Namaste ${e.full_name}, thank you for contacting Ajmera Fashion Surat regarding ${e.product_interest || 'wholesale'}.`
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            className="adm-btn-icon"
                          >
                            <MessageCircle size={13} /> Follow-Up
                          </a>
                          <button type="button" className="adm-btn-icon adm-btn-danger" onClick={() => deleteRecord('enquiries', e.id)}>
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ===================== BUYERS TAB + FESTIVAL BROADCAST SEGMENTER ===================== */}
          {activeNav === 'buyers' && (() => {
            const launchProd = products.find((p) => p.sku === broadcastSku) || products[0];
            const buyerCities = ['All', ...Array.from(new Set(buyers.map((b) => b.city).filter(Boolean)))];
            const segmentedBuyers = broadcastCity === 'All' ? buyers : buyers.filter((b) => b.city === broadcastCity);
            const waCampaignMsg = launchProd
              ? `✨ *Ajmera Fashion Surat — New Festive Drop Launch!* ✨\nCatalog: *${launchProd.title}* (SKU: ${launchProd.sku})\nDirect Factory Rate: *₹${launchProd.unit_price_inr}/Pc* (MOQ ${launchProd.moq_pieces} Pcs Set)\nEst. Retail MRP: ₹${launchProd.suggested_mrp_inr}\nOrder / Book Video Call: https://ajmerafashion.com/products/${launchProd.slug}`
              : '';
            return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {/* Festival WhatsApp Broadcast Segmenter */}
              <div className="adm-panel" style={{ background: 'linear-gradient(135deg, #f0fdf4, #ecfeff)', borderColor: '#bbf7d0' }}>
                <div className="adm-panel-head">
                  <div>
                    <h3><MessageCircle size={16} style={{ verticalAlign: 'middle', marginRight: '6px', color: '#16a34a' }} /> Festival &amp; New Lot Launch Broadcast Segmenter</h3>
                    <p style={{ fontSize: '12.5px', color: '#475569', marginTop: '2px' }}>
                      City segment filter karke naye Saree/Kurti lot ka ready-to-send WhatsApp campaign generate aur 1-click launch karein.
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        navigator.clipboard?.writeText(waCampaignMsg);
                        setToast(`Copied WhatsApp Launch Broadcast for ${launchProd?.sku}!`);
                      }}
                    >
                      Copy Campaign Text
                    </button>
                    <button
                      type="button"
                      className="adm-btn-icon"
                      onClick={() => downloadCsv(`broadcast-${broadcastCity.toLowerCase()}.csv`, segmentedBuyers.map((b) => ({ Name: b.owner_name, Shop: b.business_name, Phone: b.phone, City: b.city })))}
                    >
                      <Download size={13} /> Segment List ({segmentedBuyers.length})
                    </button>
                  </div>
                </div>
                <div className="form-grid">
                  <div className="form-field">
                    <label>Target Buyer City Segment</label>
                    <select value={broadcastCity} onChange={(e) => setBroadcastCity(e.target.value)}>
                      {buyerCities.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="form-field">
                    <label>Featured New Arrival SKU</label>
                    <select value={broadcastSku} onChange={(e) => setBroadcastSku(e.target.value)}>
                      {products.slice(0, 25).map((p) => (
                        <option key={p.sku} value={p.sku}>{p.sku} — {p.title} (₹{p.unit_price_inr})</option>
                      ))}
                    </select>
                  </div>
                </div>
                {waCampaignMsg && (
                  <pre style={{ marginTop: '10px', background: '#fff', padding: '10px 12px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '12px', whiteSpace: 'pre-wrap', fontFamily: 'inherit', color: '#0f172a' }}>
                    {waCampaignMsg}
                  </pre>
                )}
              </div>

              <div className="adm-panel">
              <div className="adm-panel-head">
                <h3>Registered B2B Buyers ({segmentedBuyers.length})</h3>
                <button type="button" className="adm-btn-icon" onClick={() => downloadCsv('b2b-buyers.csv', buyers)}>
                  <Download size={14} /> Export CSV
                </button>
              </div>
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Business</th>
                      <th>Owner &amp; Phone</th>
                      <th>GSTIN</th>
                      <th>City / Type</th>
                      <th>Verified</th>
                      <th>Broadcast / Del</th>
                    </tr>
                  </thead>
                  <tbody>
                    {segmentedBuyers.map((b) => (
                      <tr key={b.id}>
                        <td>#{b.id}</td>
                        <td><strong>{b.business_name}</strong></td>
                        <td>{b.owner_name}<div style={{ fontSize: '11.5px', color: '#64748b' }}>{b.phone}</div></td>
                        <td>{b.gstin || '-'}</td>
                        <td>{b.city} ({b.buyer_type})</td>
                        <td>
                          <button
                            type="button"
                            className={b.is_verified ? 'adm-pill adm-pill-green' : 'adm-pill adm-pill-amber'}
                            style={{ border: 'none', cursor: 'pointer' }}
                            onClick={() => toggleBuyerVerified(b)}
                          >
                            {b.is_verified ? 'Verified GST' : 'Verify Now'}
                          </button>
                        </td>
                        <td style={{ display: 'flex', gap: '5px' }}>
                          <a
                            href={`https://api.whatsapp.com/send?phone=${cleanPhone(b.phone)}&text=${encodeURIComponent(waCampaignMsg)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="adm-btn-icon"
                            title="Send Launch Broadcast to this Buyer"
                          >
                            <MessageCircle size={13} color="#16a34a" />
                          </a>
                          <button type="button" className="adm-btn-icon adm-btn-danger" onClick={() => deleteRecord('b2b_buyers', b.id)}>
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              </div>
            </div>
          );
          })()}

          {/* ===================== SUPPLIERS TAB ===================== */}
          {activeNav === 'suppliers' && (
            <div className="adm-panel">
              <div className="adm-panel-head">
                <h3>Mill &amp; Job-Work Suppliers ({suppliers.length})</h3>
              </div>
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Company</th>
                      <th>Contact</th>
                      <th>Category</th>
                      <th>Capacity</th>
                      <th>Status</th>
                      <th>Delete</th>
                    </tr>
                  </thead>
                  <tbody>
                    {suppliers.map((s) => (
                      <tr key={s.id}>
                        <td>#{s.id}</td>
                        <td><strong>{s.company_name}</strong></td>
                        <td>{s.contact_person} ({s.phone})</td>
                        <td>{s.supply_category}</td>
                        <td>{s.monthly_capacity || '-'}</td>
                        <td>
                          <select
                            value={s.status}
                            onChange={(ev) => updateStatus('supplier_applications', s.id, ev.target.value)}
                            style={{ padding: '5px 8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                          >
                            <option value="new">new</option>
                            <option value="reviewing">reviewing</option>
                            <option value="onboarded">onboarded</option>
                          </select>
                        </td>
                        <td>
                          <button type="button" className="adm-btn-icon adm-btn-danger" onClick={() => deleteRecord('supplier_applications', s.id)}>
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ===================== PRODUCTS CRUD TAB ===================== */}
          {activeNav === 'products' && (
            <div className="adm-panel">
              <div className="adm-panel-head">
                <h3>Full Catalog Manager ({filteredProducts.length} SKUs)</h3>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <select
                    value={productCatFilter}
                    onChange={(e) => setProductCatFilter(e.target.value)}
                    style={{ padding: '6px 10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                  >
                    <option value="all">All Categories</option>
                    {categories.map((c) => (
                      <option key={c.slug} value={c.slug}>{c.name}</option>
                    ))}
                  </select>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => openCreateProduct()}>
                    <Plus size={14} /> Add New SKU
                  </button>
                </div>
              </div>
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Photo</th>
                      <th>SKU &amp; Section</th>
                      <th>Title</th>
                      <th>Category</th>
                      <th>Wholesale / MRP</th>
                      <th>MOQ</th>
                      <th>Stock</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <img src={p.image_url} alt={p.title} style={{ width: '44px', height: '44px', objectFit: 'cover', borderRadius: '8px' }} />
                        </td>
                        <td>
                          <strong>{p.sku}</strong>
                          <div style={{ fontSize: '11px', color: '#64748b' }}>{p.section_group}</div>
                        </td>
                        <td>{p.title}</td>
                        <td>{p.category_slug}</td>
                        <td>
                          <strong>{formatMoney(p.unit_price_inr, 'INR')}</strong>
                          <div style={{ fontSize: '11px', color: '#64748b' }}>MRP {formatMoney(p.suggested_mrp_inr, 'INR')}</div>
                        </td>
                        <td>{p.moq_pieces} pcs</td>
                        <td><span className={statusPillClass(p.stock_status)}>{p.stock_status}</span></td>
                        <td style={{ display: 'flex', gap: '6px' }}>
                          <button type="button" className="adm-btn-icon" onClick={() => openEditProduct(p)}>
                            <Pencil size={13} /> Edit
                          </button>
                          <button type="button" className="adm-btn-icon adm-btn-danger" onClick={() => deleteProduct(p)}>
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ===================== CATEGORIES TAB ===================== */}
          {activeNav === 'categories' && (
            <div className="founder-grid" style={{ alignItems: 'start' }}>
              <div className="adm-panel">
                <div className="adm-panel-head">
                  <h3>Website Categories ({categories.length})</h3>
                </div>
                <div className="adm-table-wrap">
                  <table className="adm-table">
                    <thead>
                      <tr>
                        <th>Img</th>
                        <th>Category</th>
                        <th>Order</th>
                        <th>Visible</th>
                        <th>Edit</th>
                      </tr>
                    </thead>
                    <tbody>
                      {categories.map((c) => (
                        <tr key={c.id}>
                          <td>
                            <img src={c.image_url} alt={c.name} style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover' }} />
                          </td>
                          <td>
                            <strong>{c.name}</strong>
                            <div style={{ fontSize: '11.5px', color: '#64748b' }}>/{c.slug}</div>
                          </td>
                          <td>{c.display_order}</td>
                          <td>
                            <button
                              type="button"
                              className={c.is_active ? 'adm-pill adm-pill-green' : 'adm-pill adm-pill-red'}
                              style={{ border: 'none', cursor: 'pointer' }}
                              onClick={() => toggleCategoryActive(c)}
                            >
                              {c.is_active ? 'Active' : 'Hidden'}
                            </button>
                          </td>
                          <td>
                            <button type="button" className="adm-btn-icon" onClick={() => setCatForm(c)}>
                              <Pencil size={13} /> Edit
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="adm-panel">
                <div className="adm-panel-head">
                  <h3>{catForm.id ? `Edit Category #${catForm.id}` : 'Add New Category'}</h3>
                  {catForm.id && (
                    <button
                      type="button"
                      className="adm-btn-icon"
                      onClick={() =>
                        setCatForm({
                          id: null,
                          name: '',
                          slug: '',
                          tagline: '',
                          description: '',
                          image_url: '/images/products/af-saree-1.jpg',
                          subcategory_count: 5,
                          display_order: categories.length + 1,
                          is_active: 1,
                        })
                      }
                    >
                      + Reset
                    </button>
                  )}
                </div>
                <form onSubmit={saveCategory} className="form-grid">
                  <div className="form-field">
                    <label>Category Name *</label>
                    <input
                      required
                      value={catForm.name}
                      onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>Display Order</label>
                    <input
                      type="number"
                      value={catForm.display_order}
                      onChange={(e) => setCatForm({ ...catForm, display_order: e.target.value })}
                    />
                  </div>
                  <div className="form-field form-field-full">
                    <label>Tagline</label>
                    <input
                      value={catForm.tagline || ''}
                      onChange={(e) => setCatForm({ ...catForm, tagline: e.target.value })}
                    />
                  </div>
                  <div className="form-field form-field-full">
                    <label>Image URL</label>
                    <input
                      value={catForm.image_url || ''}
                      onChange={(e) => setCatForm({ ...catForm, image_url: e.target.value })}
                    />
                  </div>
                  <div className="form-field form-field-full">
                    <label>Description</label>
                    <textarea
                      rows={3}
                      value={catForm.description || ''}
                      onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                    />
                  </div>
                  <div className="form-field-full">
                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                      {catForm.id ? 'Update Category in MySQL' : 'Create Category'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* ===================== PROMO ENGINE TAB ===================== */}
          {activeNav === 'promos' && (
            <div className="founder-grid" style={{ alignItems: 'start' }}>
              <div className="adm-panel">
                <div className="adm-panel-head">
                  <h3>Promo &amp; Coupon Engine ({promos.length})</h3>
                </div>
                <div className="adm-table-wrap">
                  <table className="adm-table">
                    <thead>
                      <tr>
                        <th>Code</th>
                        <th>Discount</th>
                        <th>Min Order</th>
                        <th>State</th>
                        <th>Delete</th>
                      </tr>
                    </thead>
                    <tbody>
                      {promos.map((p) => (
                        <tr key={p.id}>
                          <td><strong>{p.code}</strong></td>
                          <td>{p.discount_type === 'flat' ? `₹${p.discount_value} Flat` : `${p.discount_value}% Off`}</td>
                          <td>{formatMoney(p.min_order_inr, 'INR')}</td>
                          <td>
                            <button
                              type="button"
                              className={p.is_active ? 'adm-pill adm-pill-green' : 'adm-pill adm-pill-amber'}
                              style={{ border: 'none', cursor: 'pointer' }}
                              onClick={() => togglePromo(p)}
                            >
                              <Power size={11} /> {p.is_active ? 'Live' : 'Paused'}
                            </button>
                          </td>
                          <td>
                            <button type="button" className="adm-btn-icon adm-btn-danger" onClick={() => deleteContent('promo_codes', p.id)}>
                              <Trash2 size={13} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="adm-panel">
                <div className="adm-panel-head">
                  <h3>Launch Trade Promo Code</h3>
                </div>
                <form onSubmit={handleCreatePromo} className="form-grid">
                  <div className="form-field">
                    <label>Code *</label>
                    <input
                      required
                      value={newPromo.code}
                      onChange={(e) => setNewPromo({ ...newPromo, code: e.target.value.toUpperCase() })}
                      placeholder="e.g. KIDS10"
                    />
                  </div>
                  <div className="form-field">
                    <label>Type</label>
                    <select
                      value={newPromo.discount_type}
                      onChange={(e) => setNewPromo({ ...newPromo, discount_type: e.target.value })}
                    >
                      <option value="percent">Percentage (%)</option>
                      <option value="flat">Flat Amount (₹)</option>
                    </select>
                  </div>
                  <div className="form-field">
                    <label>Value *</label>
                    <input
                      type="number"
                      required
                      value={newPromo.discount_value}
                      onChange={(e) => setNewPromo({ ...newPromo, discount_value: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>Min Order (₹)</label>
                    <input
                      type="number"
                      value={newPromo.min_order_inr}
                      onChange={(e) => setNewPromo({ ...newPromo, min_order_inr: e.target.value })}
                    />
                  </div>
                  <div className="form-field form-field-full">
                    <label>Campaign Note</label>
                    <input
                      value={newPromo.description}
                      onChange={(e) => setNewPromo({ ...newPromo, description: e.target.value })}
                      placeholder="Festive Bulk Discount"
                    />
                  </div>
                  <div className="form-field-full">
                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                      Activate Promo Code
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* ===================== INSTAGRAM REELS & SHORTS AUTO-SYNC MANAGER ===================== */}
          {activeNav === 'reels' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="adm-panel" style={{ background: 'linear-gradient(135deg, #0f172a, #1e293b)', color: '#fff', border: 'none' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '12px' }}>
                  <div>
                    <h3 style={{ color: '#fff', fontSize: '18px' }}><Instagram size={17} style={{ verticalAlign: 'middle', marginRight: '6px', color: '#f472b6' }} /> Auto-Sync Official @ajmerafashion Reels &amp; Shorts</h3>
                    <p style={{ color: '#cbd5e1', fontSize: '12.5px', marginTop: '3px' }}>
                      Meta Instagram Graph Token optional hai—token daalein ya directly live @ajmerafashionsurat official channel feed se latest vertical Reels/Shorts 1-click auto-sync karein.
                    </p>
                  </div>
                  <button type="button" className="btn btn-gold btn-sm" disabled={syncingReels} onClick={handleSyncReels}>
                    <RefreshCw size={14} /> {syncingReels ? 'Syncing Live Reels...' : 'Auto-Sync Live Reels Now'}
                  </button>
                </div>
                <div className="form-grid">
                  <div className="form-field form-field-full">
                    <label style={{ color: '#e2e8f0' }}>Meta Instagram Graph API Access Token (Optional — for direct @ajmerafashion IG Sync)</label>
                    <input
                      value={igTokenInput}
                      onChange={(e) => setIgTokenInput(e.target.value)}
                      placeholder="Paste IGAA... long-lived token (or leave blank to auto-sync official Ajmera Shorts feed)"
                      style={{ background: '#091326', color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }}
                    />
                  </div>
                </div>
              </div>

              <div className="founder-grid" style={{ alignItems: 'start' }}>
                <div className="adm-panel">
                  <div className="adm-panel-head">
                    <h3>Published Shoppable Reels ({reels.length})</h3>
                    <Link href="/reels" target="_blank" className="btn btn-outline btn-sm">Open /reels <ExternalLink size={12} /></Link>
                  </div>
                  <div className="adm-table-wrap">
                    <table className="adm-table">
                      <thead><tr><th>Poster &amp; Title</th><th>Source &amp; Category</th><th>Linked SKU</th><th>Action</th></tr></thead>
                      <tbody>
                        {reels.map((r) => (
                          <tr key={r.id}>
                            <td style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <img src={r.poster_image} alt={r.title} style={{ width: '40px', height: '56px', objectFit: 'cover', borderRadius: '6px' }} />
                              <div>
                                <strong style={{ fontSize: '12.5px' }}>{r.title}</strong>
                                <div style={{ fontSize: '11px', color: '#64748b' }}>{r.embed_code}</div>
                              </div>
                            </td>
                            <td>
                              <span className="adm-pill adm-pill-purple">{r.platform}</span>
                              <div style={{ fontSize: '11.5px', color: '#475569', marginTop: '2px' }}>{r.category_tag}</div>
                            </td>
                            <td style={{ fontSize: '12px' }}>
                              <strong>{r.product_title}</strong>
                              <div style={{ color: '#059669' }}>{r.price_label}</div>
                            </td>
                            <td>
                              <div style={{ display: 'flex', gap: '5px' }}>
                                <a href={r.reel_url} target="_blank" rel="noreferrer" className="adm-btn-icon"><ExternalLink size={12} /></a>
                                <button type="button" className="adm-btn-icon adm-btn-danger" onClick={() => handleDeleteReel(r.id)}><Trash2 size={13} /></button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="adm-panel">
                  <div className="adm-panel-head"><h3>Add Instagram Reel or YouTube Short</h3></div>
                  <form onSubmit={handleAddReel} className="form-grid">
                    <div className="form-field form-field-full">
                      <label>Instagram Reel URL OR YouTube Shorts URL *</label>
                      <input
                        required
                        value={reelForm.reel_url}
                        onChange={(e) => setReelForm({ ...reelForm, reel_url: e.target.value })}
                        placeholder="https://www.instagram.com/reel/CODE/ or youtube.com/shorts/ID"
                      />
                    </div>
                    <div className="form-field form-field-full">
                      <label>Reel Headline *</label>
                      <input
                        required
                        value={reelForm.title}
                        onChange={(e) => setReelForm({ ...reelForm, title: e.target.value })}
                        placeholder="e.g. New Palmera Banarasi Wedding Saree Dispatch"
                      />
                    </div>
                    <div className="form-field">
                      <label>Category Tag</label>
                      <select value={reelForm.category_tag} onChange={(e) => setReelForm({ ...reelForm, category_tag: e.target.value })}>
                        <option value="Sarees">Sarees</option>
                        <option value="Bridal Lehenga">Bridal Lehenga</option>
                        <option value="Suits & Kurtis">Suits &amp; Kurtis</option>
                        <option value="Kids Wear">Kids Wear</option>
                        <option value="Factory Tour">Factory Tour</option>
                        <option value="Trending Reels">Trending Reels</option>
                      </select>
                    </div>
                    <div className="form-field">
                      <label>Poster Image Path</label>
                      <select value={reelForm.poster_image} onChange={(e) => setReelForm({ ...reelForm, poster_image: e.target.value })}>
                        {ASSET_PRESETS.map((img) => <option key={img} value={img}>{img.split('/').pop()}</option>)}
                      </select>
                    </div>
                    <div className="form-field form-field-full">
                      <label>Linked Ajmera Product</label>
                      <select
                        value={reelForm.product_slug}
                        onChange={(e) => {
                          const p = products.find((x) => x.slug === e.target.value);
                          if (p) {
                            setReelForm({ ...reelForm, product_slug: p.slug, product_title: p.title, price_label: `₹${p.unit_price_inr} / Pc` });
                          }
                        }}
                      >
                        {products.slice(0, 20).map((p) => (
                          <option key={p.id} value={p.slug}>{p.title} (₹{p.unit_price_inr})</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-field-full">
                      <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                        <Plus size={14} /> Publish Shoppable Reel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* ===================== BLOGS, TEAM & DOCS CMS TAB ===================== */}
          {activeNav === 'cms' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="tabs-bar">
                {[
                  { key: 'blogs', label: `Blogs (${blogs.length})` },
                  { key: 'testimonials', label: `Buyer Testimonials (${testimonials.length})` },
                  { key: 'leadership', label: `Leadership (${leadership.length})` },
                  { key: 'docs', label: `Investor Docs (${investorDocs.length})` },
                ].map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    className={`tab-pill ${cmsSubTab === t.key ? 'active' : ''}`}
                    onClick={() => setCmsSubTab(t.key)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {cmsSubTab === 'blogs' && (
                <div className="founder-grid" style={{ alignItems: 'start' }}>
                  <div className="adm-panel">
                    <div className="adm-panel-head"><h3>Published Blogs</h3></div>
                    <table className="adm-table">
                      <thead><tr><th>Title</th><th>Category</th><th>Action</th></tr></thead>
                      <tbody>
                        {blogs.map((b) => (
                          <tr key={b.id}>
                            <td>
                              <Link href={`/blogs/${b.slug}`} target="_blank" style={{ fontWeight: 700, color: '#0f172a' }}>
                                {b.title}
                              </Link>
                            </td>
                            <td>{b.category_label}</td>
                            <td>
                              <button type="button" className="adm-btn-icon adm-btn-danger" onClick={() => deleteContent('blogs', b.id)}>
                                <Trash2 size={13} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="adm-panel">
                    <div className="adm-panel-head"><h3>Publish New Blog Article</h3></div>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        createCmsItem('blogs', blogForm, () =>
                          setBlogForm({
                            title: '',
                            category_label: 'Wholesale Guide',
                            excerpt: '',
                            content: '',
                            image_url: '/images/blogs/surat-kurti-manufacturer.png',
                          })
                        );
                      }}
                      className="form-grid"
                    >
                      <div className="form-field form-field-full">
                        <label>Article Title *</label>
                        <input required value={blogForm.title} onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })} />
                      </div>
                      <div className="form-field">
                        <label>Label</label>
                        <input value={blogForm.category_label} onChange={(e) => setBlogForm({ ...blogForm, category_label: e.target.value })} />
                      </div>
                      <div className="form-field">
                        <label>Cover Image Path</label>
                        <input value={blogForm.image_url} onChange={(e) => setBlogForm({ ...blogForm, image_url: e.target.value })} />
                      </div>
                      <div className="form-field form-field-full">
                        <label>Excerpt *</label>
                        <textarea required rows={2} value={blogForm.excerpt} onChange={(e) => setBlogForm({ ...blogForm, excerpt: e.target.value })} />
                      </div>
                      <div className="form-field form-field-full">
                        <label>Full Content</label>
                        <textarea rows={3} value={blogForm.content} onChange={(e) => setBlogForm({ ...blogForm, content: e.target.value })} />
                      </div>
                      <div className="form-field-full">
                        <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Publish Blog</button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {cmsSubTab === 'testimonials' && (
                <div className="founder-grid" style={{ alignItems: 'start' }}>
                  <div className="adm-panel">
                    <div className="adm-panel-head"><h3>Partner Stories</h3></div>
                    <table className="adm-table">
                      <thead><tr><th>Buyer</th><th>City</th><th>Quote</th><th>Delete</th></tr></thead>
                      <tbody>
                        {testimonials.map((t) => (
                          <tr key={t.id}>
                            <td><strong>{t.customer_name}</strong></td>
                            <td>{t.location}</td>
                            <td style={{ maxWidth: '240px', fontSize: '12px' }}>{t.quote}</td>
                            <td>
                              <button type="button" className="adm-btn-icon adm-btn-danger" onClick={() => deleteContent('testimonials', t.id)}>
                                <Trash2 size={13} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="adm-panel">
                    <div className="adm-panel-head"><h3>Add Retailer Testimonial</h3></div>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        createCmsItem('testimonials', testiForm, () =>
                          setTestiForm({
                            customer_name: '',
                            location: '',
                            rating: 5,
                            quote: '',
                            photo_url: '/images/brand/company-story.webp',
                          })
                        );
                      }}
                      className="form-grid"
                    >
                      <div className="form-field"><label>Customer Name *</label><input required value={testiForm.customer_name} onChange={(e) => setTestiForm({ ...testiForm, customer_name: e.target.value })} /></div>
                      <div className="form-field"><label>City / State *</label><input required value={testiForm.location} onChange={(e) => setTestiForm({ ...testiForm, location: e.target.value })} /></div>
                      <div className="form-field form-field-full"><label>Testimonial Quote *</label><textarea required rows={3} value={testiForm.quote} onChange={(e) => setTestiForm({ ...testiForm, quote: e.target.value })} /></div>
                      <div className="form-field-full"><button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Save Testimonial</button></div>
                    </form>
                  </div>
                </div>
              )}

              {cmsSubTab === 'leadership' && (
                <div className="founder-grid" style={{ alignItems: 'start' }}>
                  <div className="adm-panel">
                    <div className="adm-panel-head"><h3>Executive Leadership</h3></div>
                    <table className="adm-table">
                      <thead><tr><th>Leader</th><th>Role</th><th>Delete</th></tr></thead>
                      <tbody>
                        {leadership.map((l) => (
                          <tr key={l.id}>
                            <td><strong>{l.name}</strong></td>
                            <td>{l.role}</td>
                            <td>
                              <button type="button" className="adm-btn-icon adm-btn-danger" onClick={() => deleteContent('leadership', l.id)}>
                                <Trash2 size={13} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="adm-panel">
                    <div className="adm-panel-head"><h3>Add Leadership Profile</h3></div>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        createCmsItem('leadership', leaderForm, () =>
                          setLeaderForm({ name: '', role: '', bio: '', photo_url: '/images/founder/portrait-about.jpg' })
                        );
                      }}
                      className="form-grid"
                    >
                      <div className="form-field"><label>Full Name *</label><input required value={leaderForm.name} onChange={(e) => setLeaderForm({ ...leaderForm, name: e.target.value })} /></div>
                      <div className="form-field"><label>Designation *</label><input required value={leaderForm.role} onChange={(e) => setLeaderForm({ ...leaderForm, role: e.target.value })} /></div>
                      <div className="form-field form-field-full"><label>Short Bio</label><textarea rows={3} value={leaderForm.bio} onChange={(e) => setLeaderForm({ ...leaderForm, bio: e.target.value })} /></div>
                      <div className="form-field-full"><button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Add Leader</button></div>
                    </form>
                  </div>
                </div>
              )}

              {cmsSubTab === 'docs' && (
                <div className="founder-grid" style={{ alignItems: 'start' }}>
                  <div className="adm-panel">
                    <div className="adm-panel-head"><h3>Investor &amp; Compliance Vault</h3></div>
                    <table className="adm-table">
                      <thead><tr><th>Title</th><th>Type</th><th>Year</th><th>Delete</th></tr></thead>
                      <tbody>
                        {investorDocs.map((d) => (
                          <tr key={d.id}>
                            <td><strong>{d.title}</strong></td>
                            <td>{d.doc_type}</td>
                            <td>{d.fiscal_year}</td>
                            <td>
                              <button type="button" className="adm-btn-icon adm-btn-danger" onClick={() => deleteContent('investor_documents', d.id)}>
                                <Trash2 size={13} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="adm-panel">
                    <div className="adm-panel-head"><h3>Publish Investor Document</h3></div>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        createCmsItem('investor_documents', docForm, () =>
                          setDocForm({ title: '', doc_type: 'Corporate Governance', fiscal_year: 'FY 2025-26', summary: '' })
                        );
                      }}
                      className="form-grid"
                    >
                      <div className="form-field form-field-full"><label>Document Title *</label><input required value={docForm.title} onChange={(e) => setDocForm({ ...docForm, title: e.target.value })} /></div>
                      <div className="form-field">
                        <label>Category</label>
                        <select value={docForm.doc_type} onChange={(e) => setDocForm({ ...docForm, doc_type: e.target.value })}>
                          <option value="Annual Reports">Annual Reports</option>
                          <option value="Financial Results">Financial Results</option>
                          <option value="Corporate Governance">Corporate Governance</option>
                          <option value="Trade & Export Compliance">Trade &amp; Export Compliance</option>
                          <option value="Policies">Policies</option>
                        </select>
                      </div>
                      <div className="form-field"><label>Fiscal Year</label><input value={docForm.fiscal_year} onChange={(e) => setDocForm({ ...docForm, fiscal_year: e.target.value })} /></div>
                      <div className="form-field form-field-full"><label>Summary</label><textarea rows={2} value={docForm.summary} onChange={(e) => setDocForm({ ...docForm, summary: e.target.value })} /></div>
                      <div className="form-field-full"><button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Publish Document</button></div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ===================== SITE, HERO & FOUNDER SETTINGS TAB ===================== */}
          {activeNav === 'settings' && (
            <div className="adm-panel">
              <div className="adm-panel-head">
                <div>
                  <h3>Global Storefront, Hero &amp; Founder Portfolio Settings</h3>
                  <p style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>
                    Changes saved here update MySQL (`site_settings`) and reflect live across Header, Storefront, `/kids-franchise`, and `/founder`.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <Link href="/founder" target="_blank" rel="noopener noreferrer" className="btn btn-royal btn-sm">
                    <Award size={14} /> Open /founder
                  </Link>
                </div>
              </div>

              <form onSubmit={saveSettingsGroup} className="form-grid">
                <div className="form-field form-field-full">
                  <label>Top Announcement Marquee Bar (Main Website)</label>
                  <input
                    value={settings.announcement_text || ''}
                    onChange={(e) => setSettings({ ...settings, announcement_text: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Main Hotline Display</label>
                  <input
                    value={settings.brand_phone_display || ''}
                    onChange={(e) => setSettings({ ...settings, brand_phone_display: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>WhatsApp Order Desk (Digits)</label>
                  <input
                    value={settings.brand_whatsapp || ''}
                    onChange={(e) => setSettings({ ...settings, brand_whatsapp: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Trade Email</label>
                  <input
                    value={settings.brand_email || ''}
                    onChange={(e) => setSettings({ ...settings, brand_email: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Hero Promo Note</label>
                  <input
                    value={settings.hero_banner_note || ''}
                    onChange={(e) => setSettings({ ...settings, hero_banner_note: e.target.value })}
                  />
                </div>
                <div className="form-field form-field-full">
                  <label>Surat HQ Address</label>
                  <input
                    value={settings.brand_address || ''}
                    onChange={(e) => setSettings({ ...settings, brand_address: e.target.value })}
                  />
                </div>

                <div className="form-field form-field-full" style={{ borderTop: '1px solid #e2e8f0', paddingTop: '14px', marginTop: '6px' }}>
                  <strong style={{ fontFamily: 'var(--font-display)', fontSize: '16px', color: '#13294b' }}>
                    Founder Portfolio (/founder) Controls
                  </strong>
                </div>
                <div className="form-field form-field-full">
                  <label>Founder Role &amp; Titles</label>
                  <input
                    value={settings.founder_role || ''}
                    onChange={(e) => setSettings({ ...settings, founder_role: e.target.value })}
                  />
                </div>
                <div className="form-field form-field-full">
                  <label>Founder Leadership Quote</label>
                  <input
                    value={settings.founder_quote || ''}
                    onChange={(e) => setSettings({ ...settings, founder_quote: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Founder Direct Phone</label>
                  <input
                    value={settings.founder_phone || ''}
                    onChange={(e) => setSettings({ ...settings, founder_phone: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Founder Direct Email</label>
                  <input
                    value={settings.founder_email || ''}
                    onChange={(e) => setSettings({ ...settings, founder_email: e.target.value })}
                  />
                </div>

                <div className="form-field-full">
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    <Save size={15} /> {saving ? 'Saving to MySQL...' : 'Save All Website Settings'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ===================== FOLLOW-UP & RECOVERY QUEUE TAB ===================== */}
          {activeNav === 'followup' && (
            <div className="adm-panel">
              <div className="adm-panel-head">
                <div>
                  <h3>Pending Proforma Recovery &amp; WhatsApp Follow-Up Queue ({pendingRecoveryOrders.length})</h3>
                  <p style={{ fontSize: '13px', color: '#64748b', marginTop: '3px' }}>
                    Pending quotes awaiting payment/dispatch confirmation. Send 1-click Hindi or English follow-ups and track attempt counts.
                  </p>
                </div>
              </div>
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Quote #</th>
                      <th>Buyer</th>
                      <th>Amount</th>
                      <th>Follow-Ups</th>
                      <th>1-Click Bilingual Recovery</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingRecoveryOrders.map((o) => (
                      <tr key={o.id}>
                        <td><strong>{o.quote_number}</strong><div><span className={statusPillClass(o.status)}>{o.status}</span></div></td>
                        <td><strong>{o.business_name || o.buyer_name}</strong><div style={{ fontSize: '11.5px', color: '#64748b' }}>{o.phone}</div></td>
                        <td><strong>{formatMoney(o.total_inr, 'INR')}</strong></td>
                        <td><span className="adm-pill adm-pill-amber">{o.follow_up_count || 0} reminders</span></td>
                        <td style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                          <a
                            href={`https://api.whatsapp.com/send?phone=${cleanPhone(o.phone)}&text=${encodeURIComponent(
                              `Namaste ${o.buyer_name} ji, aapka Ajmera Fashion Surat quote ${o.quote_number} (${formatMoney(o.total_inr, 'INR')}) ready hai! Aaj dispatch reserve karne ke liye reply karein.`
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            className="adm-btn-icon"
                            onClick={() => handleLogFollowUp(o)}
                          >
                            <MessageCircle size={13} /> Hindi Reminder
                          </a>
                          <a
                            href={`https://api.whatsapp.com/send?phone=${cleanPhone(o.phone)}&text=${encodeURIComponent(
                              `Hello ${o.buyer_name}, gentle reminder for your Ajmera Fashion Proforma ${o.quote_number} (${formatMoney(o.total_inr, 'INR')}). Reply CONFIRM for priority Surat dispatch!`
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            className="adm-btn-icon"
                            onClick={() => handleLogFollowUp(o)}
                          >
                            <MessageCircle size={13} /> English Reminder
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ===================== VIDEO SLOTS, SAMPLE KITS & STORES TAB ===================== */}
          {activeNav === 'logistics_ops' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
              <div className="adm-panel">
                <div className="adm-panel-head">
                  <h3><Video size={17} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> Video Call Slot Calendar ({videoSlots.length})</h3>
                </div>
                <div className="adm-table-wrap">
                  <table className="adm-table">
                    <thead><tr><th>Booking ID</th><th>Buyer &amp; City</th><th>Date &amp; Slot</th><th>Language</th><th>Interest</th><th>Status</th></tr></thead>
                    <tbody>
                      {videoSlots.map((v) => (
                        <tr key={v.id}>
                          <td><strong>{v.booking_code}</strong></td>
                          <td><strong>{v.full_name}</strong> ({v.city})<div style={{ fontSize: '11.5px', color: '#64748b' }}>{v.phone}</div></td>
                          <td>{String(v.preferred_date).slice(0, 10)} • <strong>{v.time_slot}</strong></td>
                          <td><span className="adm-pill adm-pill-purple">{v.language}</span></td>
                          <td>{v.category_interest}</td>
                          <td>
                            <select value={v.status} onChange={(e) => updateEnterpriseStatus('video_status', v.id, e.target.value)} style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
                              <option value="scheduled">scheduled</option>
                              <option value="completed">completed</option>
                              <option value="rescheduled">rescheduled</option>
                              <option value="cancelled">cancelled</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="adm-panel">
                <div className="adm-panel-head">
                  <h3><Package size={17} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> ₹999 Sample Kit Courier Requests ({sampleBoxes.length})</h3>
                </div>
                <div className="adm-table-wrap">
                  <table className="adm-table">
                    <thead><tr><th>Code</th><th>Boutique / Buyer</th><th>Kit &amp; Categories</th><th>Courier City</th><th>Status</th></tr></thead>
                    <tbody>
                      {sampleBoxes.map((s) => (
                        <tr key={s.id}>
                          <td><strong>{s.request_code}</strong></td>
                          <td><strong>{s.full_name}</strong><div style={{ fontSize: '11.5px', color: '#64748b' }}>{s.phone}</div></td>
                          <td>{s.kit_type}<div style={{ fontSize: '11.5px', color: '#64748b' }}>{s.selected_categories}</div></td>
                          <td>{s.city} ({s.pincode})</td>
                          <td>
                            <select value={s.status} onChange={(e) => updateEnterpriseStatus('sample_status', s.id, e.target.value)} style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
                              <option value="new">new</option>
                              <option value="packed">packed</option>
                              <option value="dispatched">dispatched</option>
                              <option value="delivered">delivered</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="founder-grid" style={{ alignItems: 'start' }}>
                <div className="adm-panel">
                  <div className="adm-panel-head"><h3>Showroom Locator ({stores.length})</h3></div>
                  <div className="adm-table-wrap">
                    <table className="adm-table">
                      <thead><tr><th>Brand</th><th>Showroom</th><th>City / State</th><th>Del</th></tr></thead>
                      <tbody>
                        {stores.map((st) => (
                          <tr key={st.id}>
                            <td><span className={st.brand === 'Little Wings' ? 'adm-pill adm-pill-purple' : 'adm-pill adm-pill-red'}>{st.brand}</span></td>
                            <td><strong>{st.store_name}</strong></td>
                            <td>{st.city}, {st.state}</td>
                            <td><button type="button" className="adm-btn-icon adm-btn-danger" onClick={() => deleteStore(st.id)}><Trash2 size={13} /></button></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="adm-panel">
                  <div className="adm-panel-head"><h3>+ Add New Showroom to /stores</h3></div>
                  <form onSubmit={handleAddStore} className="form-grid">
                    <div className="form-field"><label>Brand</label><select value={storeForm.brand} onChange={(e) => setStoreForm({ ...storeForm, brand: e.target.value })}><option value="Ajmera Trends">Ajmera Trends</option><option value="Little Wings">Little Wings</option></select></div>
                    <div className="form-field"><label>Sq.Ft Area</label><input type="number" value={storeForm.sqft} onChange={(e) => setStoreForm({ ...storeForm, sqft: e.target.value })} /></div>
                    <div className="form-field form-field-full"><label>Showroom Name *</label><input required value={storeForm.store_name} onChange={(e) => setStoreForm({ ...storeForm, store_name: e.target.value })} /></div>
                    <div className="form-field"><label>City *</label><input required value={storeForm.city} onChange={(e) => setStoreForm({ ...storeForm, city: e.target.value })} /></div>
                    <div className="form-field"><label>State *</label><input required value={storeForm.state} onChange={(e) => setStoreForm({ ...storeForm, state: e.target.value })} /></div>
                    <div className="form-field form-field-full"><label>Full Address *</label><input required value={storeForm.address} onChange={(e) => setStoreForm({ ...storeForm, address: e.target.value })} /></div>
                    <div className="form-field-full"><button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Publish Showroom Live</button></div>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* ===================== SECURITY, RBAC & AUDIT LOGS TAB ===================== */}
          {activeNav === 'security' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
              <div className="founder-grid" style={{ alignItems: 'start' }}>
                <div className="adm-panel">
                  <div className="adm-panel-head"><h3>Admin Staff Roles ({staffUsers.length})</h3></div>
                  <table className="adm-table">
                    <thead><tr><th>Username</th><th>Full Name</th><th>Role</th><th>State</th></tr></thead>
                    <tbody>
                      {staffUsers.map((u) => (
                        <tr key={u.id}>
                          <td><strong>{u.username}</strong></td>
                          <td>{u.full_name}</td>
                          <td><span className="adm-pill adm-pill-purple">{u.role}</span></td>
                          <td><span className={u.is_active ? 'adm-pill adm-pill-green' : 'adm-pill adm-pill-red'}>{u.is_active ? 'Active' : 'Disabled'}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="adm-panel">
                  <div className="adm-panel-head"><h3>Create Staff Account (Super Admin)</h3></div>
                  <form onSubmit={handleCreateStaff} className="form-grid">
                    <div className="form-field"><label>Username *</label><input required value={staffForm.username} onChange={(e) => setStaffForm({ ...staffForm, username: e.target.value })} /></div>
                    <div className="form-field"><label>Role *</label><select value={staffForm.role} onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })}><option value="sales_manager">sales_manager</option><option value="franchise_head">franchise_head</option><option value="catalog_manager">catalog_manager</option><option value="super_admin">super_admin</option></select></div>
                    <div className="form-field"><label>Full Name *</label><input required value={staffForm.full_name} onChange={(e) => setStaffForm({ ...staffForm, full_name: e.target.value })} /></div>
                    <div className="form-field"><label>Passcode *</label><input required type="password" value={staffForm.password} onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })} /></div>
                    <div className="form-field-full"><button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Create Role Account</button></div>
                  </form>
                </div>
              </div>

              <div className="adm-panel">
                <div className="adm-panel-head"><h3>Recent Admin Audit Activity Log ({auditLogs.length})</h3></div>
                <table className="adm-table">
                  <thead><tr><th>Actor</th><th>Role</th><th>Action</th><th>Target</th><th>Time</th></tr></thead>
                  <tbody>
                    {auditLogs.map((log) => (
                      <tr key={log.id}>
                        <td><strong>{log.actor_name}</strong></td>
                        <td>{log.actor_role}</td>
                        <td>{log.action}</td>
                        <td>{log.target}</td>
                        <td style={{ fontSize: '11.5px', color: '#64748b' }}>{String(log.created_at).slice(0, 19).replace('T', ' ')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ===================== PRODUCT CREATE / EDIT MODAL ===================== */}
      {productModalOpen && (
        <div className="modal-backdrop" onClick={() => setProductModalOpen(false)}>
          <div className="modal-card" style={{ maxWidth: '680px' }} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="modal-head">
              <div>
                <div style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.08em', opacity: 0.8 }}>
                  MySQL Catalog SKU Editor
                </div>
                <h3>{productForm.id ? `Edit ${productForm.sku}` : 'Publish New Wholesale SKU'}</h3>
              </div>
              <button type="button" className="modal-close" onClick={() => setProductModalOpen(false)} aria-label="Close modal">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={saveProduct} className="modal-body form-grid">
              <div className="form-field">
                <label>SKU Code *</label>
                <input
                  required
                  value={productForm.sku}
                  onChange={(e) => setProductForm({ ...productForm, sku: e.target.value.toUpperCase() })}
                  placeholder="e.g. LW-KIDS-409"
                />
              </div>
              <div className="form-field">
                <label>Category *</label>
                <select
                  value={productForm.category_slug}
                  onChange={(e) => setProductForm({ ...productForm, category_slug: e.target.value })}
                >
                  {categories.map((c) => (
                    <option key={c.slug} value={c.slug}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-field form-field-full">
                <label>Product Title *</label>
                <input
                  required
                  value={productForm.title}
                  onChange={(e) => setProductForm({ ...productForm, title: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label>Display Section Group</label>
                <select
                  value={productForm.section_group}
                  onChange={(e) => setProductForm({ ...productForm, section_group: e.target.value })}
                >
                  <option value="catalog">General Catalog</option>
                  <option value="kids_collection">Little Wings Kids Collection</option>
                  <option value="palmera_edit">Palmera Designer Edit</option>
                  <option value="saree_range">Saree Range</option>
                  <option value="suit_range">Suit Range</option>
                  <option value="kurti_range">Kurti Range</option>
                  <option value="latest_arrivals">Latest Arrivals</option>
                </select>
              </div>
              <div className="form-field">
                <label>Stock Status</label>
                <select
                  value={productForm.stock_status}
                  onChange={(e) => setProductForm({ ...productForm, stock_status: e.target.value })}
                >
                  <option value="Ready Stock">Ready Stock</option>
                  <option value="Made to Order">Made to Order</option>
                  <option value="Export Ready">Export Ready</option>
                </select>
              </div>
              <div className="form-field">
                <label>Wholesale Rate / Pc (₹) *</label>
                <input
                  type="number"
                  required
                  value={productForm.unit_price_inr}
                  onChange={(e) => setProductForm({ ...productForm, unit_price_inr: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label>Suggested Retail MRP (₹)</label>
                <input
                  type="number"
                  value={productForm.suggested_mrp_inr}
                  onChange={(e) => setProductForm({ ...productForm, suggested_mrp_inr: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label>MOQ Pieces / Set</label>
                <input
                  type="number"
                  value={productForm.moq_pieces}
                  onChange={(e) => setProductForm({ ...productForm, moq_pieces: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label>Fabric &amp; Badge</label>
                <input
                  value={productForm.fabric}
                  onChange={(e) => setProductForm({ ...productForm, fabric: e.target.value })}
                  placeholder="Fabric"
                />
              </div>
              <div className="form-field form-field-full">
                <label>Image Path (or click a verified asset below)</label>
                <input
                  value={productForm.image_url}
                  onChange={(e) => setProductForm({ ...productForm, image_url: e.target.value })}
                />
                <div className="adm-thumb-grid">
                  {ASSET_PRESETS.map((asset) => (
                    <button
                      key={asset}
                      type="button"
                      className={`adm-thumb-opt ${productForm.image_url === asset ? 'selected' : ''}`}
                      onClick={() => setProductForm({ ...productForm, image_url: asset })}
                      title={asset}
                    >
                      <img src={asset} alt={asset} />
                    </button>
                  ))}
                </div>
              </div>
              <div className="form-field form-field-full">
                <label>Short Description</label>
                <textarea
                  rows={2}
                  value={productForm.short_description}
                  onChange={(e) => setProductForm({ ...productForm, short_description: e.target.value })}
                />
              </div>
              <div className="form-field-full" style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-outline" onClick={() => setProductModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  <Save size={15} /> {saving ? 'Saving...' : productForm.id ? 'Update SKU' : 'Publish SKU'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
