'use client';

import { useMemo, useState } from 'react';
import { Filter, RotateCcw } from 'lucide-react';
import ProductCard from './ProductCard';

export default function ProductsExplorer({ products = [], categories = [] }) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [fabricFilter, setFabricFilter] = useState('all');
  const [occasionFilter, setOccasionFilter] = useState('all');
  const [sortBy, setSortBy] = useState('featured');

  const fabrics = useMemo(
    () => Array.from(new Set(products.map((p) => p.fabric).filter(Boolean))).sort(),
    [products]
  );

  const occasions = useMemo(
    () => Array.from(new Set(products.map((p) => p.occasion).filter(Boolean))).sort(),
    [products]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = products.filter((p) => {
      if (catFilter !== 'all' && p.category_slug !== catFilter) return false;
      if (fabricFilter !== 'all' && p.fabric !== fabricFilter) return false;
      if (occasionFilter !== 'all' && p.occasion !== occasionFilter) return false;
      if (q) {
        const hay = `${p.title} ${p.sku} ${p.fabric} ${p.color_name} ${p.category_slug}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price_asc') {
      list = [...list].sort((a, b) => a.unit_price_inr - b.unit_price_inr);
    } else if (sortBy === 'price_desc') {
      list = [...list].sort((a, b) => b.unit_price_inr - a.unit_price_inr);
    }
    return list;
  }, [products, search, catFilter, fabricFilter, occasionFilter, sortBy]);

  const resetAll = () => {
    setSearch('');
    setCatFilter('all');
    setFabricFilter('all');
    setOccasionFilter('all');
    setSortBy('featured');
  };

  return (
    <div>
      <div className="seo-card" style={{ marginBottom: '28px', background: 'var(--surface)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, color: 'var(--royal-deep)' }}>
            <Filter size={17} />
            Live B2B Catalog Filter ({filtered.length} of {products.length} Catalogs)
          </div>
          <button type="button" onClick={resetAll} className="btn btn-outline btn-sm">
            <RotateCcw size={14} /> Reset Filters
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '12px' }}>
          <div className="form-field">
            <label>Search SKU / Title</label>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="e.g. PAL-ADH, Silk, Kurti"
            />
          </div>

          <div className="form-field">
            <label>Category</label>
            <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
              <option value="all">All 12 Categories</option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label>Fabric</label>
            <select value={fabricFilter} onChange={(e) => setFabricFilter(e.target.value)}>
              <option value="all">All Fabrics</option>
              {fabrics.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label>Occasion</label>
            <select value={occasionFilter} onChange={(e) => setOccasionFilter(e.target.value)}>
              <option value="all">All Occasions</option>
              {occasions.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label>Sort By</label>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="featured">Featured Wholesale</option>
              <option value="price_asc">Factory Price: Low to High</option>
              <option value="price_desc">Factory Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="seo-card" style={{ textAlign: 'center', padding: '44px' }}>
          <h3>No matching wholesale catalogs found</h3>
          <p style={{ margin: '10px 0 18px' }}>Try resetting filters or selecting a broader fabric/category.</p>
          <button type="button" onClick={resetAll} className="btn btn-primary btn-sm">
            Show All Products
          </button>
        </div>
      ) : (
        <div className="cards-grid-4">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} showCatalog />
          ))}
        </div>
      )}
    </div>
  );
}
