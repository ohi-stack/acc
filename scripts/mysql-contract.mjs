import assert from 'node:assert/strict';
import { compileMysqlQuery } from '../dist/db/mysql-sql.js';

const injected = "x'); DROP TABLE tasks; --";
const compiled = compileMysqlQuery("SELECT * FROM tasks WHERE type ILIKE $2 OR submitted_by = $1 OR id = $2", ['operator', injected]);
assert.equal(compiled.sql, 'SELECT * FROM tasks WHERE type COLLATE utf8mb4_unicode_ci LIKE ? OR submitted_by = ? OR id = ?');
assert.deepEqual(compiled.values, [injected, 'operator', injected]);
assert.ok(!compiled.sql.includes(injected));
assert.equal(compileMysqlQuery("SELECT '$1 ILIKE ::jsonb', $1::jsonb", ['{}']).sql, "SELECT '$1 ILIKE ::jsonb', ?");
assert.throws(() => compileMysqlQuery('SELECT $2', ['only-one']), /missing_parameter/);
assert.throws(() => compileMysqlQuery('DELETE FROM tasks RETURNING *'), /unsupported_returning/);
assert.deepEqual(compileMysqlQuery('UPDATE tasks SET status = $1 WHERE id = $2 RETURNING *', ['QUEUED', 'task-1']).returning, { table: 'tasks', id: 'task-1' });
console.log('PASS: MySQL bound-parameter and supported-query contract');
