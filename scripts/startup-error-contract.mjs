import assert from 'node:assert/strict';
import { startupErrorCode, startupErrorSummary } from '../dist/utils/startup-error.js';

for (const code of ['ER_ACCESS_DENIED_ERROR', 'ECONNREFUSED', 'ENOENT', 'ER_PARSE_ERROR', '28000']) {
  assert.equal(startupErrorCode({ code, message: 'secret', sql: 'secret', password: 'secret' }), code);
}
for (const error of [null, undefined, 'secret', new Error('secret'), { code: 'password=secret' }, { code: 'E'.repeat(100) }]) {
  assert.equal(startupErrorCode(error), 'UNKNOWN');
}
console.log('PASS: startup diagnostics exclude driver messages, SQL, and credentials');

assert.equal(startupErrorSummary({code: 'ER_ACCESS_DENIED_ERROR', message: "Access denied for user 'acc_test'@'127.0.0.1' (using password: YES)"}), 'ER_ACCESS_DENIED_ERROR; user=acc_test; source=127.0.0.1; passwordSupplied=true');
assert.equal(startupErrorSummary({code: 'ER_ACCESS_DENIED_ERROR', message: "Access denied for user 'acc_test'@'::1' (using password: NO)"}), 'ER_ACCESS_DENIED_ERROR; user=acc_test; source=::1; passwordSupplied=false');
for (const message of ['secret', "Access denied for user 'acc_test'@'localhost' (using password: YES) secret"]) {
  assert.equal(startupErrorSummary({code: 'ER_ACCESS_DENIED_ERROR', message}), 'ER_ACCESS_DENIED_ERROR');
}
assert.equal(startupErrorSummary({code: 'ER_PARSE_ERROR', message: 'secret SQL'}), 'ER_PARSE_ERROR');
console.log('PASS: authentication diagnostics expose only validated identity and password presence');
