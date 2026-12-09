import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { fetchGlobalLeadsBootstrap } from '@/lib/globalLeadsData';
import { TARGET_EXPORT_MARKETS } from '@/lib/globalLeadsConstants';

export const dynamic = 'force-dynamic';

function pickMarket(country) {
  return (
    TARGET_EXPORT_MARKETS.find((m) => m.country.toLowerCase() === String(country || '').trim().toLowerCase()) ||
    TARGET_EXPORT_MARKETS[0]
  );
}

function computeMatchScore(niche, budgetUsd, categoriesCount) {
  let score = 82;
  if (String(niche).includes('Bridal') || String(niche).includes('Importer')) score += 6;
  else if (String(niche).includes('Ethnic')) score += 5;
  if (Number(budgetUsd) >= 15000) score += 6;
  else if (Number(budgetUsd) >= 8000) score += 4;
  score += Math.min(4, Math.max(1, categoriesCount));
  return Math.min(99, score);
}

async function createPairedSession({
  leadId,
  buyerName,
  companyName,
  country,
  city,
  sessionDate,
  requestedLocalSlot,
  categoriesFocus,
  languagePref,
  budgetLabel,
  phoneWhatsapp,
  email,
}) {
  const market = pickMarket(country);
  const existing = await query(
    "SELECT buyer_local_slot, surat_ist_slot FROM exp_auto_sessions WHERE session_date = ? AND status != 'Rescheduled'",
    [sessionDate]
  );
  const busySet = new Set(existing.map((r) => r.surat_ist_slot));

  let chosenSlot = market.slots.find((s) => s.buyerLocal === requestedLocalSlot);
  if (!chosenSlot || busySet.has(chosenSlot.suratIst)) {
    chosenSlot = market.slots.find((s) => !busySet.has(s.suratIst)) || market.slots[0];
  }

  const suffix = Date.now().toString().slice(-4);
  const sessionCode = `AUTO-VID-2026-${suffix}`;
  const roomUrl = `https://meet.ajmerafashion.com/export-${market.code}-${suffix}`;

  await query(
    `INSERT INTO exp_auto_sessions (
      session_code, lead_id, buyer_name, company_name, country, city, timezone_label,
      session_date, buyer_local_slot, surat_ist_slot, categories_focus, language_pref,
      est_budget_label, assigned_specialist, meeting_room_url, phone_whatsapp, email, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Auto-Confirmed')`,
    [
      sessionCode,
      leadId || null,
      buyerName,
      companyName,
      market.country,
      city || market.country,
      market.timezone,
      sessionDate,
      chosenSlot.buyerLocal,
      chosenSlot.suratIst,
      categoriesFocus,
      languagePref || 'English / Hindi',
      budgetLabel || '$8,000 - $15,000 / lot',
      market.specialist,
      roomUrl,
      phoneWhatsapp || 'Verify via Maps',
      email || '',
    ]
  );

  // Also sync into core video_slots & enquiries so Master Admin sees every overseas booking
  await query(
    `INSERT INTO video_slots (booking_code, full_name, phone, city, preferred_date, time_slot, language, category_interest, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'scheduled')`,
    [
      sessionCode,
      `${buyerName} (${companyName})`,
      phoneWhatsapp || 'Verify via Maps',
      `${city || market.country}, ${market.country}`,
      sessionDate,
      `${chosenSlot.suratIst} / ${chosenSlot.buyerLocal}`,
      languagePref || 'English',
      categoriesFocus.slice(0, 110),
    ]
  );

  await query(
    `INSERT INTO enquiries (enquiry_type, full_name, phone, email, city, business_name, product_interest, quantity_estimate, message, status)
     VALUES ('video_call', ?, ?, ?, ?, ?, ?, ?, ?, 'new')`,
    [
      buyerName,
      phoneWhatsapp,
      email || '',
      `${city || market.country}, ${market.country}`,
      companyName,
      categoriesFocus.slice(0, 210),
      budgetLabel || 'Export Wholesale Lot',
      `Auto-Booked Export Discovery Session ${sessionCode} on ${sessionDate} (${chosenSlot.buyerLocal} / ${chosenSlot.suratIst}). Room: ${roomUrl}`,
    ]
  );

  const [session] = await query('SELECT * FROM exp_auto_sessions WHERE session_code = ? LIMIT 1', [sessionCode]);
  return session;
}

export async function GET() {
  try {
    const data = await fetchGlobalLeadsBootstrap();
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { action } = body;

    if (action === 'auto_book_inbound') {
      const companyName = String(body.company_name || '').trim();
      const buyerName = String(body.buyer_name || '').trim();
      const phone = String(body.phone_whatsapp || '').trim();
      if (!companyName || !buyerName || !phone) {
        return NextResponse.json({ error: 'Company Name, Contact Name & WhatsApp Number are required.' }, { status: 400 });
      }

      const market = pickMarket(body.country);
      const cats = Array.isArray(body.categories) && body.categories.length > 0
        ? body.categories.join(', ')
        : String(body.categories_wanted || 'Banarasi Silk Sarees, Bridal Lehengas');
      const budgetUsd = Math.max(2000, Number(body.est_monthly_volume_usd) || 10000);
      const score = computeMatchScore(body.buyer_niche || 'Bridal Boutique', budgetUsd, cats.split(',').length);
      const leadCode = `GLD-${market.code.toUpperCase()}-${Date.now().toString().slice(-4)}`;
      const sessionDate = body.session_date || new Date(Date.now() + 86400000).toISOString().slice(0, 10);

      const leadRes = await query(
        `INSERT INTO exp_lead_prospects (
          lead_code, company_name, buyer_name, country, country_code, city, buyer_niche,
          categories_wanted, est_monthly_volume_usd, ai_match_score, timezone_label, preferred_currency,
          phone_whatsapp, email, website_handle, source_channel, lead_stage, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Inbound Auto-Match', 'Auto-Session Booked', ?)`,
        [
          leadCode,
          companyName,
          buyerName,
          market.country,
          market.code,
          String(body.city || market.country).trim(),
          body.buyer_niche || 'Bridal Boutique',
          cats,
          budgetUsd,
          score,
          market.timezone,
          market.currency,
          phone,
          String(body.email || '').trim(),
          String(body.website_handle || '').trim(),
          String(body.notes || `Auto-matched international buyer looking for ${cats}`).trim(),
        ]
      );

      const session = await createPairedSession({
        leadId: leadRes.insertId,
        buyerName,
        companyName,
        country: market.country,
        city: body.city || market.country,
        sessionDate,
        requestedLocalSlot: body.requested_local_slot,
        categoriesFocus: cats,
        languagePref: body.language_pref || 'English / Hindi',
        budgetLabel: `${market.currency} ~${Math.round(budgetUsd).toLocaleString()} / mo`,
        phoneWhatsapp: phone,
        email: body.email || '',
      });

      await query(
        'UPDATE exp_lead_prospects SET booked_session_code = ?, booked_slot_label = ? WHERE id = ?',
        [session.session_code, `${session.session_date} • ${session.buyer_local_slot} (${session.surat_ist_slot})`, leadRes.insertId]
      );

      const [lead] = await query('SELECT * FROM exp_lead_prospects WHERE id = ?', [leadRes.insertId]);
      return NextResponse.json({ ok: true, lead, session }, { status: 201 });
    }

    if (action === 'auto_book_prospect') {
      const leadId = Number(body.lead_id);
      const [lead] = await query('SELECT * FROM exp_lead_prospects WHERE id = ? LIMIT 1', [leadId]);
      if (!lead) return NextResponse.json({ error: 'Prospect not found.' }, { status: 404 });

      const sessionDate = body.session_date || new Date(Date.now() + 86400000).toISOString().slice(0, 10);
      const session = await createPairedSession({
        leadId: lead.id,
        buyerName: lead.buyer_name,
        companyName: lead.company_name,
        country: lead.country,
        city: lead.city,
        sessionDate,
        requestedLocalSlot: body.requested_local_slot,
        categoriesFocus: lead.categories_wanted,
        languagePref: body.language_pref || 'English / Hindi',
        budgetLabel: `$${Number(lead.est_monthly_volume_usd).toLocaleString()} / mo`,
        phoneWhatsapp: lead.phone_whatsapp,
        email: lead.email,
      });

      await query(
        "UPDATE exp_lead_prospects SET lead_stage = 'Auto-Session Booked', booked_session_code = ?, booked_slot_label = ? WHERE id = ?",
        [session.session_code, `${session.session_date} • ${session.buyer_local_slot} (${session.surat_ist_slot})`, lead.id]
      );

      return NextResponse.json({ ok: true, session }, { status: 201 });
    }

    if (action === 'create_prospect') {
      const companyName = String(body.company_name || '').trim();
      const buyerName = String(body.buyer_name || '').trim();
      const phone = String(body.phone_whatsapp || '').trim();
      if (!companyName || !phone) {
        return NextResponse.json({ error: 'Company Name & WhatsApp/Phone required.' }, { status: 400 });
      }
      const market = pickMarket(body.country);
      const cats = String(body.categories_wanted || 'Banarasi Silk Sarees, Bridal Lehengas').trim();
      const budgetUsd = Math.max(2000, Number(body.est_monthly_volume_usd) || 10000);
      const score = computeMatchScore(body.buyer_niche || 'Multi-Brand Ethnic Store', budgetUsd, cats.split(',').length);
      const leadCode = `GLD-${market.code.toUpperCase()}-${Date.now().toString().slice(-4)}`;

      const res = await query(
        `INSERT INTO exp_lead_prospects (
          lead_code, company_name, buyer_name, country, country_code, city, buyer_niche,
          categories_wanted, est_monthly_volume_usd, ai_match_score, timezone_label, preferred_currency,
          phone_whatsapp, email, website_handle, source_channel, lead_stage, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New Match', ?)`,
        [
          leadCode,
          companyName,
          buyerName || companyName,
          market.country,
          market.code,
          String(body.city || market.country).trim(),
          body.buyer_niche || 'Multi-Brand Ethnic Store',
          cats,
          budgetUsd,
          score,
          market.timezone,
          market.currency,
          phone,
          String(body.email || '').trim(),
          String(body.website_handle || '').trim(),
          body.source_channel || 'Social Discovery',
          String(body.notes || '').trim(),
        ]
      );
      const [lead] = await query('SELECT * FROM exp_lead_prospects WHERE id = ?', [res.insertId]);
      return NextResponse.json({ ok: true, lead }, { status: 201 });
    }

    if (action === 'convert_to_buyer') {
      const leadId = Number(body.lead_id);
      const [lead] = await query('SELECT * FROM exp_lead_prospects WHERE id = ? LIMIT 1', [leadId]);
      if (!lead) return NextResponse.json({ error: 'Lead not found.' }, { status: 404 });

      const market = pickMarket(lead.country);
      const buyerCode = `EXP-BUY-${Date.now().toString().slice(-4)}`;
      await query(
        `INSERT INTO exp_buyers (
          buyer_code, company_name, contact_person, country, city, port_of_discharge,
          tax_reg_no, preferred_currency, preferred_incoterm, payment_terms, phone_whatsapp, email
        ) VALUES (?, ?, ?, ?, ?, ?, 'Pending KYC / EORI', ?, ?, ?, ?, ?)`,
        [
          buyerCode,
          lead.company_name,
          String(body.contact_person || lead.buyer_name || lead.company_name).trim(),
          lead.country,
          lead.city,
          String(body.port_of_discharge || market.defaultPort).trim(),
          lead.preferred_currency || market.currency,
          body.preferred_incoterm || 'CIF',
          String(body.payment_terms || '50% TT Advance / 50% Against BL').trim(),
          String(body.phone_whatsapp || lead.phone_whatsapp || 'Verify Contact').trim(),
          lead.email || '',
        ]
      );

      await query("UPDATE exp_lead_prospects SET lead_stage = 'Converted to Buyer' WHERE id = ?", [lead.id]);
      return NextResponse.json({ ok: true, buyer_code: buyerCode }, { status: 201 });
    }

    return NextResponse.json({ error: 'Unknown global leads action.' }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json();
    const { action } = body;

    if (action === 'update_contact') {
      const id = Number(body.id);
      if (!id) return NextResponse.json({ error: 'Lead id required.' }, { status: 400 });
      await query(
        'UPDATE exp_lead_prospects SET phone_whatsapp = COALESCE(?, phone_whatsapp), email = COALESCE(?, email), buyer_name = COALESCE(NULLIF(?, \'\'), buyer_name) WHERE id = ?',
        [body.phone_whatsapp ?? null, body.email ?? null, body.buyer_name ?? null, id]
      );
      const [lead] = await query('SELECT * FROM exp_lead_prospects WHERE id = ?', [id]);
      return NextResponse.json({ ok: true, lead });
    }

    if (action === 'mark_outreach_sent') {
      const id = Number(body.id);
      await query(
        "UPDATE exp_lead_prospects SET lead_stage = CASE WHEN lead_stage = 'New Match' THEN 'WhatsApp Outreach Sent' ELSE lead_stage END WHERE id = ?",
        [id]
      );
      const [lead] = await query('SELECT * FROM exp_lead_prospects WHERE id = ?', [id]);
      return NextResponse.json({ ok: true, lead });
    }

    if (action === 'update_session_status') {
      const id = Number(body.id);
      const status = ['Auto-Confirmed', 'Completed', 'Rescheduled'].includes(body.status) ? body.status : 'Completed';
      await query('UPDATE exp_auto_sessions SET status = ? WHERE id = ?', [status, id]);
      const [session] = await query('SELECT * FROM exp_auto_sessions WHERE id = ?', [id]);
      return NextResponse.json({ ok: true, session });
    }

    return NextResponse.json({ error: 'Unknown patch action.' }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
