// Non-mutating deployment check; never submit a task, model call or approval.
import assert from 'node:assert/strict';
const base = process.env.BASE_URL || 'http://127.0.0.1:3000';
const parsed = new URL(base);
assert.ok(parsed.protocol === 'https:' || ['127.0.0.1', 'localhost'].includes(parsed.hostname), 'Use HTTPS for remote smoke checks');
assert.equal(parsed.username + parsed.password, '', 'Do not place tokens in a URL');
async function check(path, expected, headers = {}) {
  const response = await fetch(new URL(path, parsed), { headers, redirect: 'error' });
  assert.equal(response.status, expected, path + ' returned unexpected status');
  return response.json();
}
await check('/health', 200);
await check('/ready', 200);
await check('/api/v1/session', 401);
const token = process.env.ACC_STAGING_FIREBASE_ID_TOKEN;
if (token) {
  const session = (await check('/api/v1/session', 200, { Authorization: 'Bearer ' + token })).data;
  assert.equal(session.kind, 'human', 'Expected verified Firebase account');
  console.log('Verified human session; administrator access: ' + session.canAccessConsole);
}
console.log('Read-only smoke checks passed. No production verification claim.');
