// Hosting log viewers may display only Pino's message field. Keep a bounded,
// credential-free failure code there; never include driver messages or SQL.
export function startupErrorCode(error: unknown): string {
  if (!error || typeof error !== 'object') return 'UNKNOWN';
  const code = (error as { code?: unknown }).code;
  if (typeof code === 'string' && /^(?:E[A-Z0-9_]{2,63}|[0-9A-Z]{5})$/.test(code)) return code;
  return 'UNKNOWN';
}
