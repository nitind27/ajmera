import http from 'node:http';
import net from 'node:net';
import tls from 'node:tls';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { query } from './db';
import { PRODUCTION_SITE_URL } from './siteUrl';

const globalForProxy = globalThis;

export async function ensureVpsBridgeTable() {
  if (globalForProxy.__ajmeraVpsTableReady) return;
  await query(`
    CREATE TABLE IF NOT EXISTS social_network_bridge (
      id INT PRIMARY KEY,
      vps_proxy_url VARCHAR(500) DEFAULT '',
      vps_proxy_enabled TINYINT(1) DEFAULT 0,
      vps_label VARCHAR(120) DEFAULT 'Singapore / UAE VPS',
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
  const envProxy = String(process.env.TIKTOK_VPS_PROXY || '').trim();
  await query(
    `INSERT IGNORE INTO social_network_bridge (id, vps_proxy_url, vps_proxy_enabled, vps_label)
     VALUES (1, ?, ?, 'Global TikTok VPS')`,
    [envProxy, envProxy ? 1 : 0]
  );
  globalForProxy.__ajmeraVpsTableReady = true;
}

export function maskProxyUrl(rawUrl) {
  const s = String(rawUrl || '').trim();
  if (!s) return '';
  try {
    const u = new URL(s);
    if (u.password) u.password = '••••';
    if (u.username) u.username = `${u.username.slice(0, 2)}••`;
    return u.toString();
  } catch {
    return s.length > 10 ? `${s.slice(0, 6)}••••${s.slice(-4)}` : '••••';
  }
}

export async function getVpsBridgeConfig() {
  await ensureVpsBridgeTable();
  const rows = await query('SELECT vps_proxy_url, vps_proxy_enabled, vps_label, updated_at FROM social_network_bridge WHERE id = 1 LIMIT 1');
  const row = rows[0] || {};
  const proxyUrl = String(row.vps_proxy_url || process.env.TIKTOK_VPS_PROXY || '').trim();
  return {
    proxyUrl,
    enabled: Boolean(row.vps_proxy_enabled) && Boolean(proxyUrl),
    label: String(row.vps_label || 'Global TikTok VPS'),
    maskedUrl: maskProxyUrl(proxyUrl),
    hasProxyUrl: Boolean(proxyUrl),
    updatedAt: row.updated_at || null,
  };
}

export async function saveVpsBridgeConfig({ proxyUrl, enabled, label, clearProxy = false }) {
  await ensureVpsBridgeTable();
  const cleanLabel = String(label || 'Global TikTok VPS').trim().slice(0, 120) || 'Global TikTok VPS';
  const isEnabled = enabled ? 1 : 0;

  if (clearProxy) {
    await query('UPDATE social_network_bridge SET vps_proxy_url = ?, vps_proxy_enabled = 0, vps_label = ? WHERE id = 1', ['', cleanLabel]);
    return getVpsBridgeConfig();
  }

  const nextUrl = typeof proxyUrl === 'string' ? proxyUrl.trim() : '';
  if (nextUrl && !nextUrl.includes('••••')) {
    // Validate syntax early
    const parsed = new URL(nextUrl);
    if (!['http:', 'https:', 'socks5:', 'socks:'].includes(parsed.protocol)) {
      throw new Error('Proxy URL must start with http://, https://, or socks5://');
    }
    await query('UPDATE social_network_bridge SET vps_proxy_url = ?, vps_proxy_enabled = ?, vps_label = ? WHERE id = 1', [
      nextUrl,
      isEnabled,
      cleanLabel,
    ]);
  } else {
    await query('UPDATE social_network_bridge SET vps_proxy_enabled = ?, vps_label = ? WHERE id = 1', [isEnabled, cleanLabel]);
  }
  return getVpsBridgeConfig();
}

function readExactBytes(socket, count, bufferedRef) {
  return new Promise((resolve, reject) => {
    const check = () => {
      if (bufferedRef.buf.length >= count) {
        const out = bufferedRef.buf.subarray(0, count);
        bufferedRef.buf = bufferedRef.buf.subarray(count);
        cleanup();
        resolve(out);
        return true;
      }
      return false;
    };
    const onData = (chunk) => {
      bufferedRef.buf = Buffer.concat([bufferedRef.buf, chunk]);
      check();
    };
    const onErr = (err) => {
      cleanup();
      reject(err);
    };
    const onClose = () => {
      cleanup();
      reject(new Error('Proxy socket closed before handshake completed.'));
    };
    const cleanup = () => {
      socket.off('data', onData);
      socket.off('error', onErr);
      socket.off('close', onClose);
    };
    if (check()) return;
    socket.on('data', onData);
    socket.on('error', onErr);
    socket.on('close', onClose);
  });
}

async function openTunnelSocket(proxyUrl, targetHost, targetPort, timeoutMs = 15000) {
  const proxy = new URL(proxyUrl);
  const proxyHost = proxy.hostname;
  const isSocks = proxy.protocol === 'socks5:' || proxy.protocol === 'socks:';
  const isTlsProxy = proxy.protocol === 'https:';
  const proxyPort = Number(proxy.port || (isSocks ? 1080 : isTlsProxy ? 443 : 8080));
  const username = decodeURIComponent(proxy.username || '');
  const password = decodeURIComponent(proxy.password || '');

  const rawSocket = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      sock.destroy();
      reject(new Error(`Timed out connecting to VPS proxy ${proxyHost}:${proxyPort}`));
    }, timeoutMs);
    const sock = isTlsProxy
      ? tls.connect({ host: proxyHost, port: proxyPort, servername: proxyHost })
      : net.connect({ host: proxyHost, port: proxyPort });
    sock.once('connect', () => {
      if (!isTlsProxy) {
        clearTimeout(timer);
        resolve(sock);
      }
    });
    sock.once('secureConnect', () => {
      clearTimeout(timer);
      resolve(sock);
    });
    sock.once('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });

  if (isSocks) {
    const bufferedRef = { buf: Buffer.alloc(0) };
    const methods = username || password ? [0x00, 0x02] : [0x00];
    rawSocket.write(Buffer.from([0x05, methods.length, ...methods]));
    const greet = await readExactBytes(rawSocket, 2, bufferedRef);
    if (greet[0] !== 0x05 || greet[1] === 0xff) {
      rawSocket.destroy();
      throw new Error('SOCKS5 proxy rejected authentication method.');
    }
    if (greet[1] === 0x02) {
      const uBuf = Buffer.from(username, 'utf8');
      const pBuf = Buffer.from(password, 'utf8');
      rawSocket.write(Buffer.concat([Buffer.from([0x01, uBuf.length]), uBuf, Buffer.from([pBuf.length]), pBuf]));
      const authRes = await readExactBytes(rawSocket, 2, bufferedRef);
      if (authRes[1] !== 0x00) {
        rawSocket.destroy();
        throw new Error('SOCKS5 proxy username/password rejected.');
      }
    }
    const hostBuf = Buffer.from(targetHost, 'utf8');
    const portBuf = Buffer.alloc(2);
    portBuf.writeUInt16BE(targetPort, 0);
    rawSocket.write(Buffer.concat([Buffer.from([0x05, 0x01, 0x00, 0x03, hostBuf.length]), hostBuf, portBuf]));
    const repHead = await readExactBytes(rawSocket, 4, bufferedRef);
    if (repHead[1] !== 0x00) {
      rawSocket.destroy();
      throw new Error(`SOCKS5 CONNECT rejected target ${targetHost}:${targetPort} (code ${repHead[1]}).`);
    }
    if (repHead[3] === 0x01) await readExactBytes(rawSocket, 6, bufferedRef);
    else if (repHead[3] === 0x04) await readExactBytes(rawSocket, 18, bufferedRef);
    else if (repHead[3] === 0x03) {
      const lenByte = await readExactBytes(rawSocket, 1, bufferedRef);
      await readExactBytes(rawSocket, lenByte[0] + 2, bufferedRef);
    }
    if (bufferedRef.buf.length > 0) rawSocket.unshift(bufferedRef.buf);
    return rawSocket;
  }

  // HTTP / HTTPS CONNECT tunnel
  const lines = [`CONNECT ${targetHost}:${targetPort} HTTP/1.1`, `Host: ${targetHost}:${targetPort}`];
  if (username || password) {
    const auth = Buffer.from(`${username}:${password}`, 'utf8').toString('base64');
    lines.push(`Proxy-Authorization: Basic ${auth}`);
  }
  lines.push('Connection: Keep-Alive', '', '');
  rawSocket.write(lines.join('\r\n'));

  await new Promise((resolve, reject) => {
    let acc = Buffer.alloc(0);
    const onData = (chunk) => {
      acc = Buffer.concat([acc, chunk]);
      const idx = acc.indexOf('\r\n\r\n');
      if (idx === -1) return;
      cleanup();
      const head = acc.subarray(0, idx).toString('utf8');
      const statusMatch = head.match(/^HTTP\/\d\.\d\s+(\d{3})/i);
      const code = statusMatch ? Number(statusMatch[1]) : 0;
      if (code < 200 || code >= 300) {
        rawSocket.destroy();
        reject(new Error(`HTTP Proxy CONNECT failed (${head.split('\r\n')[0]})`));
        return;
      }
      const leftover = acc.subarray(idx + 4);
      if (leftover.length > 0) rawSocket.unshift(leftover);
      resolve();
    };
    const onErr = (err) => {
      cleanup();
      reject(err);
    };
    const cleanup = () => {
      rawSocket.off('data', onData);
      rawSocket.off('error', onErr);
    };
    rawSocket.on('data', onData);
    rawSocket.on('error', onErr);
  });

  return rawSocket;
}

function decodeChunkedBody(buf) {
  const parts = [];
  let offset = 0;
  while (offset < buf.length) {
    const lineEnd = buf.indexOf('\r\n', offset);
    if (lineEnd === -1) break;
    const sizeHex = buf.subarray(offset, lineEnd).toString('utf8').split(';')[0].trim();
    const chunkLen = parseInt(sizeHex, 16);
    if (Number.isNaN(chunkLen) || chunkLen === 0) break;
    const dataStart = lineEnd + 2;
    parts.push(buf.subarray(dataStart, dataStart + chunkLen));
    offset = dataStart + chunkLen + 2;
  }
  return Buffer.concat(parts);
}

/**
 * Performs an HTTP/HTTPS fetch through an HTTP(S) CONNECT or SOCKS5 VPS proxy without external npm deps.
 */
export async function proxiedFetch(url, options = {}, proxyUrl, timeoutMs = 30000) {
  if (!proxyUrl) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      return await fetch(url, { ...options, signal: ctrl.signal });
    } finally {
      clearTimeout(timer);
    }
  }

  const target = new URL(url);
  const isHttps = target.protocol === 'https:';
  const port = Number(target.port || (isHttps ? 443 : 80));
  const method = String(options.method || 'GET').toUpperCase();
  const reqPath = `${target.pathname || '/'}${target.search || ''}`;

  const headers = { Host: target.host, 'User-Agent': 'AjmeraSocialAutopilot/1.0', Connection: 'close' };
  if (options.headers) {
    for (const [k, v] of Object.entries(options.headers)) {
      if (v !== undefined && v !== null) headers[k] = String(v);
    }
  }

  let bodyBuf = null;
  if (options.body !== undefined && options.body !== null) {
    bodyBuf = Buffer.isBuffer(options.body)
      ? options.body
      : options.body instanceof Uint8Array
        ? Buffer.from(options.body)
        : Buffer.from(String(options.body), 'utf8');
    if (!Object.keys(headers).some((k) => k.toLowerCase() === 'content-length')) {
      headers['Content-Length'] = String(bodyBuf.length);
    }
  }

  const tunnel = await openTunnelSocket(proxyUrl, target.hostname, port, Math.min(timeoutMs, 15000));
  const ioSocket = isHttps
    ? await new Promise((resolve, reject) => {
        const tlsSock = tls.connect({ socket: tunnel, servername: target.hostname });
        tlsSock.once('secureConnect', () => resolve(tlsSock));
        tlsSock.once('error', reject);
      })
    : tunnel;

  const rawResponse = await new Promise((resolve, reject) => {
    const chunks = [];
    const timer = setTimeout(() => {
      ioSocket.destroy();
      reject(new Error(`Proxied request timed out after ${timeoutMs}ms`));
    }, timeoutMs);

    ioSocket.on('data', (chunk) => chunks.push(chunk));
    ioSocket.once('end', () => {
      clearTimeout(timer);
      resolve(Buffer.concat(chunks));
    });
    ioSocket.once('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });

    const headerLines = [`${method} ${reqPath} HTTP/1.1`];
    for (const [k, v] of Object.entries(headers)) {
      headerLines.push(`${k}: ${v}`);
    }
    headerLines.push('', '');
    ioSocket.write(headerLines.join('\r\n'));
    if (bodyBuf) ioSocket.write(bodyBuf);
  });

  const sepIdx = rawResponse.indexOf('\r\n\r\n');
  if (sepIdx === -1) {
    throw new Error('Malformed HTTP response from proxied host.');
  }

  const headLines = rawResponse.subarray(0, sepIdx).toString('utf8').split('\r\n');
  const statusMatch = (headLines[0] || '').match(/^HTTP\/\d\.\d\s+(\d{3})/i);
  const status = statusMatch ? Number(statusMatch[1]) : 502;
  const respHeaders = {};
  for (let i = 1; i < headLines.length; i += 1) {
    const col = headLines[i].indexOf(':');
    if (col > 0) {
      respHeaders[headLines[i].slice(0, col).trim().toLowerCase()] = headLines[i].slice(col + 1).trim();
    }
  }

  let bodyBytes = rawResponse.subarray(sepIdx + 4);
  if ((respHeaders['transfer-encoding'] || '').toLowerCase().includes('chunked')) {
    bodyBytes = decodeChunkedBody(bodyBytes);
  } else if (respHeaders['content-length']) {
    const expected = Number(respHeaders['content-length']);
    if (!Number.isNaN(expected) && expected >= 0) {
      bodyBytes = bodyBytes.subarray(0, expected);
    }
  }

  const textStr = bodyBytes.toString('utf8');
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: respHeaders,
    async text() {
      return textStr;
    },
    async json() {
      return JSON.parse(textStr);
    },
  };
}

async function probeEndpoint(label, proxyUrl) {
  const out = { label, ip: '', country: '', tiktokApiReachable: false, tiktokWebReachable: false, error: '' };
  try {
    const ipRes = await proxiedFetch('https://ipwho.is/', { method: 'GET' }, proxyUrl, 9000);
    const ipData = await ipRes.json().catch(() => ({}));
    out.ip = ipData?.ip || '';
    out.country = ipData?.country ? `${ipData.country} (${ipData.country_code || ''})` : '';
  } catch (err) {
    out.error = err.message;
  }

  try {
    const apiRes = await proxiedFetch('https://open.tiktokapis.com/v2/oauth/token/', { method: 'GET' }, proxyUrl, 8000);
    out.tiktokApiReachable = apiRes.status > 0 && apiRes.status < 500;
  } catch (err) {
    if (!out.error) out.error = `TikTok API: ${err.message}`;
  }

  try {
    const webRes = await proxiedFetch('https://www.tiktok.com/favicon.ico', { method: 'GET' }, proxyUrl, 8000);
    out.tiktokWebReachable = webRes.status > 0 && webRes.status < 500;
  } catch (err) {
    if (!out.error) out.error = `TikTok Web: ${err.message}`;
  }

  return out;
}

export async function diagnoseTikTokNetwork(candidateProxyUrl = '') {
  const cfg = await getVpsBridgeConfig();
  const proxyToTest = candidateProxyUrl && !candidateProxyUrl.includes('••••') ? candidateProxyUrl.trim() : cfg.proxyUrl;
  const direct = await probeEndpoint('Direct Server Internet', '');
  const vps = proxyToTest ? await probeEndpoint(cfg.label || 'Configured VPS Proxy', proxyToTest) : null;
  return { direct, vps };
}

/**
 * Starts (or reuses) a lightweight local HTTP CONNECT forwarder on 127.0.0.1
 * so a separate Chrome/Edge window can use authenticated HTTP/SOCKS5 VPS proxies with zero password popup.
 */
async function ensureLocalLoopbackForwarder(upstreamProxyUrl) {
  if (globalForProxy.__ajmeraForwarder && globalForProxy.__ajmeraForwarderUrl === upstreamProxyUrl) {
    return globalForProxy.__ajmeraForwarderPort;
  }
  if (globalForProxy.__ajmeraForwarder) {
    try {
      globalForProxy.__ajmeraForwarder.close();
    } catch {
      // ignore close failure
    }
  }

  const server = http.createServer((req, res) => {
    res.writeHead(405, { 'Content-Type': 'text/plain' });
    res.end('CONNECT tunnel only');
  });

  server.on('connect', async (req, clientSocket, head) => {
    const [host, portStr] = String(req.url || '').split(':');
    const port = Number(portStr || 443);
    try {
      const upstream = await openTunnelSocket(upstreamProxyUrl, host, port, 15000);
      clientSocket.write('HTTP/1.1 200 Connection Established\r\nProxy-Agent: Ajmera-VPS-Bridge\r\n\r\n');
      if (head && head.length > 0) upstream.write(head);
      upstream.pipe(clientSocket);
      clientSocket.pipe(upstream);
      upstream.on('error', () => clientSocket.destroy());
      clientSocket.on('error', () => upstream.destroy());
    } catch {
      clientSocket.write('HTTP/1.1 502 Bad Gateway\r\n\r\n');
      clientSocket.destroy();
    }
  });

  const localPort = await new Promise((resolve, reject) => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve(addr.port);
    });
    server.on('error', reject);
  });

  if (typeof server.unref === 'function') server.unref();
  globalForProxy.__ajmeraForwarder = server;
  globalForProxy.__ajmeraForwarderUrl = upstreamProxyUrl;
  globalForProxy.__ajmeraForwarderPort = localPort;
  return localPort;
}

function findLocalBrowserExecutable() {
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    path.join(os.homedir(), 'AppData\\Local\\Google\\Chrome\\Application\\chrome.exe'),
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium-browser',
  ];
  return candidates.find((p) => fs.existsSync(p)) || null;
}

export async function launchIsolatedVpsBrowser({ targetUrl = `${PRODUCTION_SITE_URL}/social-autopilot?tab=accounts` } = {}) {
  const cfg = await getVpsBridgeConfig();
  if (!cfg.proxyUrl) {
    throw new Error('Pehle VPS Network Bridge card mein apna VPS Proxy URL (socks5:// ya http://) save karein.');
  }

  const parsed = new URL(cfg.proxyUrl);
  const needsAuthBridge = Boolean(parsed.username || parsed.password || parsed.protocol === 'https:');
  let chromeProxyArg = '';
  if (needsAuthBridge) {
    const localPort = await ensureLocalLoopbackForwarder(cfg.proxyUrl);
    chromeProxyArg = `http=127.0.0.1:${localPort};https=127.0.0.1:${localPort}`;
  } else if (parsed.protocol === 'socks5:' || parsed.protocol === 'socks:') {
    chromeProxyArg = `socks5://${parsed.hostname}:${parsed.port || 1080}`;
  } else {
    chromeProxyArg = `${parsed.hostname}:${parsed.port || 8080}`;
  }

  const browserExe = findLocalBrowserExecutable();
  if (!browserExe) {
    return {
      launched: false,
      proxyArg: chromeProxyArg,
      message: `Chrome/Edge server host par nahi mila. Apne PC par run karein: chrome.exe --proxy-server="${chromeProxyArg}" "${targetUrl}"`,
    };
  }

  const profileDir = path.join(os.tmpdir(), 'ajmera-tiktok-vps-browser');
  if (!fs.existsSync(profileDir)) fs.mkdirSync(profileDir, { recursive: true });

  const child = spawn(
    browserExe,
    [
      `--proxy-server=${chromeProxyArg}`,
      '--proxy-bypass-list=localhost;127.0.0.1',
      `--user-data-dir=${profileDir}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--new-window',
      targetUrl,
    ],
    { detached: true, stdio: 'ignore' }
  );
  child.unref();

  return {
    launched: true,
    browser: path.basename(browserExe),
    proxyArg: chromeProxyArg,
    message: `Isolated ${path.basename(browserExe)} window VPS proxy (${cfg.label}) ke saath open ho gaya! Us window mein "Authorize TikTok" dabayein.`,
  };
}
