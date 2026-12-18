import crypto from 'crypto';
import { Request, Response, NextFunction, RequestHandler } from 'express';
import { DecodedIdToken } from 'firebase-admin/auth';
import { env, ConfiguredAuthorityRole } from '../config/env';

export interface AuthenticatedActor {
  actorId: string;
  role: ConfiguredAuthorityRole;
  kind: 'human' | 'service';
}

declare global {
  namespace Express {
    interface Request {
      actor?: AuthenticatedActor;
    }
  }
}

export type VerifyIdToken = (token: string, checkRevoked: true) => Promise<DecodedIdToken>;

const verifyFirebaseToken: VerifyIdToken = async (token, checkRevoked) => {
  // The Admin SDK binds the issuer and audience to the configured Firebase project,
  // checks the signature and token lifetime, and checks revocation/disabled users.
  const { adminAuth } = await import('../lib/firebase-admin');
  return adminAuth.verifyIdToken(token, checkRevoked);
};

function constantTimeEqual(a: string, b: string): boolean {
  const hash = (value: string) => crypto.createHash('sha256').update(value).digest();
  return crypto.timingSafeEqual(hash(a), hash(b));
}

function bindActor(req: Request, actor: AuthenticatedActor): void {
  req.actor = actor;
  // Never propagate caller-selected authority.
  delete req.headers['x-acc-role'];
  delete req.headers['x-acc-actor'];
}

export function canAccessConsole(actor?: AuthenticatedActor): boolean {
  // ACC v1 resources are a single private workspace with no per-object tenancy.
  // Until scoped ownership exists, no general account or service receives its data.
  return actor?.kind === 'human' && actor.role === 'super_admin';
}

export function createApiAuth(verifyIdToken: VerifyIdToken = verifyFirebaseToken): RequestHandler {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    delete req.actor;
    delete req.headers['x-acc-role'];
    delete req.headers['x-acc-actor'];
    res.setHeader('Cache-Control', 'no-store');

    const direct = req.headers['x-acc-key'];
    const authorization = req.headers.authorization;
    const match = typeof authorization === 'string' ? authorization.match(/^Bearer ([^\s,]+)$/i) : null;
    const bearer = match?.[1];
    const denied = () => res.status(401).json({ success: false, error: 'Unauthorized' });
    // Reject ambiguous credentials rather than preferring one over the other.
    if ((direct !== undefined && authorization !== undefined) ||
        (direct !== undefined && typeof direct !== 'string') ||
        (authorization !== undefined && !bearer)) {
      denied(); return;
    }
    const supplied = typeof direct === 'string' ? direct : bearer;
    if (!supplied || supplied.length > 16384) { denied(); return; }

    if (env.ACC_LEGACY_SERVICE_ENABLED && constantTimeEqual(supplied, env.API_KEY)) {
      bindActor(req, { actorId: env.ACC_OPERATOR_ID, role: 'observer', kind: 'service' });
      next(); return;
    }
    if (direct !== undefined || !bearer) { denied(); return; }

    let decoded: DecodedIdToken;
    try {
      decoded = await verifyIdToken(bearer, true);
    } catch {
      // Do not log credentials, token claims, or upstream errors containing secrets.
      denied(); return;
    }
    if (!decoded.uid || decoded.email_verified !== true || decoded.firebase?.tenant ||
        decoded.firebase?.sign_in_provider === 'anonymous') {
      res.status(403).json({ success: false, error: 'Access denied' }); return;
    }
    const role = env.ACC_FIREBASE_MEMBERS_JSON.get(decoded.uid);
    if (!role) {
      res.status(403).json({ success: false, error: 'Access denied' }); return;
    }
    bindActor(req, { actorId: decoded.uid, role, kind: 'human' });
    next();
  };
}

export const apiAuth = createApiAuth();

export function requireHumanAdministrator(req: Request, res: Response, next: NextFunction): void {
  if (!canAccessConsole(req.actor)) {
    res.status(403).json({ success: false, error: 'Administrator access required' });
    return;
  }
  next();
}
