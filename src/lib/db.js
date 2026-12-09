import mysql from 'mysql2/promise';

const globalForDb = globalThis;

function getPool() {
  if (!globalForDb.__ajmeraMysqlPool) {
    globalForDb.__ajmeraMysqlPool = mysql.createPool({
      host: process.env.DB_HOST || '127.0.0.1',
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD ?? '',
      database: process.env.DB_NAME || 'ajmera_fashion_db',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      charset: 'utf8mb4',
    });
  }
  return globalForDb.__ajmeraMysqlPool;
}

export async function query(sql, params = []) {
  const pool = getPool();
  const [rows] = await pool.execute(sql, params);
  return rows;
}

export async function testConnection() {
  try {
    await query('SELECT 1 AS ok');
    return { connected: true, database: process.env.DB_NAME || 'ajmera_fashion_db' };
  } catch (err) {
    return { connected: false, error: err.message };
  }
}
