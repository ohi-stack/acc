import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const AuthorityRoleSchema = z.enum(['super_admin', 'domain_lead', 'acc_operator', 'observer']);
const MembershipSchema = z.record(z.string().min(1).max(128), AuthorityRoleSchema);
const MembershipConfigSchema = z.string().default('{}').transform((raw, ctx) => {
  try {
    const parsed = MembershipSchema.safeParse(JSON.parse(raw || '{}'));
    if (parsed.success) return new Map(Object.entries(parsed.data));
  } catch { /* never include raw membership configuration in errors */ }
  ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'ACC_FIREBASE_MEMBERS_JSON must map Firebase UIDs to approved roles.' });
  return z.NEVER;
});

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  APP_NAME: z.string().default('acc'),
  ACC_VERSION: z.string().default('1.4.0'),
  LOG_LEVEL: z.string().default('info'),
  REDIS_URL: z.string().default('redis://localhost:6379'),
  POSTGRES_URL: z.string().default('postgres://postgres:postgres@localhost:5432/acc'),
  DATABASE_DIALECT: z.enum(['postgres', 'mysql']).default('postgres'),
  DB_HOST: z.string().default('127.0.0.1'),
  DB_PORT: z.coerce.number().int().positive().max(65535).default(3306),
  DB_NAME: z.string().default(''),
  DB_USER: z.string().default(''),
  DB_PASSWORD: z.string().default(''),
  DATABASE_SSL: z.string().default('false').transform((v: string) => v === 'true'),
  QUEUE_NAME: z.string().default('acc-tasks'),
  ALLOW_CORS_ORIGIN: z.string().default('*'),
  ACC_FIREBASE_MEMBERS_JSON: MembershipConfigSchema,
  ACC_LEGACY_SERVICE_ENABLED: z.stringbool().default(false),
  API_KEY: z.string().default(''),
  ACC_OPERATOR_ID: z.string().default('local-operator'),
  ACC_OPERATOR_ROLE: AuthorityRoleSchema.default('acc_operator'),
  ACC_SEED_BASELINE: z.string().default('false').transform((v: string) => v === 'true')
}).superRefine((value, ctx) => {
  // The optional legacy credential is only a restricted machine identity.
  if (value.ACC_LEGACY_SERVICE_ENABLED) {
    if (value.API_KEY.trim().length < 24) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['API_KEY'], message: 'An enabled legacy service requires a key of at least 24 characters.' });
    }
    if (value.ACC_OPERATOR_ID.trim().length < 3 || value.ACC_OPERATOR_ID === 'local-operator') {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['ACC_OPERATOR_ID'], message: 'An enabled legacy service requires an explicit machine identity.' });
    }
    if (value.ACC_OPERATOR_ROLE !== 'observer') {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['ACC_OPERATOR_ROLE'], message: 'The legacy service must use the observer role.' });
    }
  }
  if (value.NODE_ENV !== 'production') return;
  if (process.env.FIREBASE_AUTH_EMULATOR_HOST !== undefined) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['NODE_ENV'], message: 'Firebase Auth emulator must not be configured in production.' });
  }
  if (![...value.ACC_FIREBASE_MEMBERS_JSON.values()].includes('super_admin')) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['ACC_FIREBASE_MEMBERS_JSON'], message: 'Production requires at least one explicitly approved Firebase administrator.' });
  }

  const localPostgres = /(?:localhost|127\.0\.0\.1)/i.test(value.POSTGRES_URL);
  if (value.DATABASE_DIALECT === 'mysql') {
    for (const key of ['DB_HOST', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'] as const) {
      if (!value[key].trim()) ctx.addIssue({ code: z.ZodIssueCode.custom, path: [key], message: `Production MySQL requires ${key}.` });
    }
  } else if (!/^postgres(?:ql)?:\/\//i.test(value.POSTGRES_URL) || localPostgres) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['POSTGRES_URL'], message: 'Production requires a non-local PostgreSQL URL.' });
  }
  if (value.ALLOW_CORS_ORIGIN.trim() === '*') {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['ALLOW_CORS_ORIGIN'], message: 'Production CORS origin cannot be wildcard.' });
  }
  if (value.ACC_SEED_BASELINE) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['ACC_SEED_BASELINE'], message: 'Baseline demo seeding must be disabled in production.' });
  }
});

export type ConfiguredAuthorityRole = z.infer<typeof AuthorityRoleSchema>;
export const env = EnvSchema.parse(process.env);
