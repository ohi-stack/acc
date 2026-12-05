// Hosting log viewers may display only Pino's message field. Keep a bounded,
// credential-free failure code there; never include driver messages or SQL.
export function startupErrorCode(error: unknown): string {
  if (!error || typeof error !== 'object') return 'UNKNOWN';
  const code = (error as { code?: unknown }).code;
  if (typeof code === 'string' && /^(?:E[A-Z0-9_]{2,63}|[0-9A-Z]{5})$/.test(code)) return code;
  return 'UNKNOWN';
}

export function startupErrorSummary(error: unknown): string {
  const code = startupErrorCode(error);
  if (code !== 'ER_ACCESS_DENIED_ERROR') return code;
  const message = (error as { message?: unknown }).message;
  if (typeof message !== 'string') return code;
  // Extract only the account/host and password-presence flag from the driver's
  // fixed authentication error. Never log an arbitrary message or secret value.
  const match = /^Access denied for user '([A-Za-z0-9_]{1,80})'@'([A-Za-z0-9.:%_-]{1,255})' \(using password: (YES|NO)\)$/.exec(message);
  return match ? `${code}; user=${match[1]}; source=${match[2]}; passwordSupplied=${match[3] === 'YES'}` : code;
}
