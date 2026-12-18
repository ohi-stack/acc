// Isolated database-integration fixture. Not part of the production entrypoint.
// Requires an explicit acc_test_* database, random local fixture token, and
// a loopback listener. Firebase cryptographic verification is tested separately
// in an authorized staging environment, not bypassed on any live service.
import assert from 'node:assert/strict';
assert.match(process.env.DB_NAME || '', /^acc_test_[a-z0-9_]+$/);
assert.ok((process.env.ACC_MYSQL_FIXTURE_TOKEN || '').length >= 32);
const { createApp } = await import('../dist/app.js');
const { runProductionMigrations } = await import('../dist/db/migrate-production.js');
await runProductionMigrations();
const app = createApp({
  verifyIdToken: async (token, checkRevoked) => {
    assert.equal(checkRevoked, true);
    if (token !== process.env.ACC_MYSQL_FIXTURE_TOKEN) throw new Error('Rejected fixture token');
    return { uid: 'mysql-test-operator', email_verified: true, firebase: { sign_in_provider: 'google.com' } };
  }
});
const server = app.listen(Number(process.env.PORT), '127.0.0.1');
process.on('SIGTERM', () => server.close(() => process.exit(0)));
