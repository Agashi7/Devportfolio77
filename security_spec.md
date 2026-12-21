# Security Specification & Payload-First TDD

## 1. Data Invariants
1. **Admin Authority**: Only a Google-authenticated user with `email_verified == true` and either email `a.agashi2001@gmail.com` or a document at `/admins/{uid}` is an administrator.
2. **Site Content Integrity**: `/site_content/{docId}` is publicly readable via `get` (not `list`). Only verified admins can `create` or `update` `/site_content/main`, must match strict required/allowed keys, must bound array sizes, and must set `updatedAt == request.time` and `updatedBy == request.auth.uid`.
3. **PII Isolation (Inquiries & Subscribers)**: `/inquiries/{inquiryId}` and `/subscribers/{subscriberId}` accept strictly validated `create` submissions (forcing `status == 'New'` and `createdAt == request.time` on inquiries) so prospective clients can contact Agashi without login. Public users and non-admin signed-in users can NEVER `get`, `list`, `update`, or `delete` any inquiry or subscriber document.
4. **Admin Escalation Prevention**: `/admins/{uid}` denies all client-side `create`, `update`, and `delete` operations so no user can self-assign admin privileges.
5. **Immutable Audit Fields**: Once created, `createdAt` on inquiries/subscribers cannot be altered during updates.
6. **ID Poisoning & Resource Exhaustion Guard**: All document IDs in single-document rules must pass `isValidId(id)` (`^[a-zA-Z0-9_-]+$`, length `<= 128`). Every string and array field enforces explicit `.size()` bounds.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unverified Admin Email Spoof**: Signed-in token `{ email: "a.agashi2001@gmail.com", email_verified: false }` attempts `update` on `/site_content/main` -> **PERMISSION_DENIED**.
2. **Self-Assigned Admin Record**: Signed-in non-admin user writes `{ email: "attacker@evil.com", role: "admin" }` to `/admins/attackerUid` -> **PERMISSION_DENIED**.
3. **Anonymous CMS Overwrite**: Unauthenticated visitor writes to `/site_content/main` -> **PERMISSION_DENIED**.
4. **Non-Admin CMS Overwrite**: Verified non-admin Google user updates `/site_content/main` -> **PERMISSION_DENIED**.
5. **Shadow Ghost Field on Inquiry Create**: Visitor submits inquiry with extra key `isAdminApproved: true` -> **PERMISSION_DENIED**.
6. **Pre-Triaged Status Spoof on Inquiry Create**: Visitor submits inquiry with `status: "Scoped"` instead of `"New"` -> **PERMISSION_DENIED**.
7. **Forged Timestamp on Inquiry Create**: Visitor submits inquiry with client-chosen `createdAt` instead of `request.time` -> **PERMISSION_DENIED**.
8. **Blanket PII Read (Inquiries List)**: Non-admin signed-in user runs `list` on `/inquiries` -> **PERMISSION_DENIED**.
9. **Blanket PII Read (Subscribers Get)**: Anonymous visitor calls `get` on `/subscribers/sub_123` -> **PERMISSION_DENIED**.
10. **ID Poisoning Attack**: Visitor creates `/inquiries/bad$id;drop` or 300-char ID -> **PERMISSION_DENIED**.
11. **Denial-of-Wallet Oversized Inquiry Details**: Visitor submits `details` string of 10,000 chars (`> 3000`) -> **PERMISSION_DENIED**.
12. **CMS UpdatedBy Spoofing & Immutable createdAt Tamper**: Admin attempts `update` on `/inquiries/{id}` altering `createdAt`, or sets `updatedBy` to another UID on `/site_content/main` -> **PERMISSION_DENIED**.
