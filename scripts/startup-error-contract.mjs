import assert from 'node:assert/strict';
import { startupErrorCode } from '../dist/utils/startup-error.js';

for (const code of ['ER_ACCESS_DENIED_ERROR', 'ECONNREFUSED', 'ENOENT', 'ER_PARSE_ERROR', '28000']) {
  assert.equal(startupErrorCode({ code, message: 'secret', sql: 'secret', password: 'secret' }), code);
}
for (const error of [null, undefined, 'secret', new Error('secret'), { code: 'password=secret' }, { code: 'E'.repeat(100) }]) {
  assert.equal(startupErrorCode(error), 'UNKNOWN');
}
console.log('PASS: startup diagnostics exclude driver messages, SQL, and credentials');
