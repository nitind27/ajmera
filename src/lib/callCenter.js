import { query } from './db';

const globalForCc = globalThis;

export function maskSecret(val) {
  const s = String(val || '').trim();
  if (!s) return '';
  if (s.length <= 6) return '••••••';
  return `${s.slice(0, 3)}••••••${s.slice(-3)}`;
}

export async function ensureCallCenterTables() {
  if (globalForCc.__ajmeraCallCenterSchemaReady) return;

  await query(`
    CREATE TABLE IF NOT EXISTS cc_global_config (
      id INT PRIMARY KEY,
      shared_number VARCHAR(64) NOT NULL DEFAULT '+91 98250 11223',
      company_label VARCHAR(120) NOT NULL DEFAULT 'Ajmera Fashion Central Desk',
      provider_mode VARCHAR(32) NOT NULL DEFAULT 'webrtc_lan',
      twilio_sid VARCHAR(120) DEFAULT '',
      twilio_token VARCHAR(200) DEFAULT '',
      twilio_twiml_url VARCHAR(400) DEFAULT '',
      exotel_sid VARCHAR(120) DEFAULT '',
      exotel_key VARCHAR(120) DEFAULT '',
      exotel_token VARCHAR(200) DEFAULT '',
      exotel_subdomain VARCHAR(120) DEFAULT 'api.exotel.com',
      ring_timeout_sec INT NOT NULL DEFAULT 15,
      max_concurrent_lines INT NOT NULL DEFAULT 12,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await query(`
    INSERT IGNORE INTO cc_global_config (id, shared_number, company_label, provider_mode, ring_timeout_sec, max_concurrent_lines)
    VALUES (1, '+91 98250 11223', 'Ajmera Fashion Central Desk', 'webrtc_lan', 15, 12)
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS cc_agents (
      id INT AUTO_INCREMENT PRIMARY KEY,
      seat_code VARCHAR(64) NOT NULL UNIQUE,
      agent_name VARCHAR(120) NOT NULL,
      pc_label VARCHAR(80) DEFAULT 'PC Desk',
      status VARCHAR(24) NOT NULL DEFAULT 'online',
      current_call_id INT NULL,
      calls_handled INT NOT NULL DEFAULT 0,
      last_heartbeat_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_cc_agent_status (status, current_call_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS cc_calls (
      id INT AUTO_INCREMENT PRIMARY KEY,
      call_sid VARCHAR(96) NOT NULL UNIQUE,
      direction VARCHAR(20) NOT NULL DEFAULT 'inbound',
      shared_number VARCHAR(64) NOT NULL,
      remote_number VARCHAR(80) NOT NULL,
      remote_name VARCHAR(120) DEFAULT '',
      caller_session_id VARCHAR(96) DEFAULT '',
      assigned_agent_id INT NULL,
      assigned_agent_name VARCHAR(120) DEFAULT '',
      assigned_seat_code VARCHAR(64) DEFAULT '',
      declined_agent_ids TEXT,
      status VARCHAR(24) NOT NULL DEFAULT 'queued',
      transport_mode VARCHAR(24) NOT NULL DEFAULT 'webrtc',
      provider_message TEXT,
      ring_started_at DATETIME NULL,
      answered_at DATETIME NULL,
      ended_at DATETIME NULL,
      notes TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_cc_calls_status (status, assigned_agent_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS cc_rtc_signals (
      id INT AUTO_INCREMENT PRIMARY KEY,
      call_id INT NOT NULL,
      from_peer VARCHAR(96) NOT NULL,
      to_peer VARCHAR(96) NOT NULL,
      signal_type VARCHAR(24) NOT NULL,
      payload LONGTEXT NOT NULL,
      consumed TINYINT(1) NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_cc_sig (call_id, to_peer, consumed)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  globalForCc.__ajmeraCallCenterSchemaReady = true;
}

function parseJsonArray(raw) {
  try {
    const v = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export async function cleanupStaleSeatsAndTimeouts() {
  await ensureCallCenterTables();

  const cfgRows = await query('SELECT * FROM cc_global_config WHERE id = 1 LIMIT 1');
  const cfg = cfgRows[0] || { ring_timeout_sec: 15 };
  const ringTimeout = Math.max(8, Number(cfg.ring_timeout_sec || 15));

  // Mark seats offline if no heartbeat in 35 seconds (release any stuck calls cleanly)
  const staleAgents = await query(
    "SELECT id, current_call_id FROM cc_agents WHERE status != 'offline' AND last_heartbeat_at < (NOW() - INTERVAL 35 SECOND)"
  );
  for (const ag of staleAgents) {
    await query("UPDATE cc_agents SET status = 'offline', current_call_id = NULL WHERE id = ?", [ag.id]);
    if (ag.current_call_id) {
      await query(
        "UPDATE cc_calls SET assigned_agent_id = NULL, assigned_agent_name = '', assigned_seat_code = '', status = 'queued' WHERE id = ? AND status = 'ringing'",
        [ag.current_call_id]
      );
      await query(
        "UPDATE cc_calls SET status = 'ended', ended_at = NOW(), notes = CONCAT(COALESCE(notes, ''), ' [Seat went offline]') WHERE id = ? AND status = 'in-progress'",
        [ag.current_call_id]
      );
      await routeCallToNextAvailablePC(ag.current_call_id);
    }
  }

  // Expire orphaned queued calls older than 5 minutes so stale tests don't linger forever
  await query("UPDATE cc_calls SET status = 'missed', ended_at = NOW() WHERE status = 'queued' AND created_at < (NOW() - INTERVAL 5 MINUTE)");

  // Auto-overflow ringing calls that exceeded ring_timeout_sec to the next PC
  const timedOutCalls = await query(
    'SELECT id, assigned_agent_id, declined_agent_ids FROM cc_calls WHERE status = ? AND ring_started_at IS NOT NULL AND ring_started_at < (NOW() - INTERVAL ? SECOND)',
    ['ringing', ringTimeout]
  );

  for (const c of timedOutCalls) {
    const declined = parseJsonArray(c.declined_agent_ids);
    if (c.assigned_agent_id && !declined.includes(c.assigned_agent_id)) {
      declined.push(c.assigned_agent_id);
      await query(
        "UPDATE cc_agents SET status = 'online', current_call_id = NULL WHERE id = ? AND current_call_id = ?",
        [c.assigned_agent_id, c.id]
      );
    }
    await query(
      "UPDATE cc_calls SET status = 'queued', assigned_agent_id = NULL, assigned_agent_name = '', assigned_seat_code = '', declined_agent_ids = ? WHERE id = ?",
      [JSON.stringify(declined), c.id]
    );
    await routeCallToNextAvailablePC(c.id);
  }

  // Promote queued calls whenever a PC becomes available
  const queuedCalls = await query("SELECT id FROM cc_calls WHERE status = 'queued' ORDER BY id ASC LIMIT 5");
  for (const q of queuedCalls) {
    await routeCallToNextAvailablePC(q.id);
  }
}

export async function routeCallToNextAvailablePC(callId) {
  await ensureCallCenterTables();
  const calls = await query('SELECT * FROM cc_calls WHERE id = ? LIMIT 1', [Number(callId)]);
  const call = calls[0];
  if (!call || !['queued', 'ringing'].includes(call.status)) {
    return null;
  }

  const declinedSet = new Set(parseJsonArray(call.declined_agent_ids).map(Number));
  const candidates = await query(
    "SELECT * FROM cc_agents WHERE status = 'online' AND current_call_id IS NULL ORDER BY calls_handled ASC, id ASC"
  );

  for (const ag of candidates) {
    if (declinedSet.has(Number(ag.id))) continue;

    // Atomic seat claim so 2 calls never claim the same PC at the same millisecond
    const claim = await query(
      "UPDATE cc_agents SET status = 'ringing', current_call_id = ? WHERE id = ? AND status = 'online' AND current_call_id IS NULL",
      [call.id, ag.id]
    );
    if (claim && claim.affectedRows > 0) {
      await query(
        "UPDATE cc_calls SET status = 'ringing', assigned_agent_id = ?, assigned_agent_name = ?, assigned_seat_code = ?, ring_started_at = NOW() WHERE id = ?",
        [ag.id, ag.agent_name, ag.seat_code, call.id]
      );
      return ag;
    }
  }

  // All available PCs are busy or declined -> try resetting declined list once after pause or hold in queue
  return null;
}

export async function createInboundCall({
  remoteNumber = '+91 98765 43210',
  remoteName = 'Wholesale Buyer',
  callerSessionId = '',
  transportMode = 'webrtc',
  customSid = '',
} = {}) {
  await ensureCallCenterTables();
  const cfgRows = await query('SELECT * FROM cc_global_config WHERE id = 1 LIMIT 1');
  const sharedNumber = cfgRows[0]?.shared_number || '+91 98250 11223';
  const callSid = customSid || `AF-IN-${Date.now().toString().slice(-6)}-${Math.floor(10 + Math.random() * 89)}`;

  const res = await query(
    `INSERT INTO cc_calls (call_sid, direction, shared_number, remote_number, remote_name, caller_session_id, declined_agent_ids, status, transport_mode)
     VALUES (?, 'inbound', ?, ?, ?, ?, '[]', 'queued', ?)`,
    [callSid, sharedNumber, String(remoteNumber).trim(), String(remoteName).trim(), String(callerSessionId).trim(), transportMode]
  );

  const assignedAgent = await routeCallToNextAvailablePC(res.insertId);
  const updated = await query('SELECT * FROM cc_calls WHERE id = ? LIMIT 1', [res.insertId]);
  return { call: updated[0], assignedAgent };
}

export async function createOutboundCall({ seatCode, toNumber, customerName = 'Customer', allowDemoLine = false }) {
  await ensureCallCenterTables();
  const cfgRows = await query('SELECT * FROM cc_global_config WHERE id = 1 LIMIT 1');
  const cfg = cfgRows[0] || {};
  const sharedNumber = cfg.shared_number || '+91 98250 11223';

  const agents = await query('SELECT * FROM cc_agents WHERE seat_code = ? LIMIT 1', [seatCode]);
  const agent = agents[0];
  if (!agent) throw new Error('Register your PC seat first.');
  if (agent.current_call_id) throw new Error('Your PC already has an active call.');

  const cleanTo = String(toNumber || '').trim();
  if (!cleanTo) throw new Error('Enter customer phone number to dial.');

  if (cfg.provider_mode === 'webrtc_lan' && !allowDemoLine) {
    throw new Error(
      `SIM/Mobile number (${cleanTo}) par real phone ring karne ke liye Global Number Setup mein Twilio ya Exotel API credentials save karein. Free Web Voice ke liye "Copy Caller Link" use karein ya "Dial via Phone App" dabayein.`
    );
  }
  if (cfg.provider_mode === 'twilio_sip' && (!cfg.twilio_sid || !cfg.twilio_token)) {
    throw new Error('Twilio Account SID & Auth Token Global Number Setup mein enter karein.');
  }
  if (cfg.provider_mode === 'exotel_cloud' && (!cfg.exotel_sid || !cfg.exotel_key || !cfg.exotel_token)) {
    throw new Error('Exotel SID, API Key aur Token Global Number Setup mein enter karein.');
  }

  let transportMode = 'webrtc';
  let providerMessage = `Demo/LAN Busy Line on ${sharedNumber} (${agent.agent_name} • ${agent.pc_label}).`;
  let callSid = `AF-OUT-${Date.now().toString().slice(-6)}-${Math.floor(10 + Math.random() * 89)}`;

  if (cfg.provider_mode === 'twilio_sip' && cfg.twilio_sid && cfg.twilio_token) {
    const auth = Buffer.from(`${cfg.twilio_sid}:${cfg.twilio_token}`).toString('base64');
    const body = new URLSearchParams({
      From: sharedNumber.replace(/\s+/g, ''),
      To: cleanTo.replace(/\s+/g, ''),
      Url: cfg.twilio_twiml_url || 'http://demo.twilio.com/docs/voice.xml',
    });
    const tRes = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(cfg.twilio_sid)}/Calls.json`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
    });
    const tJson = await tRes.json().catch(() => ({}));
    if (!tRes.ok) {
      throw new Error(tJson.message || `Twilio HTTP ${tRes.status}`);
    }
    callSid = tJson.sid || callSid;
    transportMode = 'twilio';
    providerMessage = `Twilio Live PSTN Call initiated (${callSid}) via Shared Caller ID ${sharedNumber}`;
  } else if (cfg.provider_mode === 'exotel_cloud' && cfg.exotel_sid && cfg.exotel_key && cfg.exotel_token) {
    const auth = Buffer.from(`${cfg.exotel_key}:${cfg.exotel_token}`).toString('base64');
    const sub = cfg.exotel_subdomain || 'api.exotel.com';
    const body = new URLSearchParams({
      From: agent.pc_label || sharedNumber.replace(/\s+/g, ''),
      To: cleanTo.replace(/\s+/g, ''),
      CallerId: sharedNumber.replace(/\s+/g, ''),
    });
    const eRes = await fetch(`https://${sub}/v1/Accounts/${encodeURIComponent(cfg.exotel_sid)}/Calls/connect.json`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
    });
    const eJson = await eRes.json().catch(() => ({}));
    if (!eRes.ok) {
      throw new Error(eJson?.RestException?.Message || `Exotel HTTP ${eRes.status}`);
    }
    callSid = eJson?.Call?.Sid || callSid;
    transportMode = 'exotel';
    providerMessage = `Exotel Live PSTN Call connected (${callSid}) via ExoPhone ${sharedNumber}`;
  }

  const ins = await query(
    `INSERT INTO cc_calls (call_sid, direction, shared_number, remote_number, remote_name, assigned_agent_id, assigned_agent_name, assigned_seat_code, declined_agent_ids, status, transport_mode, provider_message, answered_at)
     VALUES (?, 'outbound', ?, ?, ?, ?, ?, ?, '[]', 'in-progress', ?, ?, NOW())`,
    [callSid, sharedNumber, cleanTo, customerName || cleanTo, agent.id, agent.agent_name, agent.seat_code, transportMode, providerMessage]
  );

  await query(
    "UPDATE cc_agents SET status = 'busy', current_call_id = ?, calls_handled = calls_handled + 1 WHERE id = ?",
    [ins.insertId, agent.id]
  );

  const created = await query('SELECT * FROM cc_calls WHERE id = ? LIMIT 1', [ins.insertId]);
  return created[0];
}

export async function fetchCallCenterBootstrap(seatCode = '') {
  await cleanupStaleSeatsAndTimeouts();

  const [cfgRows, agents, recentCalls, pendingSignals] = await Promise.all([
    query('SELECT * FROM cc_global_config WHERE id = 1 LIMIT 1'),
    query('SELECT * FROM cc_agents ORDER BY CASE WHEN status = "offline" THEN 2 ELSE 1 END ASC, id ASC'),
    query('SELECT * FROM cc_calls ORDER BY id DESC LIMIT 40'),
    seatCode
      ? query(
          'SELECT * FROM cc_rtc_signals WHERE to_peer = ? AND consumed = 0 ORDER BY id ASC LIMIT 30',
          [seatCode]
        )
      : Promise.resolve([]),
  ]);

  const rawCfg = cfgRows[0] || {};
  const config = {
    shared_number: rawCfg.shared_number || '+91 98250 11223',
    company_label: rawCfg.company_label || 'Ajmera Fashion Central Desk',
    provider_mode: rawCfg.provider_mode || 'webrtc_lan',
    twilio_sid: rawCfg.twilio_sid || '',
    has_twilio_token: Boolean(rawCfg.twilio_token),
    masked_twilio_token: maskSecret(rawCfg.twilio_token),
    twilio_twiml_url: rawCfg.twilio_twiml_url || '',
    exotel_sid: rawCfg.exotel_sid || '',
    exotel_key: rawCfg.exotel_key || '',
    has_exotel_token: Boolean(rawCfg.exotel_token),
    exotel_subdomain: rawCfg.exotel_subdomain || 'api.exotel.com',
    ring_timeout_sec: Number(rawCfg.ring_timeout_sec || 15),
    max_concurrent_lines: Number(rawCfg.max_concurrent_lines || 12),
  };

  const activeCalls = recentCalls.filter((c) => ['queued', 'ringing', 'in-progress'].includes(c.status));
  const stats = {
    activeLines: activeCalls.filter((c) => c.status === 'in-progress').length,
    ringingLines: activeCalls.filter((c) => c.status === 'ringing').length,
    queuedLines: activeCalls.filter((c) => c.status === 'queued').length,
    onlineSeats: agents.filter((a) => a.status === 'online').length,
    busySeats: agents.filter((a) => a.status === 'busy' || a.status === 'ringing').length,
    totalSeats: agents.filter((a) => a.status !== 'offline').length,
    maxConcurrentLines: config.max_concurrent_lines,
  };

  return { config, agents, activeCalls, recentCalls, pendingSignals, stats };
}
