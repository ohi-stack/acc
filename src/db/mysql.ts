import mysql from 'mysql2/promise';
import type { RowDataPacket, ResultSetHeader } from 'mysql2';
import type { DatabaseClient } from './postgres';
import { compileMysqlQuery } from './mysql-sql';

const jsonColumns = new Set(['capabilities', 'supported_task_types', 'payload', 'result', 'details', 'steps', 'config', 'inputs', 'outputs', 'input_payload', 'output_payload', 'context', 'read_permissions', 'write_permissions', 'cost_metadata', 'verification_evidence', 'evidence']);
const booleanColumns = new Set(['requires_approval', 'requires_human_approval', 'tool_support', 'structured_output']);

function normalizeRows<T>(rows: RowDataPacket[] | ResultSetHeader): T[] {
  if (!Array.isArray(rows)) return [];
  return rows.map(row => {
    for (const [key, value] of Object.entries(row)) {
      // MariaDB represents JSON as validated text; MySQL returns parsed JSON.
      if (jsonColumns.has(key) && typeof value === 'string') row[key] = JSON.parse(value);
      if (booleanColumns.has(key) && value !== null) row[key] = Boolean(value);
    }
    return row as T;
  });
}

export async function createMysqlDatabase(config: {
  host: string; port: number; user: string; password: string; database: string;
  connectionLimit: number; connectTimeout: number; ssl: boolean;
}): Promise<DatabaseClient> {
  const { ssl, ...options } = config;
  const pool = mysql.createPool({ ...options, timezone: 'Z', charset: 'utf8mb4_bin',
    multipleStatements: false, supportBigNumbers: true, bigNumberStrings: true,
    ...(ssl ? { ssl: { rejectUnauthorized: true } } : {}) });
  pool.on('connection', connection => { connection.query("SET time_zone = '+00:00'"); });
  try { await pool.execute('SELECT 1'); }
  catch (error) { await pool.end(); throw error; }

  return {
    isRemote: () => true,
    dialect: () => 'mysql',
    close: () => pool.end(),
    query: async <T = any>(source: string, parameters: any[] = []): Promise<{ rows: T[] }> => {
      const compiled = compileMysqlQuery(source, parameters);
      if (!compiled.returning) {
        const [rows] = await pool.execute<RowDataPacket[] | ResultSetHeader>(compiled.sql, compiled.values);
        return { rows: normalizeRows<T>(rows) };
      }
      // Keep mutation and returned row on the same transaction/connection.
      const connection = await pool.getConnection();
      try {
        await connection.beginTransaction();
        const [result] = await connection.execute<ResultSetHeader>(compiled.sql, compiled.values);
        const [rows] = result.affectedRows === 0 ? [[] as RowDataPacket[]] : await connection.execute<RowDataPacket[]>(
          `SELECT * FROM \`${compiled.returning.table}\` WHERE id = ?`, [compiled.returning.id]);
        await connection.commit();
        return { rows: normalizeRows<T>(rows) };
      } catch (error) {
        await connection.rollback();
        throw error;
      } finally { connection.release(); }
    }
  };
}
