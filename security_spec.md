# Security Specification — N3Rah Tech Firestore Rules

## 1. Data Invariants

1. **Zero Public PII Disclosure**: Client leads (`leads`), commercial quotations (`quotations`), billing invoices (`invoices`), studio banking settings (`studio_settings`), administrator roster (`admins`), and traffic analytics (`page_visits`) can NEVER be read (`get` or `list`) by anonymous or non-admin authenticated users.
2. **Verified Admin Identity**: Administrative privileges are restricted exclusively to the verified Google account `n3rah.tech3@gmail.com` (`email_verified == true`). All other Gmail or Google accounts are rejected both in the Admin Portal and in Firestore security rules.
3. **Append-Only Public Submissions**: Public visitors may only `create` strictly schema-validated documents in `/page_visits/{visitId}` and `/leads/{leadId}` (forcing `status == 'new'`, `notes == ''`, `consentAccepted == true`, and server timestamps). Public visitors can never `update` or `delete` any document.
4. **Volumetric & Array Guarding**: Every string has an explicit `.size()` bound matching `firebase-blueprint.json`, every document ID matches `^[a-zA-Z0-9_\-]+$`, and quotation/invoice line items are bounded to `1..20` entries with structured validation on the first entry.
5. **Temporal & Immutability Integrity**: `createdAt` must equal `request.time` on creation and remain immutable (`incoming().createdAt == existing().createdAt`) on update; `updatedAt` must equal `request.time` on updates.

## 2. The "Dirty Dozen" Adversarial Payloads

| # | Attack Vector | Target Collection | Payload Anomaly | Expected Outcome |
|---|---|---|---|---|
| 1 | Shadow Field Injection | `/leads/{id}` | Public create includes ghost key `isAdmin: true` | `PERMISSION_DENIED` |
| 2 | State Shortcutting | `/leads/{id}` | Public create attempts `status: "won"` instead of `"new"` | `PERMISSION_DENIED` |
| 3 | Missing Legal Consent | `/leads/{id}` | Public create sets `consentAccepted: false` | `PERMISSION_DENIED` |
| 4 | Oversized Resource Poisoning | `/leads/{id}` | `message` exceeds `2500` characters or `name` exceeds `120` | `PERMISSION_DENIED` |
| 5 | Timestamp Forgery | `/page_visits/{id}` | Client sends backdated `createdAt` instead of `request.time` | `PERMISSION_DENIED` |
| 6 | Path Poisoning | `/page_visits/{id}` | `path` contains script/XSS characters (`/<script>`) failing regex | `PERMISSION_DENIED` |
| 7 | Document ID Poisoning | `/leads/{id}` | Document ID exceeds 128 chars or contains invalid characters | `PERMISSION_DENIED` |
| 8 | Email Spoofing (Unverified) | `/leads` (`list`) | Auth token has admin email but `email_verified: false` | `PERMISSION_DENIED` |
| 9 | PII Blanket Read | `/leads/{id}` (`get`) | Regular authenticated non-admin user attempts to read a lead | `PERMISSION_DENIED` |
| 10 | Self-Assigned Admin Escalation | `/admins/{uid}` (`create`) | Non-admin tries to create their own `/admins/{uid}` record | `PERMISSION_DENIED` |
| 11 | Unbounded Array / Value Poisoning | `/quotations/{id}` (`create`) | `items` array has 0 items, >20 items, or invalid element shape | `PERMISSION_DENIED` |
| 12 | Immortal Field Tampering | `/invoices/{id}` (`update`) | Attempts to mutate `createdAt` or inject shadow field on update | `PERMISSION_DENIED` |
