import fs from 'node:fs';

const failures = [];
const requireValue = (name) => {
  const value = String(process.env[name] || '').trim();
  if (!value) failures.push(`${name} is required`);
  return value;
};

const nodeMajor = Number(process.versions.node.split('.')[0]);
if (nodeMajor < 20 || nodeMajor >= 23) failures.push(`Node ${process.version} is outside supported range >=20 <23`);

if (process.env.NODE_ENV !== 'production') failures.push('NODE_ENV must be production');
const version = requireValue('ACC_VERSION');
if (version && version !== '1.4.0') failures.push(`ACC_VERSION must be 1.4.0; received ${version}`);

const dialect = process.env.DATABASE_DIALECT || 'postgres';
if (!['postgres', 'mysql'].includes(dialect)) failures.push('DATABASE_DIALECT must be postgres or mysql');
if (dialect === 'mysql') {
  for (const key of ['DB_HOST', 'DB_NAME', 'DB_USER', 'DB_PASSWORD']) requireValue(key);
  const port = Number(process.env.DB_PORT || 3306);
  if (!Number.isInteger(port) || port < 1 || port > 65535) failures.push('DB_PORT must be a valid TCP port');
} else {
  const postgres = requireValue('POSTGRES_URL');
  if (postgres) {
    if (!/^postgres(?:ql)?:\/\//i.test(postgres)) failures.push('POSTGRES_URL must be PostgreSQL');
    if (/(?:localhost|127\.0\.0\.1)/i.test(postgres)) failures.push('POSTGRES_URL must not point to a local database in production');
  }
}

// Use the same compiled config validator as the production runtime. Never
// echo the membership map, credential or underlying validation exception.
if (fs.existsSync('dist/config/env.js')) {
  try { await import('../dist/config/env.js'); }
  catch { failures.push('Authentication/runtime configuration is invalid; check server-managed UID membership, legacy service settings, and production restrictions.'); }
} else {
  failures.push('Required runtime configuration artifact is missing.');
}

const cors = requireValue('ALLOW_CORS_ORIGIN');
if (cors === '*') failures.push('ALLOW_CORS_ORIGIN cannot be wildcard in production');
if (String(process.env.ACC_SEED_BASELINE || 'false').toLowerCase() === 'true') failures.push('ACC_SEED_BASELINE must be false in production');

for (const artifact of ['dist/index.js', dialect === 'mysql' ? 'dist/db/schema.mysql.sql' : 'dist/db/schema.sql', 'public/bundle.js', 'public/index.html']) {
  if (!fs.existsSync(artifact)) failures.push(`required build artifact missing: ${artifact}`);
}

if (failures.length) {
  console.error('OHI-ACC production preflight FAILED');
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log(JSON.stringify({
  status: 'PASS',
  service: 'OHI-ACC',
  version,
  node: process.version,
  productionDatabase: dialect === 'mysql' ? 'configured-mysql-mariadb' : 'configured-remote-postgresql',
  apiAuthenticationRequired: true,
  authorityIdentityServerBound: true,
  firebaseMembershipConfigured: true,
  liveCredentialValidation: false,
  corsRestricted: true,
  baselineDemoSeedEnabled: false,
  schemaPackaged: true,
  artifactsVerified: true,
  productionClaim: false,
  note: 'Environment/build preflight passed. Deployment still requires live authentication, /ready, state/restart, and exact deployed-SHA evidence.'
}, null, 2));
