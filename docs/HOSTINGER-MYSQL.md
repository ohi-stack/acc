# ACC on Hostinger MySQL/MariaDB

The canonical app remains `https://acc.onegodian.com`, built from `ohi-stack/acc` on Node.js 22. A VPS and Supabase are not required for its database when Hostinger's managed MariaDB is selected. Background workers and model providers remain separate integration concerns.

## Configuration

| Variable | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `DATABASE_DIALECT` | `mysql` |
| `DB_HOST` | `127.0.0.1`, as supplied by Hostinger for an app on the same hosting plan |
| `DB_PORT` | `3306` |
| `DB_NAME` | Exact prefixed database name from Hostinger |
| `DB_USER` | Exact prefixed database user from Hostinger |
| `DB_PASSWORD` | Secret from Hostinger; server environment only |
| `DATABASE_SSL` | `false` for the same-host loopback connection; `true` uses certificate verification for a remote TLS endpoint |
| `ACC_VERSION` | `1.4.0` |
| `ALLOW_CORS_ORIGIN` | `https://acc.onegodian.com` |
| `API_KEY` | Random server-side operator key with at least 24 characters |
| `ACC_OPERATOR_ID` | Authorized operator's configured identity |
| `ACC_OPERATOR_ROLE` | An approved role, e.g. `acc_operator` |
| `ACC_SEED_BASELINE` | `false` |

The MySQL dialect uses the `DB_*` variables; it does not consume `POSTGRES_URL`. Keep existing unrelated environment values when updating hosting settings. Use a dedicated ACC database, with its own database user. Do not reuse a WordPress application's tables or credentials.

## Storage and compatibility

Production startup applies `schema.mysql.sql` without inserting demo records. All 17 operational tables use InnoDB, explicit foreign keys, UTC timestamps and UTF-8. JSON rows are normalized to the same JavaScript shapes as the PostgreSQL backend, including MariaDB's JSON-as-text representation. The bounded compatibility layer preserves parameter binding, handles repeated numbered parameters and the repository's `id` upserts, and uses a transaction for mutation plus `RETURNING *` row retrieval. It is not a general PostgreSQL-to-MySQL translator. Unmounted legacy Drizzle/PostgreSQL utilities remain outside this deployment path.

Connection failures stop startup. MySQL never falls back to PGlite. `/ready` reports the selected dialect and checks the actual database. This does not prove external agent execution, Firebase sign-in, or provider integrations work; those require separate live acceptance. The existing Google/Firebase client token path is not equivalent to the server's operator-key authentication.

## Verification

Startup failures include a bounded driver error code in the main log message, for example `ER_ACCESS_DENIED_ERROR` or `ECONNREFUSED`. This works with hosting viewers that discard structured log fields. Driver messages, SQL, and credentials are excluded from these startup error logs.

For MySQL login rejection, the fixed driver error format also supplies the validated username, source host, and whether a password was sent. These fields distinguish an unexpected runtime account or host from a rejected password; they never include the password itself.

Run `npm test` under Node.js 22. For the real MariaDB runtime test, supply credentials for a new isolated database whose name starts with `acc_test_`, then run `npm run test:mysql`. The test writes fixtures and verifies production authentication, JSON, task/event persistence, audit identity, case-insensitive search, repeated migrations and state after an app restart. Never target a production database.

The build also supports `NODE_ENV=production npm ci --omit=dev`: compilation type definitions are installed with production dependencies because Hostinger runs the build during `postinstall`. The committed npm lockfile keeps this deployment reproducible.

Run `npm run preflight:production` with the intended deployment configuration. Preflight validates configuration and packaged artifacts; it does not connect to the database. After deployment, verify `/health`, `/ready`, unauthorized API rejection and authenticated database reads against the exact deployed revision.

## Rollback

There is no data conversion from Supabase in this initial deployment: that database was newly created and has no operational rows. Keep it unchanged until the Hostinger deployment is accepted. A code rollback must use a revision supporting the selected database. The pre-MySQL revision cannot run against MySQL. Switching back to PostgreSQL requires restoring its configuration and the corresponding operational state; no automatic cross-engine synchronization is claimed.

References: [Hostinger Node/MySQL configuration](https://www.hostinger.com/support/connecting-a-hostinger-mysql-database-to-a-node-js-application/) and [Hostinger database engines](https://www.hostinger.com/support/1583226-which-database-management-system-is-used-at-hostinger/).
