import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import crypto from 'node:crypto';
import mysql from 'mysql2/promise';

// Never point this test at an application database: it deliberately adds rows.
assert.match(process.env.DB_NAME || '', /^acc_test_[a-z0-9_]+$/, 'Use an isolated acc_test_* database');
const port = Number(process.env.ACC_MYSQL_TEST_PORT || 3299);
const key = crypto.randomBytes(32).toString('hex');
const runtimeEnv = { ...process.env, NODE_ENV: 'production', DATABASE_DIALECT: 'mysql', DATABASE_SSL: 'false',
  PORT: String(port), ACC_VERSION: '1.4.0', ACC_MYSQL_FIXTURE_TOKEN: key,
  ACC_FIREBASE_MEMBERS_JSON: JSON.stringify({ 'mysql-test-operator': 'super_admin' }), ACC_LEGACY_SERVICE_ENABLED: 'false', ALLOW_CORS_ORIGIN: `http://127.0.0.1:${port}`, ACC_SEED_BASELINE: 'false' };
let child;
let logs = '';
function start() {
  child = spawn(process.execPath, ['scripts/mysql-auth-fixture.mjs'], { env: runtimeEnv, stdio: ['ignore', 'pipe', 'pipe'] });
  child.stdout.on('data', chunk => { logs += chunk; });
  child.stderr.on('data', chunk => { logs += chunk; });
}
async function stop() {
  if (!child || child.exitCode !== null) return;
  const exit = once(child, 'exit');
  child.kill('SIGTERM');
  await exit;
}
async function ready() {
  for (let attempt = 0; attempt < 80; attempt++) {
    if (child.exitCode !== null) throw new Error('Runtime exited before readiness');
    try {
      const res = await fetch(`http://127.0.0.1:${port}/ready`);
      if (res.ok) { const data = await res.json(); assert.equal(data.databaseDialect, 'mysql'); return; }
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  throw new Error('MySQL runtime readiness timeout');
}
async function request(path, method = 'GET', body, expected = 200) {
  const res = await fetch(`http://127.0.0.1:${port}/api/v1${path}`, { method,
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'x-acc-actor': 'spoofed-actor', 'x-acc-role': 'super_admin' },
    ...(body ? { body: JSON.stringify(body) } : {}) });
  const data = await res.json();
  assert.equal(res.status, expected, `${path}: ${JSON.stringify(data)}`);
  return data.data ?? data;
}
let sql;
let adapter;
try {
  start(); await ready();
  assert.equal((await fetch(`http://127.0.0.1:${port}/api/v1/agents`)).status, 401);
  assert.deepEqual(await request('/agents'), [], 'production must not seed fake agents');
  const agent = await request('/agents', 'POST', { name: 'Database integration agent', type: 'test', capabilities: ['json', 'unicode-🌍'] }, 201);
  assert.deepEqual(agent.capabilities, ['json', 'unicode-🌍']);
  assert.equal((await request(`/agents/${agent.id}/status`, 'POST', { status: 'AUTHORIZED' })).status, 'AUTHORIZED');
  assert.equal((await request(`/agents/${agent.id}/status`, 'POST', { status: 'AUTHORIZED' })).status, 'AUTHORIZED', 'unchanged mutation must still return its matched row');
  const task = await request('/tasks', 'POST', { type: 'MySqlRoundTrip', assignedAgentId: agent.id, payload: { text: "x'); DROP TABLE tasks; --", nested: { unicode: '🌍', ok: true } } }, 201);
  assert.equal(task.submitted_by, 'mysql-test-operator');
  const persisted = await request(`/tasks/${task.id}`);
  assert.equal(persisted.status, 'QUEUED');
  assert.deepEqual(persisted.payload, task.payload);
  assert.equal(persisted.events.length, 3);
  const search = await request('/tasks?status=QUEUED&search=mysqlroundtrip');
  assert.ok(search.some(row => row.id === task.id), 'case-insensitive search with repeated parameters');
  const workflow = await request('/workflows', 'POST', { name: 'JSON workflow', steps: [{ task: 'test' }] }, 201);
  assert.deepEqual(workflow.steps, [{ task: 'test' }]);
  sql = await mysql.createConnection({ host: process.env.DB_HOST || '127.0.0.1', port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME });
  const [counts] = await sql.execute('SELECT COUNT(*) AS total FROM information_schema.tables WHERE table_schema = ?', [process.env.DB_NAME]);
  assert.equal(Number(counts[0].total), 17);
  const [audit] = await sql.execute('SELECT actor_id FROM audit_records ORDER BY timestamp_utc');
  assert.ok(audit.length > 0);
  assert.ok(audit.every(row => row.actor_id === 'mysql-test-operator'));
  const { createMysqlDatabase } = await import('../dist/db/mysql.js');
  adapter = await createMysqlDatabase({ host: process.env.DB_HOST || '127.0.0.1', port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME,
    connectionLimit: 2, connectTimeout: 3000, ssl: false });
  await adapter.query('INSERT INTO workflows (id, name) VALUES ($1, $2) ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name', ['upsert-test', 'initial']);
  await adapter.query('INSERT INTO workflows (id, name) VALUES ($1, $2) ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name', ['upsert-test', 'updated']);
  await adapter.query('INSERT INTO workflows (id, name) VALUES ($1, $2) ON CONFLICT (id) DO NOTHING', ['upsert-test', 'ignored']);
  assert.equal((await adapter.query('SELECT * FROM workflows WHERE id = $1', ['upsert-test'])).rows[0].name, 'updated');
  assert.deepEqual((await adapter.query('UPDATE workflows SET name = $1 WHERE id = $2 RETURNING *', ['missing', 'no-such-workflow'])).rows, []);
  await assert.rejects(adapter.query('INSERT INTO workflow_runs (id, workflow_id) VALUES ($1, $2) RETURNING *', ['rollback-test', 'missing-parent']));
  assert.equal((await adapter.query('SELECT * FROM workflow_runs WHERE id = $1', ['rollback-test'])).rows.length, 0);
  await adapter.close(); adapter = undefined;
  await stop(); start(); await ready();
  assert.equal((await request(`/tasks/${task.id}`)).status, 'QUEUED', 'state must survive runtime restart and repeated migration');
  const cancelled = await request(`/tasks/${task.id}/cancel`, 'POST', { reason: 'Integration test completed' });
  assert.equal(cancelled.status, 'CANCELLED');
  console.log(JSON.stringify({ status: 'PASS', dialect: 'mysql', tables: 17, jsonRoundTrip: true,
    parameterBinding: true, caseInsensitiveSearch: true, authRouterWithInjectedVerifier: true, liveFirebaseVerification: false, auditIdentity: true,
    repeatedMigrations: true, upserts: true, failedMutationRollback: true, restartPersistence: true, productionClaim: false }, null, 2));
} catch (error) {
  console.error(logs);
  throw error;
} finally { await stop(); await sql?.end(); await adapter?.close(); }
