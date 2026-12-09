export const BRAND = {
  name: 'Ajmera Fashion Limited',
  shortName: 'Ajmera Fashion',
  cin: 'CIN: U17299GJ2022PLC129445',
  taglineHindi: 'सम्मान भरी सुंदरता',
  phoneDisplay: '+91-884-942-9440',
  phoneHref: 'tel:+91-884-942-9440',
  corporatePhone: '+91-63589-07210',
  franchisePhone: '+91-63521-77288',
  email: 'trade@afsurat.com',
  investorEmail: 'investors@afsurat.com',
  whatsappNumber: '918849429440',
  videoCallWhatsapp: '919016230468',
  address: 'G-1, Ground Floor & Tower B (701-706), Surana 101, Sahara Darwaja, Ring Road, Surat, Gujarat - 395002',
  brochurePdf: '/docs/brochure.pdf',
  brochureCover: '/images/brand/brochure-cover.jpg',
  logo: '/images/brand/logo.png',
  announcement:
    'Surat’s #1 Factory-Direct Textile Hub • 32+ Years Legacy • 250+ Ajmera Trends Stores • 30+ Export Countries • GST Invoicing & 24-Hr Dispatch',
  socials: {
    youtube: 'https://www.youtube.com/@ajmerafashionsurat',
    youtubeGallery: 'https://www.youtube.com/c/AjmeraFashionSyntheticSareeManufacturer',
    facebook: 'https://www.facebook.com/ajmerafashionofficial',
    instagram: 'https://www.instagram.com/ajmerafashion/',
    linkedin: 'https://in.linkedin.com/company/ajmerafashionofficial',
  },
  otherWebsites: [
    { label: 'Ajay Ajmera Official', url: 'https://ajayajmera.com/' },
    { label: 'Little Wings Kids', url: 'https://littlewings.co' },
  ],
};

export const CURRENCIES = {
  INR: { code: 'INR', symbol: '₹', rate: 1, label: 'INR (₹)' },
  USD: { code: 'USD', symbol: '$', rate: 0.0118, label: 'USD ($)' },
  AED: { code: 'AED', symbol: 'AED ', rate: 0.0433, label: 'AED' },
  GBP: { code: 'GBP', symbol: '£', rate: 0.0093, label: 'GBP (£)' },
};

export function formatMoney(amountInr, currencyCode = 'INR') {
  const cur = CURRENCIES[currencyCode] || CURRENCIES.INR;
  const converted = Math.round((Number(amountInr) || 0) * cur.rate);
  if (currencyCode === 'INR') {
    return `₹${converted.toLocaleString('en-IN')}`;
  }
  return `${cur.symbol}${converted.toLocaleString('en-US')}`;
}

export function getVolumeTier(totalSets) {
  if (totalSets >= 20) return { label: 'Super-Stockist Tier (20+ Sets)', discountPct: 12 };
  if (totalSets >= 5) return { label: 'Wholesale Bulk Tier (5–19 Sets)', discountPct: 6 };
  return { label: 'Retail Starter Tier (1–4 Sets)', discountPct: 0 };
}

export const HERO_SLIDES = [
  {
    id: 1,
    image: '/images/hero/courtyard-campaign.png',
    badge: 'Palmera Couture 2026',
    title: 'Factory-Direct Luxury Sarees & Bridal Ethnic',
    subtitle: 'Order curated 4-piece & 8-piece sets at Surat mill rates with volume discounts up to 12% off.',
    ctaLabel: 'Browse Live Catalog',
    ctaHref: '/products',
  },
  {
    id: 2,
    image: '/images/hero/slide-1-wedding-saree.png',
    badge: 'Wedding Collection',
    title: 'Timeless Bridal & Banarasi Weaves',
    subtitle: 'Over 66+ saree varieties engineered for boutique showrooms and wedding trousseaus.',
    ctaLabel: 'Explore Sarees',
    ctaHref: '/category/saree',
  },
  {
    id: 3,
    image: '/images/hero/slide-2-b2b-platform.png',
    badge: 'Ajmera Trends FOFO',
    title: '250+ Franchise Showrooms Nationwide',
    subtitle: 'Zero-royalty retail franchise models starting at ₹12.5 Lakhs with full branding & stock support.',
    ctaLabel: 'Explore Franchise ROI',
    ctaHref: '/franchise',
  },
  {
    id: 4,
    image: '/images/hero/slide-4-lehenga.jpg',
    badge: 'Bridal Lehengas',
    title: 'Zardozi, Velvet & Designer Lehengas',
    subtitle: 'Crafted in Surat with 5-stage lab testing and 38–45% retail gross margin potential.',
    ctaLabel: 'Shop Lehengas',
    ctaHref: '/category/lehenga',
  },
  {
    id: 5,
    image: '/images/hero/slide-6-kids-wear.jpg',
    badge: 'Little Wings Kids Hub',
    title: "India's Largest Kids Wear Wholesaler",
    subtitle: '40+ boys & girls ethnic, festive, and casual categories from newborn to 14 years.',
    ctaLabel: 'Explore Kids Wear',
    ctaHref: '/category/kids-wear',
  },
  {
    id: 6,
    image: '/images/hero/slide-5-mens-wear.jpg',
    badge: 'Menswear & Exports',
    title: "Complete Men's Ethnic & Global Exports",
    subtitle: 'Export-ready packaging with IEC compliance across 30+ countries in USD, AED & GBP.',
    ctaLabel: 'View Export Hub',
    ctaHref: '/exports',
  },
];

export const WHY_CHOOSE_STATS = [
  { icon: '/images/icons/experience.png', number: '32+', unit: 'Years Legacy', text: 'Textile manufacturing & B2B trust in Surat since 1992' },
  { icon: '/images/icons/trusted.png', number: '100,000+', unit: 'Retail Partners', text: 'Boutiques, showrooms, wholesalers & online resellers' },
  { icon: '/images/icons/exports.png', number: '30+', unit: 'Export Countries', text: 'Worldwide shipping with IEC, GST & multi-currency quotes' },
  { icon: '/images/icons/production.png', number: '10 Lacs+', unit: 'Pcs / Month', text: 'In-house production across 12 unified apparel categories' },
];

export const FRANCHISE_MODELS = [
  {
    id: 'model_a_12_5l',
    name: 'Model A — Express Boutique',
    investment: 1250000,
    investmentLabel: '₹12.5 Lakhs',
    area: '250 – 300 sq.ft',
    exclusivity: '2 km Radius',
    royalty: '0% Royalty',
    paybackMonths: 14,
    estMonthlySales: 480000,
    grossMarginPct: 40,
    highlights: ['Ideal for high-street boutiques', 'Initial fast-moving stock included', 'Brand signage & launch kit'],
  },
  {
    id: 'model_b_26l',
    name: 'Model B — Ajmera Trends Standard',
    investment: 2600000,
    investmentLabel: '₹26 Lakhs',
    area: '600 – 800 sq.ft',
    exclusivity: '3 km Radius',
    royalty: '0% Royalty',
    paybackMonths: 15,
    estMonthlySales: 950000,
    grossMarginPct: 41,
    highlights: ['Most popular showroom format', 'Brand-assisted interior merchandising', 'Full saree, kurti & suit mix'],
  },
  {
    id: 'model_c_58l',
    name: 'Model C — Destination Family Store',
    investment: 5800000,
    investmentLabel: '₹58 Lakhs',
    area: '900 – 1,200 sq.ft',
    exclusivity: '5 km Radius',
    royalty: '0% Royalty',
    paybackMonths: 16,
    estMonthlySales: 2100000,
    grossMarginPct: 42,
    highlights: ['Bridal lehenga + ethnic + kids zone', 'Dedicated regional marketing support', 'Priority festive replenishment'],
  },
  {
    id: 'model_d_1_12cr',
    name: 'Model D — Mega Flagship Emporium',
    investment: 11200000,
    investmentLabel: '₹1.12 Crore',
    area: '4,500+ sq.ft',
    exclusivity: '15 km City Territory',
    royalty: '0% Royalty',
    paybackMonths: 18,
    estMonthlySales: 4200000,
    grossMarginPct: 43,
    highlights: ['Complete family & wedding destination', 'Exclusive city-wide territory lock', 'Executive store launch team'],
  },
];

export const EXPORT_COUNTRIES = [
  { name: 'United States', code: 'us', transitDays: '6–9 Days (Air)', currency: 'USD' },
  { name: 'United Kingdom', code: 'gb', transitDays: '5–8 Days (Air)', currency: 'GBP' },
  { name: 'United Arab Emirates', code: 'ae', transitDays: '3–5 Days (Air)', currency: 'AED' },
  { name: 'Canada', code: 'ca', transitDays: '6–9 Days (Air)', currency: 'USD' },
  { name: 'Australia', code: 'au', transitDays: '7–10 Days (Air)', currency: 'USD' },
  { name: 'Singapore', code: 'sg', transitDays: '4–6 Days (Air)', currency: 'USD' },
  { name: 'Malaysia', code: 'my', transitDays: '4–6 Days (Air)', currency: 'USD' },
  { name: 'Mauritius', code: 'mu', transitDays: '6–8 Days (Air)', currency: 'USD' },
  { name: 'South Africa', code: 'za', transitDays: '7–10 Days (Air)', currency: 'USD' },
  { name: 'Fiji', code: 'fj', transitDays: '8–12 Days (Air)', currency: 'USD' },
];

export const FOUNDER_PILLARS = [
  { title: 'Heritage Craftsmanship', desc: 'Rooted in Surat’s finest weaving traditions — Banarasi, Patola, Dola Silk & Zardozi.' },
  { title: 'Transparent Factory Slabs', desc: 'Live per-piece rates, set MOQs, and automatic 6%–12% bulk tier discounts.' },
  { title: '250+ Franchise Network', desc: 'Proven zero-royalty Ajmera Trends & Little Wings retail formats across India.' },
  { title: '5-Stage Quality Assurance', desc: 'Color bleeding, fusing, shrinkage, finishing, and dispatch checks on every lot.' },
];

export const SIGNATURE_COLLECTIONS = [
  {
    title: 'Wedding & Bridal Trousseau',
    subtitle: 'Bridal Showrooms',
    description: 'Zardozi Lehengas, Kanchipuram & Banarasi Silk Sarees',
    image: '/images/collections/wedding-collection.webp',
    href: '/category/lehenga',
  },
  {
    title: 'Palmera & Festive Edit',
    subtitle: 'High-Margin Retail',
    description: 'Viscose Dola, Bhagalpuri, Linen Silk & Bandhani Sarees',
    image: '/images/collections/festive-collection.webp',
    href: '/category/saree',
  },
  {
    title: 'Ethnic Suits & Kurtis',
    subtitle: 'All-Season Best Sellers',
    description: 'Chanderi Suits, Nayra Cut Kurtis, Gowns & Dress Material',
    image: '/images/collections/ethnic-wear.webp',
    href: '/category/suit',
  },
];

export const QUALITY_TESTS = [
  { name: 'Color Bleeding Test', desc: 'Zero dye transfer & color-fastness guarantee', icon: '/images/icons/qc-color.png' },
  { name: 'Fusing Test', desc: 'Interlining & border durability under steam press', icon: '/images/icons/qc-fusing.png' },
  { name: 'Dispatching Test', desc: 'Barcode audit, lot matching & moisture-safe packing', icon: '/images/icons/qc-dispatching.png' },
  { name: 'Finishing Test', desc: 'Thread trimming, fall polish & pallu inspection', icon: '/images/icons/qc-finishing.png' },
  { name: 'Shrinkage Test', desc: 'Pre-wash dimensional stability verification', icon: '/images/icons/qc-shrinkage.png' },
];

export const PRODUCTION_STAGES = [
  { step: '01', name: 'Pre-Production', icon: '/images/icons/prod-pre-production.png' },
  { step: '02', name: 'Cutting', icon: '/images/icons/prod-cutting.png' },
  { step: '03', name: 'Sewing', icon: '/images/icons/prod-sewing.png' },
  { step: '04', name: 'Checking', icon: '/images/icons/prod-checking.png' },
  { step: '05', name: 'Ironing', icon: '/images/icons/prod-ironing.png' },
  { step: '06', name: 'Packing', icon: '/images/icons/prod-packing.png' },
  { step: '07', name: 'Delivery', icon: '/images/icons/prod-delivery.png' },
];

export const YOUTUBE_VIDEOS = [
  {
    id: 'fjlA50u1zWU',
    title: 'Inside Ajmera Fashion Surat — Wholesale Saree & Ethnic Textile Hub',
    thumbnail: '/images/videos/video-1.jpg',
    duration: '08:42',
  },
  {
    id: '4fnV8QgXeoc',
    title: 'How to Start a Saree & Kurti Retail Business at Direct Factory Prices',
    thumbnail: '/images/videos/video-2.jpg',
    duration: '11:15',
  },
  {
    id: 'NJHcbmXWdBU',
    title: 'Latest Bridal Lehenga & Festive Saree Collection Tour | Ajmera Fashion',
    thumbnail: '/images/videos/video-3.jpg',
    duration: '09:30',
  },
];

export const NAV_MEGA_CATEGORIES = [
  {
    name: 'Saree',
    slug: 'saree',
    sublinks: [
      { name: 'Viscose Dola & Palmera Sarees', slug: 'viscose-dola-saree' },
      { name: 'Linen Silk Saree', slug: 'linen-silk-saree' },
      { name: 'Bhagalpuri & Tussar Silk', slug: 'bhagalpuri-tussar-saree' },
      { name: 'Banarasi Silk Saree', slug: 'banarasi-silk-saree' },
      { name: 'Cotton Sarees', slug: 'cotton-sarees' },
      { name: 'Net Sarees', slug: 'net-sarees' },
    ],
  },
  {
    name: 'Lehenga',
    slug: 'lehenga',
    sublinks: [
      { name: 'Wedding Lehenga', slug: 'wedding-lehenga' },
      { name: 'Bridal Lehenga', slug: 'bridal-lehenga' },
      { name: 'Designer Lehenga', slug: 'designer-lehenga' },
    ],
  },
  {
    name: 'Suit',
    slug: 'suit',
    sublinks: [
      { name: 'Pashmina Ladies Suits', slug: 'pashmina-ladies-suits' },
      { name: 'Silk Ladies Suits', slug: 'silk-ladies-suits' },
      { name: 'Chanderi Ladies Suits', slug: 'chanderi-ladies-suits' },
      { name: 'Cotton Dress Material', slug: 'cotton-dress-material' },
      { name: 'Embroidered Ladies Suit', slug: 'embroidered-ladies-suit' },
    ],
  },
  {
    name: 'Kurti',
    slug: 'kurti',
    sublinks: [
      { name: 'Printed Cotton Kurti', slug: 'printed-cotton-kurti' },
      { name: 'Rayon Embroidered Kurti', slug: 'rayon-embroidered-kurti' },
      { name: 'Anarkali Kurti', slug: 'anarkali-kurti' },
      { name: 'Designer Kurtis', slug: 'designer-kurtis' },
      { name: 'Jaipuri Kurtis', slug: 'jaipuri-kurtis' },
    ],
  },
  {
    name: 'Gown',
    slug: 'gown',
    sublinks: [{ name: 'Party Wear Ethnic Gown', slug: 'ethnic-gown' }],
  },
  {
    name: 'Kids Wear',
    slug: 'kids-wear',
    sublinks: [
      { name: 'Kids Lehenga Choli', slug: 'kids-lehenga-choli' },
      { name: 'Kids Kurta Sets', slug: 'kids-kurta-sets' },
      { name: 'Kids Dress', slug: 'kids-dress' },
      { name: 'Kids Tops', slug: 'kids-tops' },
      { name: 'Girls T-shirts', slug: 'girls-tshirts' },
    ],
  },
  {
    name: 'Mens Wear',
    slug: 'mens-wear',
    sublinks: [{ name: 'Mens Kurta Pajama & Sherwani', slug: 'kurta-pajama' }],
  },
  {
    name: 'Dupatta & Blouse',
    slug: 'dupatta',
    sublinks: [{ name: 'Banarasi & Silk Dupatta', slug: 'silk-dupatta' }],
  },
  {
    name: 'Bottom Wear',
    slug: 'women-bottom-wear',
    sublinks: [{ name: 'Palazzo & Comfort Leggings', slug: 'palazzo-pants' }],
  },
  {
    name: 'Home Textiles',
    slug: 'towel',
    sublinks: [{ name: 'Pure Cotton Bath Towels', slug: 'cotton-towels' }],
  },
];

export const SEO_SECTIONS = [
  {
    heading: 'Unified Corporate & B2B Wholesale Platform',
    body: 'Combining the manufacturing strength of Ajmera Fashion Limited (CIN U17299GJ2022PLC129445) with live set-wise wholesale pricing, GST proforma quotes, and 30+ country export logistics.',
  },
  {
    heading: 'Bridal Lehengas & Palmera Sarees Wholesaler',
    body: 'From Surat’s Ring Road textile market to 100,000+ retail partners worldwide, source direct factory collections with verified retail margins.',
    bullets: [
      { label: 'Tiered Volume Slabs', detail: 'Automatic 6% discount on 5–19 sets and 12% discount on 20+ sets.' },
      { label: 'Set-Wise MOQ Clarity', detail: 'Every product displays exact piece counts, colors, and suggested MRP.' },
      { label: 'Zero-Royalty FOFO Franchise', detail: 'Four turnkey showroom models from ₹12.5 Lakhs to ₹1.12 Crore.' },
      { label: 'Live Video Call Sourcing', detail: 'Inspect fabric weave and zari shimmer live with Surat specialists.' },
    ],
  },
];


export const LANGUAGES = {
  en: {
    code: 'en',
    label: 'English',
    heroKicker: 'Surat Direct Manufacturing • Est. 1992',
    heroTitle: "India's Unified Wholesale Textile & Franchise Hub",
    heroLead:
      'Source factory-rate Sarees, Palmera Designer Editions, Bridal Lehengas, Kurtis, Suits & Little Wings Kidswear with live set-wise MOQ pricing, GST invoicing, and 30+ country exports.',
    ctaCatalog: 'Browse Live Catalog',
    ctaRecommender: 'Smart Stock Finder',
    ctaVideo: 'Book Video Call',
  },
  hi: {
    code: 'hi',
    label: 'हिंदी',
    heroKicker: 'सूरत डायरेक्ट मैन्युफैक्चरिंग • स्थापना 1992',
    heroTitle: 'भारत का यूनिफाइड होलसेल टेक्सटाइल और फ्रैंचाइज़ी हब',
    heroLead:
      'सीधे सूरत फैक्ट्री रेट पर साड़ी, पामेरा डिज़ाइनर कलेक्शन, ब्राइडल लहंगा, कुर्ती, सूट और किड्सवियर खरीदें — लाइव सेट MOQ, 6%–12% बल्क छूट और GST बिलिंग के साथ।',
    ctaCatalog: 'लाइव कैटलॉग देखें',
    ctaRecommender: 'स्मार्ट स्टॉक फाइंडर',
    ctaVideo: 'वीडियो कॉल बुक करें',
  },
  gu: {
    code: 'gu',
    label: 'ગુજરાતી',
    heroKicker: 'સુરત ડાયરેક્ટ મેન્યુફેક્ચરિંગ • ૧૯૯૨ થી',
    heroTitle: 'ભારતનું યુનિફાઇડ હોલસેલ ટેક્સટાઇલ અને ફ્રેન્ચાઇઝી હબ',
    heroLead:
      'સીધા સુરત ફેક્ટરી ભાવે સાડી, પામેરા ડિઝાઇનર કલેક્શન, બ્રાઇડલ લહેંગા, કુર્તી, સૂટ અને કિડ્સવેર — લાઇવ MOQ, 6%–12% બલ્ક ડિસ્કાઉન્ટ અને GST બિલિંગ સાથે.',
    ctaCatalog: 'લાઇવ કેટલોગ જુઓ',
    ctaRecommender: 'સ્માર્ટ સ્ટોક ફાઇન્ડર',
    ctaVideo: 'વિડિઓ કોલ બુક કરો',
  },
  ta: {
    code: 'ta',
    label: 'தமிழ்',
    heroKicker: 'சூரத் நேரடி உற்பத்தி • 1992 முதல்',
    heroTitle: 'இந்தியாவின் ஒருங்கிணைந்த மொத்த ஜவுளி & பிரான்சைஸ் மையம்',
    heroLead:
      'தொழிற்சாலை விலையில் பட்டு சேலைகள், லெஹங்கா, குர்த்தி மற்றும் கிட்ஸ் உடைகள் — நேரடி செட் விலை, 6%–12% மொத்த தள்ளுபடி மற்றும் GST பில்லிங்குடன்.',
    ctaCatalog: 'பட்டியல் காண்க',
    ctaRecommender: 'ஸ்மார்ட் ஸ்டாக்',
    ctaVideo: 'வீடியோ கால்',
  },
};
