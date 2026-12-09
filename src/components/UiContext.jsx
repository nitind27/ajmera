'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { getVolumeTier, LANGUAGES } from '@/lib/siteData';

const UiContext = createContext(null);

export function UiProvider({ children }) {
  const [enquiryModal, setEnquiryModal] = useState({
    open: false,
    type: 'wholesale',
    productInterest: '',
  });
  const [videoModal, setVideoModal] = useState({
    open: false,
    videoId: '',
    title: '',
  });
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [currency, setCurrency] = useState('INR');
  const [lang, setLang] = useState('en');
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [shortlist, setShortlist] = useState([]);
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [siteSettings, setSiteSettings] = useState(null);
  const [resellerMode, setResellerMode] = useState(false);
  const [resellerMarkupPct, setResellerMarkupPct] = useState(30);

  useEffect(() => {
    fetch('/api/admin/settings')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.settings) setSiteSettings(d.settings);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('ajmera_quote_cart_v1');
      if (saved) setCartItems(JSON.parse(saved));
      const savedSl = localStorage.getItem('ajmera_shortlist_v1');
      if (savedSl) setShortlist(JSON.parse(savedSl));
      const savedCur = localStorage.getItem('ajmera_currency_v1');
      if (savedCur) setCurrency(savedCur);
      const savedLang = localStorage.getItem('ajmera_lang_v1');
      if (savedLang && LANGUAGES[savedLang]) setLang(savedLang);
      const savedRes = localStorage.getItem('ajmera_reseller_v1');
      if (savedRes) {
        const parsed = JSON.parse(savedRes);
        setResellerMode(Boolean(parsed.enabled));
        if (parsed.markup) setResellerMarkupPct(Number(parsed.markup));
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('ajmera_quote_cart_v1', JSON.stringify(cartItems));
    } catch {
      // Ignore storage errors
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      localStorage.setItem('ajmera_shortlist_v1', JSON.stringify(shortlist));
    } catch {
      // Ignore storage errors
    }
  }, [shortlist]);

  const changeCurrency = (code) => {
    setCurrency(code);
    try {
      localStorage.setItem('ajmera_currency_v1', code);
    } catch {
      // Ignore storage errors
    }
  };

  const changeLang = (code) => {
    if (!LANGUAGES[code]) return;
    setLang(code);
    try {
      localStorage.setItem('ajmera_lang_v1', code);
    } catch {
      // Ignore storage errors
    }
  };

  const toggleResellerMode = (forceVal = null, markupOverride = null) => {
    setResellerMode((prev) => {
      const next = forceVal !== null ? Boolean(forceVal) : !prev;
      const mk = markupOverride !== null ? Number(markupOverride) : resellerMarkupPct;
      if (markupOverride !== null) setResellerMarkupPct(mk);
      try {
        localStorage.setItem('ajmera_reseller_v1', JSON.stringify({ enabled: next, markup: mk }));
      } catch {}
      return next;
    });
  };

  const updateResellerMarkup = (pct) => {
    const val = Math.max(5, Math.min(150, Number(pct) || 30));
    setResellerMarkupPct(val);
    try {
      localStorage.setItem('ajmera_reseller_v1', JSON.stringify({ enabled: resellerMode, markup: val }));
    } catch {}
  };

  const applyResellerMarkup = (baseInr) => {
    const amt = Number(baseInr) || 0;
    if (!resellerMode) return amt;
    return Math.round(amt * (1 + resellerMarkupPct / 100));
  };

  const toggleShortlist = (product) => {
    setShortlist((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) return prev.filter((p) => p.id !== product.id);
      return [...prev, product];
    });
  };

  const isShortlisted = (productId) => shortlist.some((p) => p.id === productId);

  const addToQuoteCart = (product, setsToAdd = 1, openDrawer = true) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.id === product.id ? { ...i, sets: i.sets + setsToAdd } : i
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          sku: product.sku,
          title: product.title,
          slug: product.slug,
          category_slug: product.category_slug,
          image_url: product.image_url,
          unit_price_inr: Number(product.unit_price_inr) || 395,
          moq_pieces: Number(product.moq_pieces) || 4,
          sets: setsToAdd,
        },
      ];
    });
    if (openDrawer) setCartOpen(true);
  };

  const addBundleToQuoteCart = (productsList) => {
    setCartItems((prev) => {
      const next = [...prev];
      for (const item of productsList) {
        const product = item?.product ? item.product : item;
        const qty = Math.max(1, Number(item?.sets ?? product?.sets) || 1);
        const idx = next.findIndex((i) => i.id === product.id);
        if (idx >= 0) {
          next[idx] = { ...next[idx], sets: next[idx].sets + qty };
        } else {
          next.push({
            id: product.id,
            sku: product.sku,
            title: product.title,
            slug: product.slug,
            category_slug: product.category_slug,
            image_url: product.image_url,
            unit_price_inr: Number(product.unit_price_inr) || 395,
            moq_pieces: Number(product.moq_pieces) || 4,
            sets: qty,
          });
        }
      }
      return next;
    });
    setCartOpen(true);
  };

  const updateSets = (productId, newSets) => {
    if (newSets < 1) return;
    setCartItems((prev) =>
      prev.map((i) => (i.id === productId ? { ...i, sets: newSets } : i))
    );
  };

  const removeFromCart = (productId) => {
    setCartItems((prev) => prev.filter((i) => i.id !== productId));
  };

  const clearCart = () => {
    setCartItems([]);
    setAppliedPromo(null);
  };

  const totalSets = cartItems.reduce((sum, i) => sum + i.sets, 0);
  const totalPieces = cartItems.reduce((sum, i) => sum + i.sets * i.moq_pieces, 0);
  const subtotalInr = cartItems.reduce(
    (sum, i) => sum + i.sets * i.moq_pieces * i.unit_price_inr,
    0
  );
  const tier = getVolumeTier(totalSets);
  const discountInr = Math.round((subtotalInr * tier.discountPct) / 100);

  let promoDiscountInr = 0;
  if (appliedPromo && subtotalInr >= (appliedPromo.min_order_inr || 0)) {
    promoDiscountInr =
      appliedPromo.discount_type === 'flat'
        ? Math.min(subtotalInr - discountInr, appliedPromo.discount_value)
        : Math.round(((subtotalInr - discountInr) * appliedPromo.discount_value) / 100);
  }

  const taxableInr = Math.max(0, subtotalInr - discountInr - promoDiscountInr);
  const gstInr = Math.round(taxableInr * 0.05);
  const totalInr = taxableInr + gstInr;

  const openEnquiry = (type = 'wholesale', productInterest = '') => {
    setEnquiryModal({ open: true, type, productInterest });
  };

  const closeEnquiry = () => {
    setEnquiryModal((prev) => ({ ...prev, open: false }));
  };

  const openVideo = (videoId, title = '') => {
    setVideoModal({ open: true, videoId, title });
  };

  const closeVideo = () => {
    setVideoModal({ open: false, videoId: '', title: '' });
  };

  const openQuickView = (product) => setQuickViewProduct(product || null);
  const closeQuickView = () => setQuickViewProduct(null);

  return (
    <UiContext.Provider
      value={{
        enquiryModal,
        openEnquiry,
        closeEnquiry,
        videoModal,
        openVideo,
        closeVideo,
        quickViewProduct,
        openQuickView,
        closeQuickView,
        currency,
        changeCurrency,
        lang,
        changeLang,
        t: LANGUAGES[lang] || LANGUAGES.en,
        shortlist,
        toggleShortlist,
        isShortlisted,
        cartOpen,
        setCartOpen,
        cartItems,
        addToQuoteCart,
        addBundleToQuoteCart,
        updateSets,
        removeFromCart,
        clearCart,
        appliedPromo,
        setAppliedPromo,
        siteSettings,
        setSiteSettings,
        resellerMode,
        resellerMarkupPct,
        toggleResellerMode,
        updateResellerMarkup,
        applyResellerMarkup,
        cartSummary: {
          totalSets,
          totalPieces,
          subtotalInr,
          tier,
          discountInr,
          promoDiscountInr,
          gstInr,
          totalInr,
        },
      }}
    >
      {children}
    </UiContext.Provider>
  );
}

export function useUi() {
  const ctx = useContext(UiContext);
  if (!ctx) throw new Error('useUi must be used inside UiProvider');
  return ctx;
}
