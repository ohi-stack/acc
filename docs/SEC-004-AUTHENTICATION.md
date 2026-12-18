# SEC-004 — ACC authentication and private workspace boundary

**Status:** proposed implementation for review and staging; no production claim.

## Authority and configuration

ACC remains the canonical execution console; Oru’Valen recommends, OMOS reasons, and OCP owns broader policy decisions. This change protects ACC's existing single private operator workspace. It does not implement tenant-level domain membership or per-agent execution capabilities.

- The public SPA asset and liveness/readiness routes are not an authorization boundary. Every /api/v1 request authenticates first.
- Browser requests carry the current Firebase ID token; Firebase Admin verifies the signature, issuer/audience for the app's configured project, lifetime, and revoked/disabled-user status. No client-chosen role, profile record, email string, or token role claim establishes ACC authority.
- A server-owned mapping of exact Firebase UIDs to allowed roles sets the caller's role. Unapproved or unverified users are denied; tenant-scoped tokens are rejected because the current workspace is not tenant-aware.
- Production rejects authentication-emulator configuration and requires a nonempty membership map with an explicit administrator.
- The optional prior operator key is disabled by default. If deliberately enabled, it is a machine session identity limited to session metadata. It does not authorize private reads, agent/workflow mutations, provider invocation, approvals or execution.
- The prior developer header shortcut is removed in all environments.
- Authentication grants no civil, governmental, signing or external-provider authority.

| Principal | GET /api/v1/session | Private operational reads | Operational writes / human decisions |
|---|---|---|---|
| Unauthenticated / invalid or revoked token | Deny | Deny | Deny |
| Valid Firebase token, UID not mapped / unverified | Deny | Deny | Deny |
| Approved non-admin Firebase user | Own verified session | Deny | Deny |
| Enabled legacy machine credential | Own service session | Deny | Deny |
| Approved verified Firebase super_admin | Own verified session | Existing operator workspace | Existing handlers, subject to additional applicable policy/approval |

The non-admin view is account-only pending actual tenant/resource isolation. The administrator role is necessary, not sufficient evidence of enforcement of every workflow's risk, OCP approval or audit semantics. Do not open operational resources to broader roles until those boundaries are verified.

## Required deployment preparation

1. Confirm that the configured Firebase project matches the intended browser project. In the Firebase Authentication console, copy the UID of the intended authorized administrator. Do not put it or credentials in a public commit.
2. Set **ACC_FIREBASE_MEMBERS_JSON** in the server environment to an object mapping exact UIDs to roles. For illustration only: `{"fixture-admin-uid":"super_admin"}`. Keep the mapping server-only. Remove a UID and restart the service to remove its configured membership; use Firebase token revocation/disablement when immediate account revocation is required.
3. Configure Firebase Admin application default credentials securely for the intended project, with the permission necessary to verify sessions and check revoked/disabled users. Do not add service-account JSON to the repository or public files; do not send credentials in chat. Do not configure FIREBASE_AUTH_EMULATOR_HOST in production.
4. Leave ACC_LEGACY_SERVICE_ENABLED=false. For a required temporary machine-session consumer only, explicitly enable it and configure API_KEY, an explicit ACC_OPERATOR_ID, and ACC_OPERATOR_ROLE=observer. Old consumers expecting access to operational data must migrate to a dedicated scoped service contract (SEC-005), not impersonate a human.
5. Configure and validate JWT/session verification with a real authorized staging Firebase account. Revoke a staging token; test expired token, wrong project, revoked token, valid unapproved user, approved observer, direct prohibited endpoint, authorized admin session and administrator UI. Confirm logout, expired-token refresh, role display, mobile login, and recovery from verifier unavailability.
6. Review other Firebase project consumers before applying changed firestore.rules. The ACC browser has no need to manage role or audit collections directly; the proposed rules deny those client operations and limit existing profile reads to the verified owner. **No rules are deployed by this change.** Stage and verify rules before release.
7. Run npm test, npm run preflight:production, and isolated MySQL integration on Node 22. Verify readiness, secure authentication, negative access cases, server logs without secrets, and exact deployed revision before considering SEC-004 operational.

## Scope and evidence

The auth contract uses an injected verifier for repeatable local HTTP route tests. It covers server-side membership, denied private reads/writes, no client authority and correct revocation-check argument. It does not claim live verification against Firebase. The MariaDB integration fixture injects a verifier only in its separate loopback-only test script for an isolated acc_test_* database; the production entrypoint always uses the real verifier. Build and preflight are configuration evidence, not live session evidence.

Existing workflows, execution-risk classification, approval decision binding, audit guarantees, back-end OCP integration and emergency execution suspension are separate gates. The previous global operator role is deliberately not accepted as an administrator after this change.

## Rollback and release

Stage from the isolated branch, retain a known-good redeploy and the previous database/config backups, and do not migrate live state here. If staging verification fails, keep public production unchanged and fix the staging configuration. In an emergency, isolate the private interface while restoring a safe configuration; do not restore insecure header-based authority, grant shared keys administrator permission, or disable token verification. Any production rollout requires human approval after checks and Firebase rules compatibility review.
