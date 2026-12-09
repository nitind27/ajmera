'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Search,
  Heart,
  ShoppingBag,
  Eye,
  Plus,
  Minus,
  Trash2,
  X,
  CheckCircle2,
  Tag,
  Truck,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { formatMoney, getVolumeTier } from '@/lib/siteData';
import { useUi } from './UiContext';

export default function OnlineShopClient({ products = [], categories = [] }) {
  const {
    currency,
    resellerMode,
    resellerMarkupPct,
    toggleResellerMode,
    updateResellerMarkup,
    applyResellerMarkup,
  } = useUi();

  const [buyMode, setBuyMode] = useState('single'); // 'single' | 'wholesale'
  const [selectedCat, setSelectedCat] = useState('all');
  const [priceBucket, setPriceBucket] = useState('all');
  const [sortBy, setSortBy] = useState('featured');
  const [searchTerm, setSearchTerm] = useState('');
  const [onlyWishlist, setOnlyWishlist] = useState(false);

  const [wishlist, setWishlist] = useState([]);
  const [bag, setBag] = useState([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [quickItem, setQuickItem] = useState(null);
  const [quickQty, setQuickQty] = useState(1);

  // Promo & Checkout State
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoMsg, setPromoMsg] = useState('');
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);
  const [checkoutForm, setCheckoutForm] = useState({
    buyer_name: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    pincode: '',
    payment_mode: 'UPI / Advance',
  });

  useEffect(() => {
    try {
      const savedBag = localStorage.getItem('ajmera_online_bag_v1');
      if (savedBag) setBag(JSON.parse(savedBag));
      const savedWish = localStorage.getItem('ajmera_online_wish_v1');
      if (savedWish) setWishlist(JSON.parse(savedWish));
    } catch {
      // Ignore storage failures
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('ajmera_online_bag_v1', JSON.stringify(bag));
    } catch {
      // Ignore storage failures
    }
  }, [bag]);

  useEffect(() => {
    try {
      localStorage.setItem('ajmera_online_wish_v1', JSON.stringify(wishlist));
    } catch {
      // Ignore storage failures
    }
  }, [wishlist]);

  const getProductUnitRate = (p, mode = buyMode) => {
    const base = Number(p.unit_price_inr) || 395;
    const rawRate = mode === 'single' ? Math.round(base * 1.12) : base;
    return applyResellerMarkup(rawRate);
  };

  const lookCombos = useMemo(() => {
    const saree = products.find((p) => p.category_slug === 'saree') || products[0];
    const blouse = products.find((p) => p.category_slug === 'blouse') || products[1];
    const petticoat = products.find((p) => p.category_slug === 'petticoat') || products[2];
    const dupatta = products.find((p) => p.category_slug === 'dupatta') || products[3];
    const palmera = products.filter((p) => p.section_group === 'palmera_edit').slice(0, 3);
    const kids = products.filter((p) => p.category_slug === 'kids-wear').slice(0, 3);
    return [
      {
        id: 'combo-bridal',
        tag: 'Festival & Wedding Look',
        title: 'Complete Saree Trousseau Combo (Saree + Blouse + Petticoat + Dupatta)',
        items: [saree, blouse, petticoat, dupatta].filter(Boolean),
      },
      {
        id: 'combo-palmera',
        tag: 'Boutique Bestseller Pack',
        title: 'Palmera Couture 3-Saree Signature Trial Set',
        items: palmera.length ? palmera : products.slice(0, 3),
      },
      {
        id: 'combo-kids',
        tag: 'Little Wings Family Look',
        title: 'Kids Ethnic Festive Sibling Trio (Lehenga + Kurta Set + Party Dress)',
        items: kids.length ? kids : products.slice(3, 6),
      },
    ];
  }, [products]);

  const addComboToBag = (items) => {
    items.forEach((p) => addToBag(p, 1, buyMode));
  };

  const toggleWishlist = (productId) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const addToBag = (product, qty = 1, modeOverride = buyMode) => {
    const rate = getProductUnitRate(product, modeOverride);
    const pcsPerUnit = modeOverride === 'single' ? 1 : Math.max(1, Number(product.moq_pieces) || 4);

    setBag((prev) => {
      const existing = prev.find((i) => i.id === product.id && i.mode === modeOverride);
      if (existing) {
        return prev.map((i) =>
          i.id === product.id && i.mode === modeOverride ? { ...i, qty: i.qty + qty } : i
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          sku: product.sku,
          title: product.title,
          image_url: product.image_url,
          fabric: product.fabric,
          mode: modeOverride,
          unit_price_inr: rate,
          moq_pieces: pcsPerUnit,
          qty,
        },
      ];
    });
    setPlacedOrder(null);
    setBagOpen(true);
  };

  const updateBagQty = (id, mode, delta) => {
    setBag((prev) =>
      prev
        .map((i) => (i.id === id && i.mode === mode ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const removeBagItem = (id, mode) => {
    setBag((prev) => prev.filter((i) => !(i.id === id && i.mode === mode)));
  };

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = products.filter((p) => {
      const catOk = selectedCat === 'all' || p.category_slug === selectedCat;
      const wishOk = !onlyWishlist || wishlist.includes(p.id);
      const rate = getProductUnitRate(p);
      let priceOk = true;
      if (priceBucket === 'under500') priceOk = rate < 500;
      else if (priceBucket === '500to1200') priceOk = rate >= 500 && rate <= 1200;
      else if (priceBucket === 'above1200') priceOk = rate > 1200;

      const textOk =
        !q ||
        `${p.title} ${p.sku} ${p.fabric} ${p.color_name} ${p.category_slug}`.toLowerCase().includes(q);
      return catOk && wishOk && priceOk && textOk;
    });

    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => a.unit_price_inr - b.unit_price_inr);
    }
    if (sortBy === 'price_desc') {
      return [...list].sort((a, b) => b.unit_price_inr - a.unit_price_inr);
    }
    if (sortBy === 'newest') {
      return [...list].sort((a, b) => b.id - a.id);
    }
    return list;
  }, [products, selectedCat, priceBucket, sortBy, searchTerm, onlyWishlist, wishlist, buyMode]);

  const bagTotals = useMemo(() => {
    const totalUnits = bag.reduce((s, i) => s + i.qty, 0);
    const totalPieces = bag.reduce((s, i) => s + i.qty * i.moq_pieces, 0);
    const subtotalInr = bag.reduce(
      (s, i) => s + i.qty * i.moq_pieces * Number(i.unit_price_inr),
      0
    );
    const wholesaleSets = bag
      .filter((i) => i.mode === 'wholesale')
      .reduce((s, i) => s + i.qty, 0);
    const tier = getVolumeTier(wholesaleSets);
    const tierDiscountInr = Math.round((subtotalInr * tier.discountPct) / 100);
    const promoDiscountInr = appliedPromo ? Number(appliedPromo.discount_inr || 0) : 0;
    const taxableInr = Math.max(0, subtotalInr - tierDiscountInr - promoDiscountInr);
    const gstInr = Math.round(taxableInr * 0.05);
    const shippingInr = taxableInr === 0 || taxableInr >= 10000 ? 0 : 199;
    const totalInr = taxableInr + gstInr + shippingInr;
    return {
      totalUnits,
      totalPieces,
      subtotalInr,
      tierDiscountInr,
      promoDiscountInr,
      gstInr,
      shippingInr,
      totalInr,
    };
  }, [bag, appliedPromo]);

  const handleApplyPromo = async (e) => {
    e.preventDefault();
    setPromoMsg('');
    const res = await fetch('/api/promo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: promoInput, subtotal_inr: bagTotals.subtotalInr }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAppliedPromo(null);
      setPromoMsg(data.error || 'Invalid coupon code.');
      return;
    }
    setAppliedPromo(data.promo);
    setPromoMsg(`Applied ${data.promo.code}: saved ${formatMoney(data.promo.discount_inr, currency)}!`);
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    setOrderError('');
    setSubmittingOrder(true);
    try {
      const payload = {
        buyer_name: checkoutForm.buyer_name,
        business_name: 'Online D2C / Boutique Order',
        phone: checkoutForm.phone,
        email: checkoutForm.email,
        city: `${checkoutForm.city} (${checkoutForm.pincode})`,
        country: 'India',
        currency,
        payment_mode: checkoutForm.payment_mode,
        promo_code: appliedPromo?.code || '',
        notes: `Online Store (/shop) • Ship To: ${checkoutForm.address}, ${checkoutForm.city} - ${checkoutForm.pincode}`,
        items: bag.map((i) => ({
          id: i.id,
          sku: i.sku,
          title: `${i.title} [${i.mode === 'single' ? '1 Pc Trial' : 'Bulk Set'}]`,
          sets: i.qty,
          moq_pieces: i.moq_pieces,
          unit_price_inr: i.unit_price_inr,
        })),
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setOrderError(data.error || 'Could not confirm order.');
        return;
      }

      setPlacedOrder({
        quote_number: data.quote_number,
        total_inr: bagTotals.totalInr,
        total_pieces: bagTotals.totalPieces,
      });
      setBag([]);
      setAppliedPromo(null);
      setCheckoutOpen(false);
    } catch {
      setOrderError('Network error while placing order.');
    } finally {
      setSubmittingOrder(false);
    }
  };

  return (
    <section className="section" style={{ paddingTop: '28px' }}>
      <div className="container">
        {/* Category Story Strip (inspired by ajmerafashion.in mobile/web visual strip) */}
        <div className="shop-story-strip" role="tablist" aria-label="Shop categories">
          <button
            type="button"
            className={`shop-story-item ${selectedCat === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedCat('all')}
          >
            <div className="shop-story-ring">
              <img src="/images/products/palmera-adhira-276.png" alt="All Collections" />
            </div>
            <span>All ({products.length})</span>
          </button>

          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`shop-story-item ${selectedCat === cat.slug ? 'active' : ''}`}
              onClick={() => setSelectedCat(cat.slug)}
            >
              <div className="shop-story-ring">
                <img src={cat.image_url} alt={cat.name} />
              </div>
              <span>{cat.name}</span>
            </button>
          ))}
        </div>

        {/* Interactive Toolbar: Mode Toggle, Filters, Search & Shopping Bag Trigger */}
        <div className="shop-toolbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <div className="shop-mode-toggle" role="group" aria-label="Purchase mode">
              <button
                type="button"
                className={`shop-mode-btn ${buyMode === 'single' ? 'active' : ''}`}
                onClick={() => setBuyMode('single')}
              >
                Single-Piece Buy (1 Pc+)
              </button>
              <button
                type="button"
                className={`shop-mode-btn ${buyMode === 'wholesale' ? 'active' : ''}`}
                onClick={() => setBuyMode('wholesale')}
              >
                Wholesale Set (Factory Rate)
              </button>
            </div>

            <button
              type="button"
              className={`btn btn-sm ${onlyWishlist ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setOnlyWishlist((p) => !p)}
            >
              <Heart size={14} fill={onlyWishlist ? '#fff' : 'none'} /> Saved ({wishlist.length})
            </button>

            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: resellerMode ? '#fef3c7' : '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '999px', padding: '4px 10px' }}>
              <button
                type="button"
                onClick={() => toggleResellerMode()}
                style={{ border: 'none', background: 'transparent', fontSize: '12px', fontWeight: 700, color: resellerMode ? '#92400e' : '#334155', cursor: 'pointer' }}
              >
                {resellerMode ? `Reseller Mode ON (+${resellerMarkupPct}%)` : 'Reseller Margin Mode'}
              </button>
              {resellerMode && (
                <select
                  value={resellerMarkupPct}
                  onChange={(e) => updateResellerMarkup(e.target.value)}
                  style={{ border: 'none', background: 'transparent', fontSize: '11.5px', fontWeight: 700, color: '#92400e' }}
                  aria-label="Reseller markup percentage"
                >
                  <option value={20}>+20%</option>
                  <option value={30}>+30%</option>
                  <option value={40}>+40%</option>
                  <option value={50}>+50%</option>
                </select>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', flex: 1, justifyContent: 'flex-end' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '999px', padding: '7px 14px', minWidth: '210px' }}>
              <Search size={14} color="#64748b" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search sarees, kurtis, SKU..."
                style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: '13px', width: '100%' }}
              />
            </div>

            <select
              value={priceBucket}
              onChange={(e) => setPriceBucket(e.target.value)}
              style={{ padding: '8px 12px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '13px' }}
              aria-label="Filter by price"
            >
              <option value="all">All Prices</option>
              <option value="under500">Under ₹500</option>
              <option value="500to1200">₹500 – ₹1,200</option>
              <option value="above1200">Above ₹1,200</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{ padding: '8px 12px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '13px' }}
              aria-label="Sort products"
            >
              <option value="featured">Featured First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="newest">Newest Launches</option>
            </select>

            <button
              type="button"
              onClick={() => setBagOpen(true)}
              className="btn btn-primary btn-sm"
            >
              <ShoppingBag size={15} />
              Shopping Bag ({bagTotals.totalUnits})
            </button>
          </div>
        </div>

        {/* Live Order Confirmation Banner (when order just completed) */}
        {placedOrder && (
          <div className="alert-success" style={{ marginBottom: '24px', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
            <div>
              <strong style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '15.5px' }}>
                <CheckCircle2 size={18} /> Order Confirmed: {placedOrder.quote_number}
              </strong>
              <span style={{ fontSize: '13.5px' }}>
                Total Paid/Billed: <strong>{formatMoney(placedOrder.total_inr, currency)}</strong> ({placedOrder.total_pieces} pcs) • Saved live to Surat Dispatch Desk!
              </span>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <Link href={`/proforma/${placedOrder.quote_number}`} target="_blank" className="btn btn-royal btn-sm">
                View GST Order Invoice <ExternalLink size={13} />
              </Link>
            </div>
          </div>
        )}

        {/* Festival / Bridal "Shop the Look" Complete Combo Bundles */}
        <div style={{ marginBottom: '30px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <div className="eyebrow" style={{ marginBottom: '4px' }}>Shop the Complete Look</div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '22px', color: 'var(--royal-deep)' }}>
                Festival &amp; Bridal Ready-to-Wear Combos
              </h2>
            </div>
            <Link href="/catalog-builder" className="btn btn-outline btn-sm">
              <Sparkles size={14} /> Build Custom PDF WhatsApp Catalog
            </Link>
          </div>

          <div className="cards-grid-3">
            {lookCombos.map((combo) => {
              const comboSum = combo.items.reduce((s, p) => s + getProductUnitRate(p), 0);
              return (
                <div key={combo.id} className="seo-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '18px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="adm-pill adm-pill-red">{combo.tag}</span>
                    <strong style={{ fontSize: '15px', color: '#13294b' }}>{formatMoney(comboSum, currency)}</strong>
                  </div>
                  <strong style={{ fontFamily: 'var(--font-display)', fontSize: '16.5px', lineHeight: 1.3 }}>{combo.title}</strong>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {combo.items.map((item) => (
                      <img
                        key={item.id}
                        src={item.image_url}
                        alt={item.title}
                        style={{ width: '54px', height: '68px', objectFit: 'cover', objectPosition: 'top', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    className="btn btn-gold btn-sm"
                    style={{ marginTop: 'auto' }}
                    onClick={() => addComboToBag(combo.items)}
                  >
                    <ShoppingBag size={14} /> Add {combo.items.length}-Pc Look to Bag
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="seo-card" style={{ textAlign: 'center', padding: '48px 20px' }}>
            <h3 style={{ marginBottom: '8px' }}>No matching products found</h3>
            <p style={{ color: 'var(--ink-muted)', marginBottom: '16px' }}>
              Try clearing your filters or switching categories above.
            </p>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setSelectedCat('all');
                setPriceBucket('all');
                setSearchTerm('');
                setOnlyWishlist(false);
              }}
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="shop-grid">
            {filteredProducts.map((p) => {
              const unitRate = getProductUnitRate(p);
              const mrp = Number(p.suggested_mrp_inr) || Math.round(unitRate * 1.65);
              const savePct = Math.max(15, Math.round(((mrp - unitRate) / mrp) * 100));
              const isSaved = wishlist.includes(p.id);

              return (
                <article key={p.id} className="shop-card">
                  <div className="shop-card-media">
                    <img src={p.image_url} alt={p.title} loading="lazy" />
                    <div className="shop-card-topbadges">
                      <span style={{ background: '#b91c24', color: '#fff', fontSize: '11px', fontWeight: 700, padding: '4px 9px', borderRadius: '999px' }}>
                        {savePct}% OFF Retail
                      </span>
                      <button
                        type="button"
                        className={`shop-wish-btn ${isSaved ? 'saved' : ''}`}
                        onClick={() => toggleWishlist(p.id)}
                        aria-label="Save to Wishlist"
                      >
                        <Heart size={16} fill={isSaved ? '#b91c24' : 'none'} />
                      </button>
                    </div>
                    <div className="shop-quick-hover">
                      <button
                        type="button"
                        onClick={() => {
                          setQuickItem(p);
                          setQuickQty(1);
                        }}
                        className="btn btn-sm"
                        style={{ flex: 1, background: 'rgba(255,255,255,0.94)', color: '#0f172a', fontSize: '12px' }}
                      >
                        <Eye size={13} /> Quick View
                      </button>
                    </div>
                  </div>

                  <div style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', color: '#64748b', fontWeight: 600 }}>
                      <span>{p.sku}</span>
                      <span style={{ color: '#047857' }}>{p.stock_status}</span>
                    </div>

                    <Link
                      href={`/products/${p.slug}`}
                      style={{ fontFamily: 'var(--font-display)', fontSize: '15.5px', fontWeight: 700, color: '#0f172a', lineHeight: 1.3 }}
                    >
                      {p.title}
                    </Link>

                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                      {p.fabric || 'Surat Mill Fabric'} • {p.color_name}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: 'auto', paddingTop: '6px' }}>
                      <strong style={{ fontSize: '19px', color: '#b91c24' }}>
                        {formatMoney(unitRate, currency)}
                      </strong>
                      <span style={{ fontSize: '12px', color: '#94a3b8', textDecoration: 'line-through' }}>
                        {formatMoney(mrp, currency)}
                      </span>
                      <span style={{ fontSize: '11.5px', color: '#475569' }}>
                        {buyMode === 'single' ? '/ 1 Pc' : `/ Pc (${p.moq})`}
                      </span>
                    </div>

                    <button
                      type="button"
                      className="btn btn-royal btn-sm"
                      style={{ width: '100%' }}
                      onClick={() => addToBag(p, 1, buyMode)}
                    >
                      <ShoppingBag size={14} />
                      {buyMode === 'single' ? 'Add 1 Pc to Bag' : 'Add Set to Bag'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick View Modal */}
      {quickItem && (
        <div className="modal-backdrop" onClick={() => setQuickItem(null)}>
          <div className="modal-card" style={{ maxWidth: '760px' }} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="modal-head">
              <div>
                <div style={{ fontSize: '11px', opacity: 0.8 }}>{quickItem.sku} • Direct From Surat</div>
                <h3>{quickItem.title}</h3>
              </div>
              <button type="button" className="modal-close" onClick={() => setQuickItem(null)}>
                <X size={18} />
              </button>
            </div>
            <div className="modal-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '22px', alignItems: 'center' }}>
              <img
                src={quickItem.image_url}
                alt={quickItem.title}
                style={{ width: '100%', aspectRatio: '3 / 4', objectFit: 'cover', objectPosition: 'top', borderRadius: '14px' }}
              />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <span className="adm-pill adm-pill-green">{quickItem.stock_status}</span>
                  <span className="adm-pill adm-pill-blue">{quickItem.fabric}</span>
                </div>
                <p style={{ fontSize: '13.5px', color: 'var(--ink-muted)' }}>{quickItem.short_description}</p>
                <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>
                    {buyMode === 'single' ? 'Single-Piece Direct Rate' : `Wholesale Factory Rate (${quickItem.moq})`}
                  </div>
                  <div style={{ fontSize: '24px', fontWeight: 800, color: '#b91c24' }}>
                    {formatMoney(getProductUnitRate(quickItem), currency)}{' '}
                    <span style={{ fontSize: '13px', color: '#94a3b8', textDecoration: 'line-through', fontWeight: 500 }}>
                      {formatMoney(quickItem.suggested_mrp_inr, currency)} MRP
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '13px', fontWeight: 700 }}>
                    {buyMode === 'single' ? 'Pieces:' : 'Sets:'}
                  </span>
                  <div style={{ display: 'inline-flex', alignItems: 'center', border: '1px solid #cbd5e1', borderRadius: '8px' }}>
                    <button type="button" className="adm-btn-icon" style={{ border: 'none' }} onClick={() => setQuickQty((q) => Math.max(1, q - 1))}>
                      <Minus size={14} />
                    </button>
                    <strong style={{ padding: '0 12px' }}>{quickQty}</strong>
                    <button type="button" className="adm-btn-icon" style={{ border: 'none' }} onClick={() => setQuickQty((q) => q + 1)}>
                      <Plus size={14} />
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    addToBag(quickItem, quickQty, buyMode);
                    setQuickItem(null);
                  }}
                >
                  <ShoppingBag size={16} /> Add to Shopping Bag
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Slide-Out Shopping Bag & Express Checkout Drawer */}
      {bagOpen && (
        <div className="modal-backdrop" style={{ justifyContent: 'flex-end', padding: 0 }} onClick={() => setBagOpen(false)}>
          <div className="shop-bag-drawer" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div style={{ padding: '18px 20px', background: '#13294b', color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '11px', color: '#fde68a', fontWeight: 700, letterSpacing: '0.08em' }}>
                  AJMERA ONLINE STOREFRONT
                </div>
                <strong style={{ fontSize: '18px', fontFamily: 'var(--font-display)' }}>
                  Shopping Bag ({bagTotals.totalUnits} items • {bagTotals.totalPieces} pcs)
                </strong>
              </div>
              <button type="button" className="modal-close" onClick={() => setBagOpen(false)} aria-label="Close bag">
                <X size={18} />
              </button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {bag.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 12px', color: '#64748b' }}>
                  <ShoppingBag size={40} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
                  <p>Your shopping bag is currently empty.</p>
                </div>
              ) : (
                bag.map((item) => (
                  <div
                    key={`${item.id}-${item.mode}`}
                    style={{ display: 'flex', gap: '12px', paddingBottom: '12px', borderBottom: '1px solid #f1f5f9' }}
                  >
                    <img
                      src={item.image_url}
                      alt={item.title}
                      style={{ width: '64px', height: '80px', objectFit: 'cover', borderRadius: '8px', flexShrink: 0 }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: '13.5px', lineHeight: 1.3 }}>{item.title}</div>
                      <div style={{ fontSize: '11.5px', color: '#64748b', margin: '3px 0' }}>
                        {item.mode === 'single' ? 'Single-Piece Buy' : `Wholesale (${item.moq_pieces} pcs/set)`} • {formatMoney(item.unit_price_inr, currency)} / pc
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '6px' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', border: '1px solid #cbd5e1', borderRadius: '6px' }}>
                          <button type="button" onClick={() => updateBagQty(item.id, item.mode, -1)} style={{ padding: '4px 8px', border: 'none', background: 'none', cursor: 'pointer' }}>
                            <Minus size={12} />
                          </button>
                          <span style={{ padding: '0 8px', fontSize: '12.5px', fontWeight: 700 }}>{item.qty}</span>
                          <button type="button" onClick={() => updateBagQty(item.id, item.mode, 1)} style={{ padding: '4px 8px', border: 'none', background: 'none', cursor: 'pointer' }}>
                            <Plus size={12} />
                          </button>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <strong>{formatMoney(item.qty * item.moq_pieces * item.unit_price_inr, currency)}</strong>
                          <button type="button" onClick={() => removeBagItem(item.id, item.mode)} style={{ border: 'none', background: 'none', color: '#be123c', cursor: 'pointer' }}>
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}

              {bag.length > 0 && (
                <>
                  <form onSubmit={handleApplyPromo} style={{ display: 'flex', gap: '8px' }}>
                    <input
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                      placeholder="Promo code (e.g. FESTIVE5)"
                      style={{ flex: 1, padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                    />
                    <button type="submit" className="btn btn-outline btn-sm">
                      <Tag size={13} /> Apply
                    </button>
                  </form>
                  {promoMsg && <div style={{ fontSize: '12px', color: appliedPromo ? '#047857' : '#be123c', fontWeight: 600 }}>{promoMsg}</div>}

                  {checkoutOpen && (
                    <form onSubmit={handleCheckoutSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px', background: '#f8fafc', padding: '14px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                      <strong style={{ fontSize: '14px', color: '#13294b' }}>Delivery &amp; Order Details</strong>
                      {orderError && <div style={{ color: '#b91c24', fontSize: '12.5px', fontWeight: 600 }}>{orderError}</div>}
                      <input required placeholder="Full Name *" value={checkoutForm.buyer_name} onChange={(e) => setCheckoutForm({ ...checkoutForm, buyer_name: e.target.value })} style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                      <input required placeholder="Phone / WhatsApp *" value={checkoutForm.phone} onChange={(e) => setCheckoutForm({ ...checkoutForm, phone: e.target.value })} style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                      <input type="email" placeholder="Email for GST Invoice" value={checkoutForm.email} onChange={(e) => setCheckoutForm({ ...checkoutForm, email: e.target.value })} style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                      <input required placeholder="Delivery Address *" value={checkoutForm.address} onChange={(e) => setCheckoutForm({ ...checkoutForm, address: e.target.value })} style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                        <input required placeholder="City *" value={checkoutForm.city} onChange={(e) => setCheckoutForm({ ...checkoutForm, city: e.target.value })} style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                        <input required placeholder="PIN Code *" value={checkoutForm.pincode} onChange={(e) => setCheckoutForm({ ...checkoutForm, pincode: e.target.value })} style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                      </div>
                      <select value={checkoutForm.payment_mode} onChange={(e) => setCheckoutForm({ ...checkoutForm, payment_mode: e.target.value })} style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                        <option value="UPI / Advance">UPI / Instant Online Pay</option>
                        <option value="NEFT / RTGS">NEFT / Bank Transfer</option>
                        <option value="B2B Credit Terms">B2B Trade Account</option>
                      </select>
                      <button type="submit" className="btn btn-primary" disabled={submittingOrder}>
                        {submittingOrder ? 'Placing Order...' : `Confirm Order • ${formatMoney(bagTotals.totalInr, currency)}`}
                      </button>
                    </form>
                  )}
                </>
              )}
            </div>

            {bag.length > 0 && (
              <div style={{ padding: '16px 20px', background: '#f8fafc', borderTop: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Subtotal</span>
                  <span>{formatMoney(bagTotals.subtotalInr, currency)}</span>
                </div>
                {bagTotals.tierDiscountInr > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#047857' }}>
                    <span>Wholesale Volume Savings</span>
                    <span>-{formatMoney(bagTotals.tierDiscountInr, currency)}</span>
                  </div>
                )}
                {bagTotals.promoDiscountInr > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#047857' }}>
                    <span>Coupon ({appliedPromo?.code})</span>
                    <span>-{formatMoney(bagTotals.promoDiscountInr, currency)}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>5% Apparel GST</span>
                  <span>{formatMoney(bagTotals.gstInr, currency)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}><Truck size={13} /> Shipping</span>
                  <span>{bagTotals.shippingInr === 0 ? 'FREE Dispatch' : formatMoney(bagTotals.shippingInr, currency)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '17px', fontWeight: 800, paddingTop: '6px', borderTop: '1px solid #cbd5e1', color: '#0f172a' }}>
                  <span>Grand Total</span>
                  <span>{formatMoney(bagTotals.totalInr, currency)}</span>
                </div>
                {!checkoutOpen && (
                  <button type="button" className="btn btn-primary" style={{ marginTop: '8px', width: '100%' }} onClick={() => setCheckoutOpen(true)}>
                    Proceed to Checkout <ArrowRight size={15} />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
