'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  MessageCircle,
  PlusCircle,
  Tag,
  CheckCircle2,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';
import { formatMoney } from '@/lib/siteData';

export default function AdminAutomationConsole({
  initialOrders = [],
  initialBuyers = [],
  initialEnquiries = [],
  initialFranchise = [],
  initialSuppliers = [],
  initialPromos = [],
  categories = [],
}) {
  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState(initialOrders);
  const [enquiries, setEnquiries] = useState(initialEnquiries);
  const [franchise, setFranchise] = useState(initialFranchise);
  const [suppliers, setSuppliers] = useState(initialSuppliers);
  const [promos, setPromos] = useState(initialPromos);
  const [toast, setToast] = useState('');

  const [newProduct, setNewProduct] = useState({
    sku: '',
    title: '',
    category_slug: 'saree',
    fabric: 'Viscose Dola Silk',
    color_name: 'Royal Maroon',
    unit_price_inr: 695,
    suggested_mrp_inr: 1299,
    moq_pieces: 4,
    badge: 'New Launch',
  });

  const [newPromo, setNewPromo] = useState({
    code: '',
    discount_type: 'percent',
    discount_value: 5,
    min_order_inr: 15000,
    description: '',
  });

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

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
    notify(`Updated ${table} #${id} to "${status}" in MySQL!`);
  };

  const handlePublishProduct = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newProduct),
    });
    const data = await res.json();
    if (!res.ok) return notify(data.error || 'Could not publish SKU');
    notify(`Published SKU ${newProduct.sku} live into MySQL catalog!`);
    setNewProduct({
      sku: '',
      title: '',
      category_slug: 'saree',
      fabric: 'Viscose Dola Silk',
      color_name: 'Royal Maroon',
      unit_price_inr: 695,
      suggested_mrp_inr: 1299,
      moq_pieces: 4,
      badge: 'New Launch',
    });
  };

  const handleCreatePromo = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/promo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'create', ...newPromo }),
    });
    const data = await res.json();
    if (!res.ok) return notify(data.error || 'Could not create promo code');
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
    notify(`Promo code ${data.code} activated in MySQL!`);
    setNewPromo({ code: '', discount_type: 'percent', discount_value: 5, min_order_inr: 15000, description: '' });
  };

  const cleanPhone = (p) => String(p || '').replace(/\D/g, '');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {toast && (
        <div className="alert-success" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CheckCircle2 size={18} />
          <span>{toast}</span>
        </div>
      )}

      <div className="tabs-bar">
        {[
          { key: 'orders', label: `Proforma Orders (${orders.length})` },
          { key: 'enquiries', label: `Enquiries (${enquiries.length})` },
          { key: 'franchise', label: `Franchise Leads (${franchise.length})` },
          { key: 'buyers', label: `B2B Buyers (${initialBuyers.length})` },
          { key: 'suppliers', label: `Suppliers (${suppliers.length})` },
          { key: 'promos', label: `Promo Engine (${promos.length})` },
          { key: 'publish', label: '+ Publish New SKU' },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            className={`tab-pill ${tab === item.key ? 'active' : ''}`}
            onClick={() => setTab(item.key)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'orders' && (
        <div className="seo-card" style={{ overflowX: 'auto' }}>
          <h3 style={{ marginBottom: '12px' }}>Automated Proforma Order Pipeline</h3>
          <table className="slab-table">
            <thead>
              <tr>
                <th>Quote #</th>
                <th>Business / Buyer</th>
                <th>Phone</th>
                <th>GSTIN</th>
                <th>Total</th>
                <th>Live Status (MySQL)</th>
                <th>Automation</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>
                    <Link href={`/proforma/${o.quote_number}`} style={{ color: 'var(--royal)', fontWeight: 700, textDecoration: 'underline' }}>
                      {o.quote_number}
                    </Link>
                  </td>
                  <td>{o.business_name || o.buyer_name}</td>
                  <td>{o.phone}</td>
                  <td>{o.gstin || '-'}</td>
                  <td><strong>{formatMoney(o.total_inr, 'INR')}</strong> ({o.total_pieces} pcs)</td>
                  <td>
                    <select
                      value={o.status}
                      onChange={(e) => updateStatus('wholesale_orders', o.id, e.target.value)}
                      style={{ padding: '5px 8px', borderRadius: '6px', border: '1px solid var(--border)' }}
                    >
                      <option value="submitted">submitted</option>
                      <option value="proforma_sent">proforma_sent</option>
                      <option value="confirmed">confirmed</option>
                      <option value="dispatched">dispatched</option>
                    </select>
                  </td>
                  <td>
                    <a
                      href={`https://api.whatsapp.com/send?phone=${cleanPhone(o.phone)}&text=${encodeURIComponent(
                        `Namaste ${o.buyer_name}, your Ajmera Fashion Proforma Quote ${o.quote_number} for ${formatMoney(
                          o.total_inr,
                          'INR'
                        )} is ready! View/Print GST Invoice at: ${(typeof window !== 'undefined' ? window.location.origin : 'https://ajmera.codeatinfotech.com')}/proforma/${o.quote_number}`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-outline btn-sm"
                    >
                      <MessageCircle size={13} /> WhatsApp Follow-Up
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'enquiries' && (
        <div className="seo-card" style={{ overflowX: 'auto' }}>
          <h3 style={{ marginBottom: '12px' }}>Wholesale &amp; Video Call Enquiries CRM</h3>
          <table className="slab-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Type</th>
                <th>Name</th>
                <th>Phone</th>
                <th>Interest</th>
                <th>Status (MySQL)</th>
                <th>1-Click Follow-Up</th>
              </tr>
            </thead>
            <tbody>
              {enquiries.map((e) => (
                <tr key={e.id}>
                  <td>#{e.id}</td>
                  <td>{e.enquiry_type}</td>
                  <td><strong>{e.full_name}</strong> ({e.city || '-'})</td>
                  <td>{e.phone}</td>
                  <td>{e.product_interest || '-'}</td>
                  <td>
                    <select
                      value={e.status}
                      onChange={(ev) => updateStatus('enquiries', e.id, ev.target.value)}
                      style={{ padding: '5px 8px', borderRadius: '6px', border: '1px solid var(--border)' }}
                    >
                      <option value="new">new</option>
                      <option value="contacted">contacted</option>
                      <option value="converted">converted</option>
                      <option value="archived">archived</option>
                    </select>
                  </td>
                  <td>
                    <a
                      href={`https://api.whatsapp.com/send?phone=${cleanPhone(e.phone)}&text=${encodeURIComponent(
                        `Namaste ${e.full_name}, thank you for contacting Ajmera Fashion Surat regarding ${
                          e.product_interest || 'wholesale catalog'
                        }. Sharing our latest factory rates & video call link!`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-outline btn-sm"
                    >
                      <MessageCircle size={13} /> Send Follow-Up
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'franchise' && (
        <div className="seo-card" style={{ overflowX: 'auto' }}>
          <h3 style={{ marginBottom: '12px' }}>Ajmera Trends &amp; Little Wings Franchise Pipeline</h3>
          <table className="slab-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Model</th>
                <th>Applicant</th>
                <th>City / State</th>
                <th>Budget</th>
                <th>Status (MySQL)</th>
                <th>Follow-Up</th>
              </tr>
            </thead>
            <tbody>
              {franchise.map((f) => (
                <tr key={f.id}>
                  <td>#{f.id}</td>
                  <td>{f.franchise_model}</td>
                  <td><strong>{f.applicant_name}</strong><div style={{ fontSize: '11.5px' }}>{f.phone}</div></td>
                  <td>{f.city}{f.state ? `, ${f.state}` : ''}</td>
                  <td>{f.investment_budget || '-'}</td>
                  <td>
                    <select
                      value={f.status}
                      onChange={(ev) => updateStatus('franchise_applications', f.id, ev.target.value)}
                      style={{ padding: '5px 8px', borderRadius: '6px', border: '1px solid var(--border)' }}
                    >
                      <option value="new">new</option>
                      <option value="reviewing">reviewing</option>
                      <option value="approved">approved</option>
                      <option value="declined">declined</option>
                    </select>
                  </td>
                  <td>
                    <a
                      href={`https://api.whatsapp.com/send?phone=${cleanPhone(f.phone)}&text=${encodeURIComponent(
                        `Namaste ${f.applicant_name}, we received your Ajmera Franchise application for ${f.city}. Our franchise expansion manager will share territory availability & FOFO ROI sheet.`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-outline btn-sm"
                    >
                      <MessageCircle size={13} /> WhatsApp
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'buyers' && (
        <div className="seo-card" style={{ overflowX: 'auto' }}>
          <h3 style={{ marginBottom: '12px' }}>Verified B2B GST Buyers</h3>
          <table className="slab-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Business Name</th>
                <th>Owner</th>
                <th>Phone</th>
                <th>GSTIN</th>
                <th>Type</th>
                <th>Location</th>
              </tr>
            </thead>
            <tbody>
              {initialBuyers.map((b) => (
                <tr key={b.id}>
                  <td>#{b.id}</td>
                  <td><strong>{b.business_name}</strong></td>
                  <td>{b.owner_name}</td>
                  <td>{b.phone}</td>
                  <td>{b.gstin || '-'}</td>
                  <td>{b.buyer_type}</td>
                  <td>{b.city}, {b.country}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'suppliers' && (
        <div className="seo-card" style={{ overflowX: 'auto' }}>
          <h3 style={{ marginBottom: '12px' }}>Mill &amp; Supplier Onboarding</h3>
          <table className="slab-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Company / Mill</th>
                <th>Contact</th>
                <th>City</th>
                <th>Supply Category</th>
                <th>Capacity</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {suppliers.map((s) => (
                <tr key={s.id}>
                  <td>#{s.id}</td>
                  <td><strong>{s.company_name}</strong></td>
                  <td>{s.contact_person} ({s.phone})</td>
                  <td>{s.city}</td>
                  <td>{s.supply_category}</td>
                  <td>{s.monthly_capacity || '-'}</td>
                  <td>
                    <select
                      value={s.status}
                      onChange={(ev) => updateStatus('supplier_applications', s.id, ev.target.value)}
                      style={{ padding: '5px 8px', borderRadius: '6px', border: '1px solid var(--border)' }}
                    >
                      <option value="new">new</option>
                      <option value="reviewing">reviewing</option>
                      <option value="onboarded">onboarded</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'promos' && (
        <div className="founder-grid" style={{ alignItems: 'start' }}>
          <div className="seo-card">
            <h3 style={{ marginBottom: '12px' }}>Active Trade Promo Codes</h3>
            <table className="slab-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Discount</th>
                  <th>Min Order</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                {promos.map((p) => (
                  <tr key={p.id}>
                    <td><strong>{p.code}</strong></td>
                    <td>{p.discount_type === 'flat' ? `₹${p.discount_value} Flat` : `${p.discount_value}% Off`}</td>
                    <td>{formatMoney(p.min_order_inr, 'INR')}</td>
                    <td>{p.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="seo-card">
            <h3 style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Tag size={18} color="var(--crimson)" /> Launch Flash Promo Code
            </h3>
            <form onSubmit={handleCreatePromo} className="form-grid">
              <div className="form-field">
                <label>Promo Code *</label>
                <input
                  required
                  value={newPromo.code}
                  onChange={(e) => setNewPromo({ ...newPromo, code: e.target.value.toUpperCase() })}
                  placeholder="e.g. WEDDING10"
                />
              </div>
              <div className="form-field">
                <label>Discount Type</label>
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
                <label>Campaign Description</label>
                <input
                  value={newPromo.description}
                  onChange={(e) => setNewPromo({ ...newPromo, description: e.target.value })}
                  placeholder="Wedding Season Extra Discount"
                />
              </div>
              <div className="form-field-full">
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                  Save &amp; Activate Promo Code
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {tab === 'publish' && (
        <div className="seo-card" style={{ maxWidth: '720px' }}>
          <h3 style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <PlusCircle size={18} color="var(--crimson)" /> Publish New Wholesale SKU to Live Catalog
          </h3>
          <form onSubmit={handlePublishProduct} className="form-grid">
            <div className="form-field">
              <label>SKU Code *</label>
              <input
                required
                value={newProduct.sku}
                onChange={(e) => setNewProduct({ ...newProduct, sku: e.target.value.toUpperCase() })}
                placeholder="e.g. PAL-SILK-901"
              />
            </div>
            <div className="form-field">
              <label>Category *</label>
              <select
                value={newProduct.category_slug}
                onChange={(e) => setNewProduct({ ...newProduct, category_slug: e.target.value })}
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
                value={newProduct.title}
                onChange={(e) => setNewProduct({ ...newProduct, title: e.target.value })}
                placeholder="e.g. Kanjivaram Tissue Zari Saree"
              />
            </div>
            <div className="form-field">
              <label>Fabric</label>
              <input
                value={newProduct.fabric}
                onChange={(e) => setNewProduct({ ...newProduct, fabric: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Colorway</label>
              <input
                value={newProduct.color_name}
                onChange={(e) => setNewProduct({ ...newProduct, color_name: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Wholesale Rate / Pc (₹) *</label>
              <input
                type="number"
                required
                value={newProduct.unit_price_inr}
                onChange={(e) => setNewProduct({ ...newProduct, unit_price_inr: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Suggested Retail MRP (₹)</label>
              <input
                type="number"
                value={newProduct.suggested_mrp_inr}
                onChange={(e) => setNewProduct({ ...newProduct, suggested_mrp_inr: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>MOQ (Pieces / Set)</label>
              <input
                type="number"
                value={newProduct.moq_pieces}
                onChange={(e) => setNewProduct({ ...newProduct, moq_pieces: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Badge</label>
              <input
                value={newProduct.badge}
                onChange={(e) => setNewProduct({ ...newProduct, badge: e.target.value })}
              />
            </div>
            <div className="form-field-full" style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <button type="submit" className="btn btn-primary">
                Publish Live to MySQL Catalog
              </button>
              <Link href="/products" className="btn btn-outline btn-sm">
                <ExternalLink size={14} /> View Catalog
              </Link>
              <Link href="/admin" className="btn btn-outline btn-sm">
                <RefreshCw size={14} /> Refresh Counts
              </Link>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
