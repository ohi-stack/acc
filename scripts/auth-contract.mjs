import assert from 'node:assert/strict';
import { once } from 'node:events';
import { spawnSync } from 'node:child_process';

Object.assign(process.env, {
  NODE_ENV: 'production',
  DATABASE_DIALECT: 'postgres',
  ACC_VERSION: '1.4.0',
  POSTGRES_URL: 'postgresql://acc:placeholder@db.example.invalid:5432/acc',
  DATABASE_SSL: 'true',
  ALLOW_CORS_ORIGIN: 'https://acc.onegodian.com',
  ACC_FIREBASE_MEMBERS_JSON: JSON.stringify({ 'test-admin': 'super_admin', 'test-member': 'acc_operator', 'test-observer': 'observer' }),
  ACC_LEGACY_SERVICE_ENABLED: 'true',
  API_KEY: 'acc-auth-contract-key-000000000001',
  ACC_OPERATOR_ID: 'service-contract-test',
  ACC_OPERATOR_ROLE: 'observer',
  ACC_SEED_BASELINE: 'false'
});
delete process.env.FIREBASE_AUTH_EMULATOR_HOST;

const { createApp } = await import('../dist/app.js');
let checks = 0;
const verifier = async (token, checkRevoked) => {
  assert.equal(checkRevoked, true, 'revocation must be checked on every Firebase request');
  checks++;
  const results = {
    admin: { uid: 'test-admin', email_verified: true, firebase: { sign_in_provider: 'google.com' } },
    member: { uid: 'test-member', email_verified: true, role: 'super_admin', firebase: { sign_in_provider: 'google.com' } },
    observer: { uid: 'test-observer', email_verified: true, firebase: { sign_in_provider: 'google.com' } },
    stranger: { uid: 'unapproved-account', email_verified: true, role: 'super_admin', firebase: { sign_in_provider: 'google.com' } },
    unverified: { uid: 'test-admin', email_verified: false, firebase: { sign_in_provider: 'google.com' } },
    tenant: { uid: 'test-admin', email_verified: true, firebase: { tenant: 'other-tenant', sign_in_provider: 'google.com' } },
    anonymous: { uid: 'test-admin', email_verified: true, firebase: { sign_in_provider: 'anonymous' } }
  };
  if (!Object.hasOwn(results, token)) throw new Error('mock verifier rejected token');
  return results[token];
};

const server = createApp({ verifyIdToken: verifier }).listen(0, '127.0.0.1');
await once(server, 'listening');
const base = 'http://127.0.0.1:' + server.address().port;
async function request(path, expectedStatus, headers = {}, method = 'GET', body) {
  const response = await fetch(base + '/api/v1' + path, {
    method, headers: { 'Content-Type': 'application/json', ...headers },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {})
  });
  const data = await response.json();
  assert.equal(response.status, expectedStatus, method + ' ' + path + ': ' + JSON.stringify(data));
  assert.equal(response.headers.get('cache-control'), 'no-store');
  return data.data ?? data;
}
const auth = token => ({ Authorization: 'Bearer ' + token, 'x-acc-role': 'super_admin', 'x-acc-actor': 'spoofed-actor' });
const machine = { 'x-acc-key': process.env.API_KEY, 'x-acc-role': 'super_admin', 'x-acc-actor': 'caller' };

try {
  await request('/session', 401, { 'x-acc-role': 'super_admin' });
  for (const token of ['expired', 'revoked', 'wrong-issuer', 'wrong-audience', 'disabled-user', 'forged']) {
    await request('/session', 401, auth(token));
  }
  for (const token of ['stranger', 'unverified', 'tenant', 'anonymous']) {
    await request('/session', 403, auth(token));
  }
  await request('/session', 401, { ...auth('admin'), 'x-acc-key': process.env.API_KEY });
  assert.deepEqual(await request('/session', 200, auth('admin')), {
    actorId: 'test-admin', role: 'super_admin', kind: 'human', canAccessConsole: true
  });
  assert.deepEqual(await request('/session', 200, auth('member')), {
    actorId: 'test-member', role: 'acc_operator', kind: 'human', canAccessConsole: false
  });
  assert.deepEqual(await request('/session', 200, machine), {
    actorId: 'service-contract-test', role: 'observer', kind: 'service', canAccessConsole: false
  });
  assert.equal((await request('/session', 200, auth(process.env.API_KEY))).kind, 'service');
  for (const headers of [auth('member'), auth('observer'), machine]) {
    for (const path of ['/agents', '/tasks', '/executions', '/approvals', '/workflows', '/providers', '/connections', '/deployments', '/verification', '/audit']) {
      await request(path, 403, headers);
    }
    for (const path of ['/agents', '/agents/example/status', '/agents/example/concurrency', '/tasks', '/tasks/example/retry', '/tasks/example/cancel', '/executions/run', '/approvals/example/decide', '/workflows', '/workflows/example/run', '/providers/invoke', '/connections/example/test', '/command/plan', '/command/execute', '/command/dispatch', '/council/run']) {
      await request(path, 403, headers, 'POST', {});
    }
  }
  // A real route returning a source catalog proves admin dispatch, without
  // sourcing production records, opening the database or invoking a model.
  await request('/sam-catalog', 200, auth('admin'));
  assert.ok(checks > 30);
} finally {
  server.close();
  await once(server, 'close');
}

// Exercise the actual production verifier with a malformed credential; no
// live Firebase account, project secret, or remote verification is needed.
const actualServer = createApp().listen(0, '127.0.0.1');
await once(actualServer, 'listening');
try {
  const response = await fetch('http://127.0.0.1:' + actualServer.address().port + '/api/v1/session', {
    headers: auth('clearly-not-a-jwt')
  });
  assert.equal(response.status, 401);
} finally {
  actualServer.close();
  await once(actualServer, 'close');
}

// Verify production fail-closed configuration and local-mode header rejection.
function runEnv(overrides, expectOk) {
  const result = spawnSync(process.execPath, ['-e', "require('./dist/config/env.js')"], {
    env: { ...process.env, ...overrides }, encoding: 'utf8'
  });
  assert.equal(result.status === 0, expectOk, 'environment validation mismatch');
}
runEnv({ ACC_FIREBASE_MEMBERS_JSON: '{}' }, false);
runEnv({ ACC_FIREBASE_MEMBERS_JSON: '{malformed}' }, false);
runEnv({ FIREBASE_AUTH_EMULATOR_HOST: 'localhost:9099' }, false);
runEnv({ ACC_OPERATOR_ROLE: 'super_admin' }, false);
runEnv({ ACC_LEGACY_SERVICE_ENABLED: 'false', API_KEY: '' }, true);
const localResult = spawnSync(process.execPath, ['-e', `
  const { apiAuth } = require('./dist/middleware/api-auth.js');
  const req = { headers: { 'x-acc-role': 'super_admin', 'x-acc-actor': 'spoof' } };
  const res = { setHeader() {}, status(code) { if (code !== 401) process.exit(2); return this; }, json() {} };
  apiAuth(req, res, () => process.exit(3));
`], { env: { ...process.env, NODE_ENV: 'development', ACC_LEGACY_SERVICE_ENABLED: 'false' }, encoding: 'utf8' });
assert.equal(localResult.status, 0, 'development mode must not authorize caller-supplied headers');
console.log(JSON.stringify({
  status: 'PASS', realHttpRouter: true, productionVerifierRejectsMalformedCredential: true, verifier: 'injected fixture (not live Firebase)',
  revocationCheckRequested: true, leastPrivilege: true, headerSpoofingRejected: true,
  adminOnlyWorkspace: true, serviceCannotApproveOrMutate: true, invalidConfigurationRejected: true,
  productionClaim: false
}, null, 2));
