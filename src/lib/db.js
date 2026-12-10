import mysql from 'mysql2/promise';

const globalForDb = globalThis;
const CIRCUIT_ERRORS = ['ETIMEDOUT', 'ECONNREFUSED', 'ENOTFOUND', 'EHOSTUNREACH', 'PROTOCOL_CONNECTION_LOST', 'ER_ACCESS_DENIED_ERROR'];

function isConnectionError(err) {
  const msg = String(err?.code || err?.message || '');
  return CIRCUIT_ERRORS.some((code) => msg.includes(code));
}

function getPool() {
  if (!globalForDb.__ajmeraMysqlPool) {
    globalForDb.__ajmeraMysqlPool = mysql.createPool({
      host: process.env.DB_HOST || '127.0.0.1',
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD ?? '',
      database: process.env.DB_NAME || 'ajmera_fashion_db',
      waitForConnections: true,
      connectionLimit: 25,
      queueLimit: 0,
      connectTimeout: 2500,
      enableKeepAlive: true,
      keepAliveInitialDelay: 10000,
      charset: 'utf8mb4',
      ...(process.env.DB_SSL === 'true' ? { ssl: { rejectUnauthorized: false } } : {}),
    });
  }
  return globalForDb.__ajmeraMysqlPool;
}

export async function query(sql, params = []) {
  const now = Date.now();
  if (globalForDb.__ajmeraDbDownUntil && now < globalForDb.__ajmeraDbDownUntil) {
    throw new Error(globalForDb.__ajmeraDbLastError || 'connect ETIMEDOUT (fast-fail cooldown)');
  }

  try {
    const pool = getPool();
    const [rows] = await pool.execute(sql, params);
    globalForDb.__ajmeraDbDownUntil = 0;
    globalForDb.__ajmeraDbLastError = '';
    return rows;
  } catch (err) {
    if (isConnectionError(err)) {
      globalForDb.__ajmeraDbDownUntil = Date.now() + 15000;
      globalForDb.__ajmeraDbLastError = err.message;
    }
    throw err;
  }
}

export async function safeQuery(sql, params = [], fallback = []) {
  try {
    return await query(sql, params);
  } catch (err) {
    console.error('safeQuery fallback:', err.message);
    return fallback;
  }
}

export function invalidateDbCache(prefix = '') {
  const cache = globalForDb.__ajmeraReadCache;
  if (!cache) return;
  if (!prefix) {
    cache.clear();
    return;
  }
  for (const key of cache.keys()) {
    if (key.startsWith(prefix)) cache.delete(key);
  }
}

export async function cachedQuery(key, sql, params = [], ttlMs = 15000) {
  if (!globalForDb.__ajmeraReadCache) globalForDb.__ajmeraReadCache = new Map();
  if (!globalForDb.__ajmeraInFlight) globalForDb.__ajmeraInFlight = new Map();

  const cache = globalForDb.__ajmeraReadCache;
  const hit = cache.get(key);
  if (hit && hit.expiresAt > Date.now()) {
    return hit.data;
  }

  const pending = globalForDb.__ajmeraInFlight.get(key);
  if (pending) return pending;

  const job = query(sql, params)
    .then((rows) => {
      cache.set(key, { data: rows, expiresAt: Date.now() + ttlMs });
      return rows;
    })
    .finally(() => {
      globalForDb.__ajmeraInFlight.delete(key);
    });

  globalForDb.__ajmeraInFlight.set(key, job);
  return job;
}

export async function safeCachedQuery(key, sql, params = [], ttlMs = 15000, fallback = []) {
  try {
    return await cachedQuery(key, sql, params, ttlMs);
  } catch (err) {
    console.error(`safeCachedQuery(${key}) fallback:`, err.message);
    return fallback;
  }
}

export async function testConnection() {
  try {
    await query('SELECT 1 AS ok');
    return { connected: true, database: process.env.DB_NAME || 'ajmera_fashion_db' };
  } catch (err) {
    return { connected: false, error: err.message };
  }
}
