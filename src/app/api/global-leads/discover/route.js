import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { TARGET_EXPORT_MARKETS } from '@/lib/globalLeadsConstants';

export const dynamic = 'force-dynamic';

const QUERY_PACKS = {
  saree_bridal: ['saree', 'sarees', 'sari boutique', 'lehenga', 'indian bridal'],
  ethnic_boutique: ['salwar', 'kurti', 'punjabi suit', 'ethnic fashion', 'indian fashion'],
  silk_textile: ['silk sarees', 'silk boutique', 'indian silk', 'sarees london', 'sarees toronto'],
  kurti_suits: ['bridal couture london', 'bridal toronto', 'bridal dubai', 'kurti boutique', 'ethnic boutique'],
};

const COUNTRY_CODE_MAP = {
  'United States': { cc: 'us', cityHint: 'new jersey' },
  'United Kingdom': { cc: 'gb', cityHint: 'london' },
  UAE: { cc: 'ae', cityHint: 'dubai' },
  Canada: { cc: 'ca', cityHint: 'toronto' },
  Australia: { cc: 'au', cityHint: 'sydney' },
  Singapore: { cc: 'sg', cityHint: 'singapore' },
  Malaysia: { cc: 'my', cityHint: 'kuala lumpur' },
  Mauritius: { cc: 'mu', cityHint: 'mauritius' },
  'South Africa': { cc: 'za', cityHint: 'durban' },
  Fiji: { cc: 'fj', cityHint: 'suva' },
};

const TEXTILE_KEYWORDS = [
  'saree', 'sari', 'lehenga', 'lehnga', 'silk', 'bridal', 'ethnic', 'indian',
  'boutique', 'kurti', 'suit', 'salwar', 'kameez', 'cloth', 'fabric', 'textile',
  'fashion', 'wear', 'emporium', 'couture', 'bazaar', 'garment', 'apparel', 'collection',
];

function scoreRealLead(name, hasPhone, hasWeb, hasEmail) {
  const lower = String(name || '').toLowerCase();
  let score = 85;
  if (/saree|sari|lehenga|salwar|kurti|kanjivaram|banarasi/.test(lower)) score += 9;
  else if (/indian|ethnic|bridal|couture|emporium/.test(lower)) score += 6;
  else if (/silk|fabric|textile|boutique/.test(lower)) score += 4;
  if (hasPhone) score += 2;
  if (hasWeb) score += 2;
  if (hasEmail) score += 1;
  return Math.min(99, score);
}

function classifyNicheAndCategories(name) {
  const lower = String(name || '').toLowerCase();
  if (/saree|sari/.test(lower)) {
    return {
      niche: 'Saree & Silk Importer',
      categories: 'Banarasi Silk Sarees, Georgette Prints & Designer Sarees',
    };
  }
  if (/bridal|lehenga|couture/.test(lower)) {
    return {
      niche: 'Bridal Boutique',
      categories: 'Bridal Velvet Lehengas, Designer Sarees & Wedding Trousseau',
    };
  }
  if (/fabric|textile|silk/.test(lower)) {
    return {
      niche: 'Wholesale Importer / Distributor',
      categories: 'Pure Silk Sarees, Unstitched Dress Materials & Fabrics',
    };
  }
  return {
    niche: 'Multi-Brand Ethnic Store',
    categories: 'Ethnic Kurtis, Salwar Suits, Sarees & Festive Wear',
  };
}

function mapCountryMeta(ccUpper, countryNameFallback) {
  const ccLower = String(ccUpper || '').toLowerCase();
  const match = TARGET_EXPORT_MARKETS.find((m) => m.code === ccLower);
  if (match) {
    return { country: match.country, currency: match.currency, timezone: match.timezone };
  }
  const extraCurrency = {
    nz: { cur: 'NZD', tz: 'NZST (Auckland)' },
    fr: { cur: 'EUR', tz: 'CET (Paris)' },
    de: { cur: 'EUR', tz: 'CET (Berlin)' },
    np: { cur: 'NPR', tz: 'NPT (Kathmandu)' },
    lk: { cur: 'LKR', tz: 'IST (Colombo)' },
    id: { cur: 'IDR', tz: 'WITA (Bali / Jakarta)' },
    th: { cur: 'THB', tz: 'ICT (Bangkok)' },
    nl: { cur: 'EUR', tz: 'CET (Amsterdam)' },
  }[ccLower];
  return {
    country: countryNameFallback || ccUpper || 'International',
    currency: extraCurrency?.cur || 'USD',
    timezone: extraCurrency?.tz || 'UTC / Global Business Hours',
  };
}

async function enrichFromWebsite(url) {
  if (!url || !/^https?:\/\//i.test(url)) return {};
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'AjmeraExportFinder/1.0 (+https://ajmerafashion.com)' },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return {};
    const html = await res.text();
    const mailMatch = html.match(/mailto:([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i);
    const telMatch = html.match(/tel:([+\d][\d\s().-]{6,18}\d)/i);
    const igMatch = html.match(/https?:\/\/(?:www\.)?instagram\.com\/([a-zA-Z0-9._-]+)/i);
    return {
      email: mailMatch ? mailMatch[1].trim() : '',
      phone: telMatch ? telMatch[1].trim() : '',
      instagram: igMatch ? `@${igMatch[1].replace(/\/$/, '')}` : '',
    };
  } catch {
    return {};
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const keywordMode = String(body.keyword_mode || 'saree_bridal');
    const customQ = String(body.custom_query || '').trim();
    const targetCountry = String(body.target_country || 'All').trim();

    const baseTerms =
      keywordMode === 'custom' && customQ
        ? [customQ, `${customQ} boutique`, `${customQ} london`, `${customQ} toronto`]
        : QUERY_PACKS[keywordMode] || QUERY_PACKS.saree_bridal;

    const countryMeta = COUNTRY_CODE_MAP[targetCountry];
    const searchTerms = countryMeta
      ? baseTerms.slice(0, 4).map((t) => (t.toLowerCase().includes(countryMeta.cityHint) ? t : `${t} ${countryMeta.cityHint}`))
      : baseTerms.slice(0, 5);

    // 1. Live Nominatim search (returns full shop metadata, addressdetails & extratags directly!)
    const foundMap = new Map();
    for (const term of searchTerms) {
      try {
        const ccParam = countryMeta ? `&countrycodes=${countryMeta.cc}` : '';
        const nomUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(term)}${ccParam}&format=jsonv2&addressdetails=1&extratags=1&limit=30`;
        const r = await fetch(nomUrl, {
          headers: { 'User-Agent': 'AjmeraFashionExportDesk/1.0 (https://ajmerafashion.com)' },
          signal: AbortSignal.timeout(7000),
        });
        if (!r.ok) continue;
        const list = await r.json();
        for (const item of Array.isArray(list) ? list : []) {
          if (item.category !== 'shop' || !item.name || !item.osm_id) continue;
          const cc = String(item.address?.country_code || '').toUpperCase();
          if (!cc || cc === 'IN') continue;
          if (countryMeta && cc !== countryMeta.cc.toUpperCase()) continue;

          const nameLower = String(item.name).toLowerCase();
          if (!TEXTILE_KEYWORDS.some((kw) => nameLower.includes(kw))) continue;

          const prefix = item.osm_type === 'way' ? 'W' : item.osm_type === 'relation' ? 'R' : 'N';
          const osmUid = `${prefix}${item.osm_id}`;
          if (!foundMap.has(osmUid)) {
            foundMap.set(osmUid, { osmUid, item });
          }
        }
      } catch {
        // Continue to next query gracefully
      }
    }

    // 2. Transform real OpenStreetMap shop records into clean lead candidates
    const candidates = Array.from(foundMap.values())
      .slice(0, 35)
      .map(({ osmUid, item }) => {
        const addr = item.address || {};
        const tags = item.extratags || {};
        const ccUpper = String(addr.country_code || '').toUpperCase();
        const meta = mapCountryMeta(ccUpper, addr.country);

        const city = addr.city || addr.town || addr.suburb || addr.county || addr.state || meta.country;
        const streetParts = [addr.house_number, addr.road, addr.postcode].filter(Boolean);
        const addressLine = streetParts.join(', ') || item.display_name || `${city}, ${meta.country}`;

        const phone = String(tags.phone || tags['contact:phone'] || tags.mobile || '').trim();
        const website = String(tags.website || tags['contact:website'] || tags.url || '').trim();
        const email = String(tags.email || tags['contact:email'] || '').trim();
        const ig = String(tags['contact:instagram'] || '').trim();

        const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${item.name}, ${city}, ${meta.country}`)}`;

        return {
          osmUid,
          name: String(item.name).trim(),
          ccLower: ccUpper.toLowerCase(),
          country: meta.country,
          currency: meta.currency,
          timezone: meta.timezone,
          city,
          addressLine,
          mapUrl,
          phone,
          website,
          email,
          ig,
          openingHours: tags.opening_hours || '',
        };
      });

    if (candidates.length === 0) {
      return NextResponse.json({
        ok: true,
        scannedCount: 0,
        insertedCount: 0,
        discoveredLeads: [],
        message: 'No matching non-India cloth/saree stores matched this exact filter. Try All Countries Outside India.',
      });
    }

    // 3. Live enrich contact info (mailto: email / tel: phone / IG) from up to 6 real boutique homepages
    const webTargets = candidates.filter((c) => c.website).slice(0, 6);
    const webEnrichments = await Promise.all(webTargets.map((c) => enrichFromWebsite(c.website)));
    webTargets.forEach((lead, idx) => {
      const e = webEnrichments[idx] || {};
      if (!lead.email && e.email) lead.email = e.email;
      if (!lead.phone && e.phone) lead.phone = e.phone;
      if (!lead.ig && e.instagram) lead.ig = e.instagram;
    });

    // 4. Deduplicate against MySQL (osm_uid) and insert newly discovered real stores
    let insertedCount = 0;
    const savedRows = [];
    const scannedStores = [];

    for (const item of candidates) {
      const [existing] = await query('SELECT * FROM exp_lead_prospects WHERE osm_uid = ? LIMIT 1', [item.osmUid]);
      if (existing) {
        scannedStores.push({ ...existing, isNew: false });
        continue;
      }

      const { niche, categories } = classifyNicheAndCategories(item.name);
      const score = scoreRealLead(item.name, Boolean(item.phone), Boolean(item.website), Boolean(item.email));
      const leadCode = `OSM-${item.ccLower.toUpperCase()}-${item.osmUid}`;
      const notesParts = [
        `Real OSM Store (${item.osmUid})`,
        `Addr: ${item.addressLine}`,
        item.openingHours ? `Hours: ${item.openingHours}` : '',
        item.website ? `Web: ${item.website}` : '',
      ].filter(Boolean);

      const res = await query(
        `INSERT IGNORE INTO exp_lead_prospects (
          lead_code, osm_uid, company_name, buyer_name, country, country_code, city, address_line, map_url,
          is_live_verified, buyer_niche, categories_wanted, est_monthly_volume_usd, ai_match_score,
          timezone_label, preferred_currency, phone_whatsapp, email, website_handle, source_channel, lead_stage, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Live Web & OSM Auto-Scout', 'New Match', ?)`,
        [
          leadCode.slice(0, 35),
          item.osmUid,
          item.name.slice(0, 175),
          'Store Buying Desk',
          item.country.slice(0, 75),
          (item.ccLower || 'us').slice(0, 6),
          item.city.slice(0, 115),
          item.addressLine.slice(0, 250),
          item.mapUrl.slice(0, 250),
          niche,
          categories,
          niche.includes('Importer') ? 15000 : 9500,
          score,
          item.timezone,
          item.currency,
          item.phone.slice(0, 38),
          item.email.slice(0, 155),
          (item.website || item.ig || '').slice(0, 155),
          notesParts.join(' • ').slice(0, 500),
        ]
      );

      if (res.affectedRows > 0) {
        insertedCount += 1;
        const [row] = await query('SELECT * FROM exp_lead_prospects WHERE id = ?', [res.insertId]);
        if (row) {
          savedRows.push(row);
          scannedStores.push({ ...row, isNew: true });
        }
      }
    }

    return NextResponse.json({
      ok: true,
      scannedCount: candidates.length,
      insertedCount,
      discoveredLeads: savedRows,
      scannedStores,
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
