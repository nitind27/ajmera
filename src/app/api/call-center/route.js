import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import {
  createInboundCall,
  createOutboundCall,
  ensureCallCenterTables,
  fetchCallCenterBootstrap,
  routeCallToNextAvailablePC,
} from '@/lib/callCenter';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    await ensureCallCenterTables();
    const { searchParams } = req.nextUrl;
    const seatCode = String(searchParams.get('seat') || '').trim();
    if (seatCode) {
      await query(
        "UPDATE cc_agents SET last_heartbeat_at = NOW(), status = CASE WHEN status = 'offline' THEN 'online' ELSE status END WHERE seat_code = ?",
        [seatCode]
      );
    }
    const data = await fetchCallCenterBootstrap(seatCode);
    return NextResponse.json({ ok: true, serverNow: new Date().toISOString(), ...data });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    await ensureCallCenterTables();
    const body = await req.json();
    const action = String(body?.action || '').trim();
    const seatCode = String(body?.seatCode || '').trim();

    if (action === 'register_seat') {
      const code = String(body.seat_code || body.seatCode || '').trim() || `PC-${Date.now().toString().slice(-4)}`;
      const name = String(body.agent_name || 'Operator Desk').trim();
      const pcLabel = String(body.pc_label || code).trim();

      await query(
        `INSERT INTO cc_agents (seat_code, agent_name, pc_label, status, last_heartbeat_at)
         VALUES (?, ?, ?, 'online', NOW())
         ON DUPLICATE KEY UPDATE agent_name = VALUES(agent_name), pc_label = VALUES(pc_label),
           status = CASE WHEN current_call_id IS NULL THEN 'online' ELSE status END, last_heartbeat_at = NOW()`,
        [code, name, pcLabel]
      );

      const data = await fetchCallCenterBootstrap(code);
      return NextResponse.json({ ok: true, seatCode: code, message: `Joined Shared Desk as ${name} (${pcLabel})`, ...data });
    }

    if (action === 'set_status') {
      const nextStatus = ['online', 'break', 'offline'].includes(body.status) ? body.status : 'online';
      const rows = await query('SELECT id, current_call_id FROM cc_agents WHERE seat_code = ? LIMIT 1', [seatCode]);
      const ag = rows[0];
      if (ag) {
        if (nextStatus !== 'online' && ag.current_call_id) {
          // Release ringing call to hunt immediately to next PC
          await query(
            "UPDATE cc_calls SET assigned_agent_id = NULL, assigned_agent_name = '', assigned_seat_code = '', status = 'queued' WHERE id = ? AND status = 'ringing'",
            [ag.current_call_id]
          );
          await query('UPDATE cc_agents SET status = ?, current_call_id = NULL, last_heartbeat_at = NOW() WHERE id = ?', [
            nextStatus,
            ag.id,
          ]);
          await routeCallToNextAvailablePC(ag.current_call_id);
        } else {
          await query('UPDATE cc_agents SET status = ?, last_heartbeat_at = NOW() WHERE id = ?', [nextStatus, ag.id]);
        }
      }
      const data = await fetchCallCenterBootstrap(seatCode);
      return NextResponse.json({ ok: true, ...data });
    }

    if (action === 'save_global_config') {
      const sharedNumber = String(body.shared_number || '+91 98250 11223').trim();
      const companyLabel = String(body.company_label || 'Ajmera Fashion Central Desk').trim();
      const providerMode = ['webrtc_lan', 'twilio_sip', 'exotel_cloud'].includes(body.provider_mode)
        ? body.provider_mode
        : 'webrtc_lan';
      const ringTimeout = Math.min(60, Math.max(8, Number(body.ring_timeout_sec || 15)));
      const maxLines = Math.min(50, Math.max(2, Number(body.max_concurrent_lines || 12)));

      const twilioSid = String(body.twilio_sid || '').trim();
      const twilioToken = String(body.twilio_token || '').trim();
      const twilioTwimlUrl = String(body.twilio_twiml_url || '').trim();
      const exotelSid = String(body.exotel_sid || '').trim();
      const exotelKey = String(body.exotel_key || '').trim();
      const exotelToken = String(body.exotel_token || '').trim();
      const exotelSub = String(body.exotel_subdomain || 'api.exotel.com').trim();

      await query(
        `UPDATE cc_global_config
         SET shared_number = ?, company_label = ?, provider_mode = ?, ring_timeout_sec = ?, max_concurrent_lines = ?,
             twilio_sid = ?, twilio_twiml_url = ?, exotel_sid = ?, exotel_key = ?, exotel_subdomain = ?,
             twilio_token = CASE WHEN ? != '' AND ? NOT LIKE '%••%' THEN ? ELSE twilio_token END,
             exotel_token = CASE WHEN ? != '' AND ? NOT LIKE '%••%' THEN ? ELSE exotel_token END
         WHERE id = 1`,
        [
          sharedNumber,
          companyLabel,
          providerMode,
          ringTimeout,
          maxLines,
          twilioSid,
          twilioTwimlUrl,
          exotelSid,
          exotelKey,
          exotelSub,
          twilioToken,
          twilioToken,
          twilioToken,
          exotelToken,
          exotelToken,
          exotelToken,
        ]
      );

      // Reflect updated shared number on waiting/active global view
      const data = await fetchCallCenterBootstrap(seatCode);
      return NextResponse.json({ ok: true, message: `Global Shared Number updated to ${sharedNumber} for all connected PCs!`, ...data });
    }

    if (action === 'inbound_call') {
      const { call, assignedAgent } = await createInboundCall({
        remoteNumber: body.remote_number || `+91 98${Math.floor(10000000 + Math.random() * 89999999)}`,
        remoteName: body.remote_name || 'Incoming Buyer',
        callerSessionId: body.caller_session_id || '',
        transportMode: body.transport_mode || 'webrtc',
      });
      const data = await fetchCallCenterBootstrap(seatCode);
      return NextResponse.json({
        ok: true,
        call,
        assignedAgent,
        message: assignedAgent
          ? `Ringing on ${assignedAgent.agent_name} (${assignedAgent.pc_label})`
          : 'All online PCs are busy — Caller placed in Queue (rings first free PC).',
        ...data,
      });
    }

    if (action === 'outbound_call') {
      const call = await createOutboundCall({
        seatCode,
        toNumber: body.to_number,
        customerName: body.customer_name || body.to_number,
        allowDemoLine: Boolean(body.allow_demo_line),
      });
      const data = await fetchCallCenterBootstrap(seatCode);
      return NextResponse.json({ ok: true, call, message: `Dialing ${call.remote_number} from Shared Number ${call.shared_number}`, ...data });
    }

    if (action === 'answer_call') {
      const callId = Number(body.call_id);
      const agents = await query('SELECT * FROM cc_agents WHERE seat_code = ? LIMIT 1', [seatCode]);
      const ag = agents[0];
      if (!ag) return NextResponse.json({ ok: false, error: 'Seat not found' }, { status: 404 });

      await query(
        "UPDATE cc_calls SET status = 'in-progress', assigned_agent_id = ?, assigned_agent_name = ?, assigned_seat_code = ?, answered_at = NOW() WHERE id = ? AND status IN ('ringing', 'queued')",
        [ag.id, ag.agent_name, ag.seat_code, callId]
      );
      await query(
        "UPDATE cc_agents SET status = 'busy', current_call_id = ?, calls_handled = calls_handled + 1, last_heartbeat_at = NOW() WHERE id = ?",
        [callId, ag.id]
      );
      const data = await fetchCallCenterBootstrap(seatCode);
      return NextResponse.json({ ok: true, message: 'Call connected!', ...data });
    }

    if (action === 'decline_call') {
      const callId = Number(body.call_id);
      const agents = await query('SELECT * FROM cc_agents WHERE seat_code = ? LIMIT 1', [seatCode]);
      const ag = agents[0];
      const calls = await query('SELECT * FROM cc_calls WHERE id = ? LIMIT 1', [callId]);
      const call = calls[0];
      if (call && ag) {
        let declined = [];
        try {
          declined = JSON.parse(call.declined_agent_ids || '[]');
        } catch {
          declined = [];
        }
        if (!declined.includes(ag.id)) declined.push(ag.id);

        await query("UPDATE cc_agents SET status = 'online', current_call_id = NULL WHERE id = ? AND current_call_id = ?", [ag.id, callId]);
        await query(
          "UPDATE cc_calls SET status = 'queued', assigned_agent_id = NULL, assigned_agent_name = '', assigned_seat_code = '', declined_agent_ids = ? WHERE id = ?",
          [JSON.stringify(declined), callId]
        );
        const nextAg = await routeCallToNextAvailablePC(callId);
        const data = await fetchCallCenterBootstrap(seatCode);
        return NextResponse.json({
          ok: true,
          message: nextAg ? `Forwarded to ${nextAg.agent_name} (${nextAg.pc_label})!` : 'No other free PC — holding in queue.',
          ...data,
        });
      }
      const data = await fetchCallCenterBootstrap(seatCode);
      return NextResponse.json({ ok: true, ...data });
    }

    if (action === 'transfer_call') {
      const callId = Number(body.call_id);
      const targetSeatCode = String(body.target_seat_code || '').trim();
      const targetRows = await query('SELECT * FROM cc_agents WHERE seat_code = ? AND current_call_id IS NULL LIMIT 1', [targetSeatCode]);
      const target = targetRows[0];
      if (!target) {
        return NextResponse.json({ ok: false, error: 'Target PC is busy or offline.' }, { status: 400 });
      }
      await query("UPDATE cc_agents SET status = 'online', current_call_id = NULL WHERE seat_code = ? AND current_call_id = ?", [seatCode, callId]);
      await query("UPDATE cc_agents SET status = 'ringing', current_call_id = ? WHERE id = ?", [callId, target.id]);
      await query(
        "UPDATE cc_calls SET status = 'ringing', assigned_agent_id = ?, assigned_agent_name = ?, assigned_seat_code = ?, ring_started_at = NOW() WHERE id = ?",
        [target.id, target.agent_name, target.seat_code, callId]
      );
      const data = await fetchCallCenterBootstrap(seatCode);
      return NextResponse.json({ ok: true, message: `Transferred call to ${target.agent_name} (${target.pc_label})!`, ...data });
    }

    if (action === 'end_call') {
      const callId = Number(body.call_id);
      await query(
        "UPDATE cc_calls SET status = 'ended', ended_at = NOW(), notes = COALESCE(?, notes) WHERE id = ?",
        [body.notes ? String(body.notes) : null, callId]
      );
      await query("UPDATE cc_agents SET status = 'online', current_call_id = NULL WHERE current_call_id = ?", [callId]);
      // Promote next queued caller to newly freed PC
      const qRows = await query("SELECT id FROM cc_calls WHERE status = 'queued' ORDER BY id ASC LIMIT 1");
      if (qRows[0]?.id) {
        await routeCallToNextAvailablePC(qRows[0].id);
      }
      const data = await fetchCallCenterBootstrap(seatCode);
      return NextResponse.json({ ok: true, message: 'Call ended — Desk available for next caller.', ...data });
    }

    if (action === 'save_notes') {
      const callId = Number(body.call_id);
      await query('UPDATE cc_calls SET notes = ? WHERE id = ?', [String(body.notes || ''), callId]);
      const data = await fetchCallCenterBootstrap(seatCode);
      return NextResponse.json({ ok: true, message: 'Call notes saved.', ...data });
    }

    if (action === 'send_signal') {
      const callId = Number(body.call_id);
      const fromPeer = String(body.from_peer || seatCode).trim();
      const toPeer = String(body.to_peer || '').trim();
      const signalType = String(body.signal_type || '').trim();
      const payload = JSON.stringify(body.payload || {});
      if (!callId || !toPeer || !signalType) {
        return NextResponse.json({ ok: false, error: 'Missing WebRTC signaling fields' }, { status: 400 });
      }
      await query(
        'INSERT INTO cc_rtc_signals (call_id, from_peer, to_peer, signal_type, payload) VALUES (?, ?, ?, ?, ?)',
        [callId, fromPeer, toPeer, signalType, payload]
      );
      return NextResponse.json({ ok: true });
    }

    if (action === 'ack_signals') {
      const ids = Array.isArray(body.signal_ids) ? body.signal_ids.map(Number).filter(Boolean) : [];
      if (ids.length > 0) {
        const ph = ids.map(() => '?').join(',');
        await query(`UPDATE cc_rtc_signals SET consumed = 1 WHERE id IN (${ph})`, ids);
      }
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ ok: false, error: 'Unknown action' }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
