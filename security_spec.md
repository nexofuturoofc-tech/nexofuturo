# Security Specification — Nexo Futuro Firestore Rules

## 1. Data Invariants
1. Public visitors can read `company_settings`, `services`, and `portfolio_projects`, and can only `create` documents in `quote_requests` with `status == 'novo'`, empty `adminNotes`, and server timestamps (`request.time`).
2. Public visitors and unverified users cannot `get`, `list`, `update`, or `delete` any `quote_requests` or `clients` records (strict PII isolation).
3. Administrative mutations (`company_settings`, `services`, `portfolio_projects`, `quote_requests`, `clients`, `admins`) require `isAdmin()`, verified with `request.auth.token.email_verified == true`.
4. All document IDs must match `^[a-zA-Z0-9_\-]+$` with length <= 128.
5. Every string and array field is strictly size-bounded and type-checked, and shadow/ghost fields are rejected via `hasOnly` / `affectedKeys().hasOnly(...)`.

## 2. The "Dirty Dozen" Payloads
1. **Unauthenticated read of quote_requests**: `get/list /quote_requests` without auth -> PERMISSION_DENIED.
2. **Non-admin authenticated read of quote_requests**: `get/list /quote_requests` as random signed-in user -> PERMISSION_DENIED.
3. **Unverified admin email spoof**: `email == 'nexofuturoofc@gmail.com'`, `email_verified == false` -> PERMISSION_DENIED.
4. **Shadow field injection on quote create**: `quote_requests` create payload with extra `isApproved: true` -> PERMISSION_DENIED.
5. **Status escalation on quote create**: `quote_requests` create payload with `status: 'aprovado'` -> PERMISSION_DENIED.
6. **AdminNotes injection on quote create**: `quote_requests` create payload with non-empty `adminNotes` -> PERMISSION_DENIED.
7. **Forged createdAt timestamp on quote create**: `createdAt` set to past/future client timestamp instead of `request.time` -> PERMISSION_DENIED.
8. **ID poisoning on quote create**: `quoteId` longer than 128 chars or containing invalid symbols -> PERMISSION_DENIED.
9. **Public read/write on clients**: unauthenticated or non-admin access to `/clients` -> PERMISSION_DENIED.
10. **Self-promotion to admin**: non-admin writing `/admins/{uid}` -> PERMISSION_DENIED.
11. **Public mutation of services or portfolio**: non-admin attempting `create/update/delete` on `/services` or `/portfolio_projects` -> PERMISSION_DENIED.
12. **Immutable createdAt tampering on update**: admin update attempting to alter `createdAt` on `quote_requests` -> PERMISSION_DENIED.
