import { createInboundCall, ensureCallCenterTables } from '@/lib/callCenter';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    await ensureCallCenterTables();
    const formData = await req.formData().catch(() => null);
    const from = String(formData?.get('From') || 'External Caller');
    const callSid = String(formData?.get('CallSid') || '');

    const { assignedAgent } = await createInboundCall({
      remoteNumber: from,
      remoteName: `Phone Caller (${from})`,
      transportMode: 'twilio',
      customSid: callSid || undefined,
    });

    const msg = assignedAgent
      ? `Namaste, connecting your call to ${assignedAgent.agent_name} at Ajmera Fashion Desk.`
      : 'Namaste, all 12 Ajmera Fashion desks are currently assisting buyers. Please hold on the line.';

    const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="alice">${msg}</Say>
  <Pause length="5"/>
</Response>`;

    return new Response(twiml, {
      status: 200,
      headers: { 'Content-Type': 'text/xml; charset=utf-8' },
    });
  } catch (err) {
    return new Response(
      `<?xml version="1.0" encoding="UTF-8"?><Response><Say>System notice: ${String(err.message).replace(/[<>&]/g, '')}</Say></Response>`,
      { status: 200, headers: { 'Content-Type': 'text/xml; charset=utf-8' } }
    );
  }
}
