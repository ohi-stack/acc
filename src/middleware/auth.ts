// Deprecated compatibility module. All ACC API authentication must share
// the same fail-closed verifier and server-owned membership boundary.
export { apiAuth as requireAuth, apiAuth as apiKeyAuth } from './api-auth';
export type { Request as AuthRequest } from 'express';
