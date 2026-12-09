import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

function detectLang(text, forcedLang) {
  if (forcedLang && forcedLang !== 'auto') return forcedLang;
  if (/[\u0900-\u097F]/.test(text) || /\b(chahiye|batao|dikhao|kaise|kitne|saree|kapda|dukaan|naam|karo|bhai|namaste|haan|nahi|kya|bhejo|paisa|rate|milega)\b/i.test(text)) {
    return 'hi';
  }
  if (/[\u0A80-\u0AFF]/.test(text) || /\b(kem cho|ketla|joiye|aapo|tamaro|surat ma|dhandho)\b/i.test(text)) {
    return 'gu';
  }
  return 'en';
}

export async function POST(request) {
  try {
    const body = await request.json();

    // Direct in-chat Callback / Lead Capture saved to MySQL
    if (body.action === 'save_chat_lead') {
      const name = String(body.full_name || 'AI Chat Buyer').trim();
      const phone = String(body.phone || '').trim();
      const topic = String(body.topic || 'Wholesale Inquiry via AI Concierge').trim();
      if (!phone || phone.replace(/\D/g, '').length < 7) {
        return NextResponse.json({ error: 'Please provide a valid WhatsApp / Mobile number.' }, { status: 400 });
      }
      const res = await query(
        `INSERT INTO enquiries (enquiry_type, full_name, phone, city, business_name, product_interest, quantity_estimate, message, status)
         VALUES ('whatsapp', ?, ?, 'Via AI Concierge', 'Direct Chat Lead', ?, 'Wholesale Set', ?, 'new')`,
        [name, phone, topic.slice(0, 200), `Callback requested inside 24/7 AI Trade Assistant: ${topic}`]
      );
      return NextResponse.json({
        ok: true,
        enquiryId: res.insertId,
        reply: `Done! Your priority request (#${res.insertId}) is saved in Ajmera's Surat Desk. Our senior wholesale advisor will call/WhatsApp you on ${phone} shortly.`,
      });
    }

    const rawMsg = String(body.message || '').trim();
    if (!rawMsg) {
      return NextResponse.json({ error: 'Please type or speak your question.' }, { status: 400 });
    }
    const lower = rawMsg.toLowerCase();
    const lang = detectLang(rawMsg, body.language || 'auto');

    // 1. Live Order / LR Dispatch Tracking
    const ordMatch = rawMsg.match(/(?:ORD|QT|AJM)-[A-Z0-9-]+/i);
    if (ordMatch || /\b(track|lr|dispatch|order status|courier|bilty|mera order)\b/i.test(lower)) {
      let order = null;
      if (ordMatch) {
        const rows = await query('SELECT * FROM wholesale_orders WHERE quote_number = ? LIMIT 1', [ordMatch[0].toUpperCase()]);
        order = rows[0] || null;
      } else {
        const phoneDigits = rawMsg.replace(/\D/g, '');
        if (phoneDigits.length >= 8) {
          const rows = await query('SELECT * FROM wholesale_orders WHERE phone LIKE ? ORDER BY id DESC LIMIT 1', [`%${phoneDigits.slice(-8)}%`]);
          order = rows[0] || null;
        }
      }

      if (order) {
        return NextResponse.json({
          reply:
            lang === 'hi'
              ? `Order ${order.quote_number} (${order.business_name}) ka live status: **${order.status}** • Total: ₹${Number(order.total_inr).toLocaleString('en-IN')}. Transport: ${order.transport_partner || 'Surat Dispatch Queue'} • LR No: **${order.lr_number || 'Assigning'}**.`
              : `Live status for **${order.quote_number}** (${order.business_name}): **${order.status}** • Value: ₹${Number(order.total_inr).toLocaleString('en-IN')}. Transport: ${order.transport_partner || 'Dispatch Desk'} • LR: **${order.lr_number || 'Pending LR'}**.`,
          items: [],
          links: [{ label: 'Open Live LR Tracker', href: `/track-order` }],
          suggestions: ['Show Bridal Lehengas', 'Book Video Slot', 'Promo Codes'],
        });
      }

      const [latestCount] = await query('SELECT COUNT(*) AS cnt FROM wholesale_orders');
      return NextResponse.json({
        reply:
          lang === 'hi'
            ? `Apna Quote/Order No (jaise QT-2026-...) ya registered mobile number bhejein, main turant live MySQL status aur LR number bataunga. (Abhi ${latestCount?.cnt || 0} active wholesale orders system me hain.)`
            : `Share your Quote/Order number (e.g., QT-2026-...) or registered phone number to check live LR dispatch status instantly, or open the Order Tracker.`,
        items: [],
        links: [{ label: 'Go to Order & LR Tracker', href: '/track-order' }],
        suggestions: ['Show Sarees under ₹500', 'Franchise Details', 'Global Export Rates'],
      });
    }

    // 2. Live Promo Codes & Volume Discounts
    if (/\b(promo|coupon|discount|offer|code|voucher|sasta)\b/i.test(lower)) {
      const promos = await query('SELECT code, discount_type, discount_value, min_order_inr, description FROM promo_codes WHERE is_active = 1 ORDER BY id DESC LIMIT 5');
      const promoSummary = promos.map((p) => `**${p.code}** (${p.discount_type === 'percent' ? `${p.discount_value}% OFF` : `₹${p.discount_value} OFF`}${p.min_order_inr > 0 ? ` min ₹${Number(p.min_order_inr).toLocaleString('en-IN')}` : ''})`).join(', ');
      return NextResponse.json({
        reply:
          lang === 'hi'
            ? `Active Ajmera Promo Codes: ${promoSummary || 'FESTIVE5, SURAT1000'}. Iske alawa Quote Cart me 5+ sets add karne par automatic **6% Extra Bulk Tier Discount** milta hai!`
            : `Active Ajmera Wholesale Promo Codes (live from MySQL): ${promoSummary || 'FESTIVE5, SURAT1000'}. Plus adding **5+ catalog sets** unlocks an automatic **6% Bulk Tier Discount** in your Quote Cart!`,
        items: [],
        links: [
          { label: 'Explore Catalogs', href: '/products' },
          { label: '₹999 Sample Kit', href: '/sample-kit' },
        ],
        suggestions: ['Sarees under ₹500', 'Order ₹999 Sample Kit', 'Book Video Call'],
      });
    }

    // 3. Franchise & Investment Advisor (Ajmera Trends & Little Wings)
    if (/\b(franchise|trends|little wings|kids franchise|showroom|investment|royalty|roi|dukaan|store)\b/i.test(lower)) {
      const [storeRow] = await query('SELECT COUNT(*) AS cnt FROM showroom_stores');
      const storesCount = Number(storeRow?.cnt || 250);
      return NextResponse.json({
        reply:
          lang === 'hi'
            ? `Ajmera **Zero-Royalty FOFO Franchise** (${storesCount}+ active outlets) 2 formats me milti hai:\n• **Ajmera Trends** (Women/Family Ethnic) & **Little Wings** (0–15 Yrs Kids): Investment **₹20L–₹30L**, Area **800–2,000 sq.ft**, Store Margin **35%–42%**, Expected Payback **12–24 Months** with **0% Royalty**!\nAap kaunse city me store start karna chahte hain?`
            : `Ajmera offers **Zero-Royalty FOFO Franchises** across ${storesCount}+ active locations:\n• **Ajmera Trends** (Complete Ethnic Retail) & **Little Wings** (0–15 Yrs Kids Wear): Investment **₹20L–₹30 Lakhs**, Area **800–2,000 sq.ft**, Gross Margin **35%–42%**, Target ROI **12–24 Months** & **0% Royalty**!`,
        items: [],
        links: [
          { label: 'Ajmera Trends ROI Calculator', href: '/franchise' },
          { label: 'Little Wings Kids Franchise ↗', href: '/kids-franchise' },
          { label: '250+ Stores Locator', href: '/stores' },
        ],
        leadPrompt: 'Request Franchise Feasibility Call',
        suggestions: ['Show Kids Wear Lots', 'Book Video Call', 'Talk to Sales Manager'],
      });
    }

    // 4. Global Exports, FX Rates & Out-of-Country Lead Finder
    if (/\b(export|usa|uk|dubai|uae|canada|australia|singapore|malaysia|foreign|videsh|country|cif|fob|ddp|iec|lut|usd|aed|gbp|shipping)\b/i.test(lower)) {
      const fx = await query("SELECT currency_code, rbi_rate, symbol FROM exp_fx_rates WHERE currency_code IN ('USD','AED','GBP','CAD','AUD') ORDER BY FIELD(currency_code,'USD','AED','GBP','CAD','AUD')");
      const [leadsRow] = await query('SELECT COUNT(*) AS cnt FROM exp_lead_prospects');
      const fxText = fx.map((f) => `${f.currency_code}: ₹${Number(f.rbi_rate).toFixed(2)}`).join(' • ');
      return NextResponse.json({
        reply:
          lang === 'hi'
            ? `Ajmera **30+ Countries** me IEC + **0% GST LUT** ke saath export karta hai (Air DHL/FedEx 4–7 days & Sea LCL/Container). Live FX: ${fxText}. Sath hi ~4.5% RoDTEP + Drawback benefit milta hai! Hamare **Global Buyer Finder** me abhi ${leadsRow?.cnt || 43} international prospects active hain.`
            : `Ajmera exports to **30+ Countries** with **0% GST under LUT**, Air Cargo (4–7 days) & Sea Freight (EXW/FOB/CIF/DDP). Live Desk FX: ${fxText}. We also have ${leadsRow?.cnt || 43} international buyers in our **Global Buyer Finder & Auto-Session Scheduler**!`,
        items: [],
        links: [
          { label: 'Global Buyer Finder & Auto Book', href: '/global-buyers' },
          { label: 'International Export Desk', href: '/exports' },
        ],
        leadPrompt: 'Request Export Proforma Quote',
        suggestions: ['Book Overseas Video Call', 'Bridal Lehengas for Export', 'Show Sarees'],
      });
    }

    // 5. Instagram Reels & Video Catalogs
    if (/\b(reel|reels|insta|instagram|shorts|lookbook|showcase)\b/i.test(lower)) {
      const reels = await query('SELECT title, category_tag, price_label FROM insta_reels ORDER BY is_featured DESC, display_order ASC LIMIT 3');
      const list = reels.map((r) => `• ${r.title} (${r.price_label})`).join('\n');
      return NextResponse.json({
        reply:
          lang === 'hi'
            ? `Aap hamare **9:16 Shoppable Instagram Reels Theater** me direct dekhkar Quote Cart me add kar sakte hain:\n${list}`
            : `Watch Ajmera's fast-loading **9:16 Shoppable Instagram Reels & Shorts** right here on the site:\n${list}`,
        items: [],
        links: [
          { label: 'Open Live Reels Showcase', href: '/reels' },
          { label: 'Instagram @ajmerafashion ↗', href: 'https://www.instagram.com/ajmerafashion/' },
        ],
        suggestions: ['Sarees under ₹500', 'Palmera Edit', 'Book Video Call'],
      });
    }

    // 6. Live Video Call & Surat HQ Visit
    if (/\b(video|call|appointment|slot|visit|surat|address|location|timing|meet)\b/i.test(lower)) {
      const [slotsRow] = await query("SELECT COUNT(*) AS cnt FROM video_slots WHERE status != 'cancelled'");
      return NextResponse.json({
        reply:
          lang === 'hi'
            ? `Surat HQ Showroom: **G-1 & Tower B (701-706), Surana 101, Sahara Darwaja, Ring Road, Surat - 395002** (Mon–Sat 9:30 AM – 7:30 PM IST). Aap ghar baithe **Live Video Call Showcase** bhi book kar sakte hain (${slotsRow?.cnt || 0} scheduled slots)!`
            : `Visit Ajmera HQ at **Ring Road, Sahara Darwaja, Surat - 395002**, or book a **Live 1-on-1 Video Showroom Call** in English, Hindi, Gujarati, Marathi, Tamil, or Telugu!`,
        items: [],
        links: [
          { label: 'Book Video Call Slot', href: '/video-call' },
          { label: 'Global Timezone Auto-Book', href: '/global-buyers' },
        ],
        leadPrompt: 'Book Instant Callback',
        suggestions: ['Sarees under ₹500', '₹999 Sample Kit', 'Franchise Details'],
      });
    }

    // 7. Sample Kit / Business Starter Guide
    if (/\b(sample|trial|kit|999|start|shuru|business|reseller|home)\b/i.test(lower)) {
      return NextResponse.json({
        reply:
          lang === 'hi'
            ? `Naya kapde ka business sirf **₹999 Fabric Sample Kit** se shuru karein! Isme assorted surat fabric swatches + catalog milta hai aur aapke pehle wholesale order par **pura ₹999 credit/adjust** ho jata hai!`
            : `Start risk-free with Ajmera's **₹999 Wholesale Fabric Sample Kit**—touch and inspect real Surat silk, viscose & cotton fabrics first, and your full **₹999 is credited** on your first wholesale order!`,
        items: [],
        links: [
          { label: 'Order ₹999 Sample Kit', href: '/sample-kit' },
          { label: 'PDF Catalog Builder', href: '/catalog-builder' },
        ],
        suggestions: ['Sarees under ₹500', 'Kurtis & Suits', 'Promo Codes'],
      });
    }

    // 8. Greeting / Conversational Small Talk (only when not asking a specific product/business query)
    if (
      /^(hi|hello|hey|namaste|namaskar|hii|helo|kem cho|good morning|good evening)\b/i.test(lower) &&
      !/\b(saree|sari|lehenga|kurti|suit|kids|franchise|export|track|order|promo|reel|video|sample|price|rate|\d{3,5})\b/i.test(lower)
    ) {
      return NextResponse.json({
        reply:
          lang === 'hi'
            ? `Namaste ji! 🙏 Main **Ajmera AI Trade Assistant** hoon. Aap mujhse Hindi, Hinglish, Gujarati ya English me pooch sakte hain:\n• Saree / Lehenga / Kurti / Kids wholesale rates\n• Order & LR Dispatch tracking\n• Zero-Royalty Franchise ROI & Global Exports\n• Instagram Reels & Live Video Call booking!`
            : `Namaste! 🙏 I am your **24/7 Ajmera AI Trade Assistant** connected live to our Surat MySQL catalog. Ask me about wholesale prices & MOQs, track an order LR, check export FX rates, explore franchises, or speak directly using the Mic button!`,
        items: [],
        links: [
          { label: 'Browse All Catalogs', href: '/products' },
          { label: 'Watch Reels', href: '/reels' },
        ],
        suggestions: ['Sarees under ₹500', 'Franchise Investment', 'Export to USA/UK/UAE', 'Promo Codes'],
      });
    }

    // 9. Smart Live MySQL Catalog & Price Filter Search
    const priceMatch = lower.match(/(?:under|below|less than|within|max)\s*(?:rs\.?|inr|₹)?\s*(\d{3,5})|(\d{3,5})\s*(?:ke\s*niche|se\s*kam|tak|under)/i);
    const maxPrice = priceMatch ? Number(priceMatch[1] || priceMatch[2]) : null;

    const PRIORITY_TOKENS = ['saree', 'lehenga', 'kurti', 'suit', 'gown', 'kids', 'palmera', 'banarasi', 'silk', 'viscose', 'cotton', 'georgette', 'bridal', 'towel'];
    const STOP_WORDS = new Set(['under', 'below', 'show', 'give', 'best', 'price', 'rate', 'chahiye', 'dikhao', 'batao', 'with', 'for', 'and', 'the', 'what', 'how', 'namaste', 'hello', 'niche', 'kam', 'tak', 'ke', 'se']);

    const rawTokens = lower
      .replace(/sarees/g, 'saree')
      .replace(/lehengas/g, 'lehenga')
      .replace(/kurtis/g, 'kurti')
      .replace(/suits/g, 'suit')
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !STOP_WORDS.has(w) && !/^\d+$/.test(w));

    const cleanTokens = [
      ...rawTokens.filter((w) => PRIORITY_TOKENS.includes(w)),
      ...rawTokens.filter((w) => !PRIORITY_TOKENS.includes(w)),
    ];

    let products = [];
    if (cleanTokens.length > 0) {
      const k = `%${cleanTokens[0]}%`;
      products = await query(
        `SELECT id, sku, title, slug, fabric, category_slug, unit_price_inr, moq_pieces, moq, image_url
         FROM products
         WHERE (title LIKE ? OR fabric LIKE ? OR category_slug LIKE ? OR occasion LIKE ? OR short_description LIKE ?)
         ${maxPrice ? 'AND unit_price_inr <= ?' : ''}
         ORDER BY is_featured DESC, unit_price_inr ASC LIMIT 4`,
        maxPrice ? [k, k, k, k, k, maxPrice] : [k, k, k, k, k]
      );
    } else if (maxPrice) {
      products = await query(
        'SELECT id, sku, title, slug, fabric, category_slug, unit_price_inr, moq_pieces, moq, image_url FROM products WHERE unit_price_inr <= ? ORDER BY is_featured DESC, unit_price_inr ASC LIMIT 4',
        [maxPrice]
      );
    }

    if (products.length === 0) {
      products = await query(
        'SELECT id, sku, title, slug, fabric, category_slug, unit_price_inr, moq_pieces, moq, image_url FROM products WHERE is_featured = 1 ORDER BY id ASC LIMIT 3'
      );
      return NextResponse.json({
        reply:
          lang === 'hi'
            ? `"${rawMsg}" ke liye exact match nahi mila, par ye Surat ke top fast-moving wholesale sets hain—ya aap Callback request chhod sakte hain:`
            : `Here are our top trending Surat factory sets right now—or tap below to explore categories, watch Instagram Reels, or request a specialist callback:`,
        items: products,
        links: [
          { label: 'All Wholesale Products', href: '/products' },
          { label: 'Shop Single Piece (/shop)', href: '/shop' },
        ],
        leadPrompt: 'Request Callback on WhatsApp',
        suggestions: ['Franchise Investment', 'Global Exports', 'Order Tracking'],
      });
    }

    return NextResponse.json({
      reply:
        lang === 'hi'
          ? `Aapki requirement "${rawMsg}" ke liye ${products.length} factory-direct wholesale sets mile hain (5+ sets par 6% extra discount!):`
          : `Found ${products.length} factory-direct Surat sets matching "${rawMsg}" (5+ sets unlock 6% extra bulk off):`,
      items: products,
      links: [{ label: 'Filter All Products', href: '/products' }],
      suggestions: ['Promo Codes', 'Book Video Call', 'Order ₹999 Sample Kit'],
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
