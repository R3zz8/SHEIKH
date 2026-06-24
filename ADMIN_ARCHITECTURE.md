# Crypto Vault Enterprise Admin Console: Version 1.0

## 1. System Architecture
### 1.1 Route Isolation
All administrative operations are isolated within the `(admin-console)` route group: `src/app/(admin-console)/admin/*`.
This uses a dedicated layout with zero storefront dependency to ensure security and prevent style/script leakage.

### 1.2 Authorization Model (RBAC)
Authoritative server-side permission enforcement via `withPermission` higher-order function.
- **Service**: `src/lib/auth/permissions.ts`
- **Enforcement**: Checks `JWTPayload.role` against a granular permission matrix.

### 1.3 Audit & Financial Integrity
- **BalanceService**: Ledger-first transactional logic with PostgreSQL Row-Level Locking (`SELECT FOR UPDATE`).
- **AuditLogger**: Immutable sequence tracking `Operator`, `IP`, `PreviousValue`, `NewValue`, and `Reason`.

---

## 2. Database Schema (Operational Extensions)
The following models support the enterprise administration layer:
- `AuditLog`: Global administrative event tracking.
- `KYCSubmission`: Identity verification registry with document states.
- `AdminNotification`: High-priority internal alert stream.
- `FeatureFlag`: Runtime protocol toggles (Mining, Withdrawals, etc).
- `SystemSetting`: Global configuration coefficients.

---

## 3. Permission Matrix
| Protocol | Super Admin | Financial | Support | Auditor |
| :--- | :---: | :---: | :---: | :---: |
| `financials:write` | ✅ | ✅ | ❌ | ❌ |
| `withdrawals:approve` | ✅ | ✅ | ❌ | ❌ |
| `kyc:write` | ✅ | ❌ | ✅ | ❌ |
| `settings:write` | ✅ | ❌ | ❌ | ❌ |
| `audit:read` | ✅ | ✅ | ✅ | ✅ |
| `ops:read` | ✅ | ✅ | ❌ | ✅ |

---

## 4. API Overview
| Endpoint | Method | Permission | Description |
| :--- | :--- | :--- | :--- |
| `/api/admin/dashboard` | GET | `system:health` | Executive Oversight KPIs |
| `/api/admin/kyc` | GET/POST | `kyc:*` | Identity Verification Registry |
| `/api/admin/financials`| GET/POST | `financials:*` | System Ledger & Manual Adjustments |
| `/api/admin/audit` | GET | `audit:read` | Immutable Action Registry |
| `/api/admin/flags` | POST | `flags:write` | Runtime Protocol Toggles |
| `/api/admin/ops/fraud` | GET | `ops:read` | Heuristic Risk Telemetry |

---

## 5. Deployment & Configuration
### 5.1 Required Environment Variables
- `DATABASE_URL`: PostgreSQL connection string (Authoritative).
- `JWT_SECRET`: HS256/RS256 Secret for administrative tokens.
- `NOWPAYMENTS_API_KEY`: For deposit monitoring integration.
- `ADMIN_SUDO_TIMEOUT`: Re-authentication window (default 30m).

### 5.2 Backup & Recovery Guide
1. **Automated Snapshots**: Configured at the DB layer every 24h.
2. **Manual Intervention**: Use the `Persistence Registry` in the Ops module to trigger ad-hoc disaster recovery snapshots before critical upgrades.
3. **Restoration**: Database restoration must be performed via the CLI using `pg_restore` followed by a full `Audit Registry` reconciliation.

---

## 6. Production Readiness Checklist
- [x] Production build passes with 0 TypeScript/ESLint errors.
- [x] All 12 modules verified for responsiveness (Mobile/Tablet/Desktop).
- [x] Granular RBAC enforced at API and Page levels.
- [x] Development-only auth bypasses (`x-dev-bypass`) removed.
- [x] Hardcoded referral logic (10%) verified in `BalanceService`.

---

## 7. Version 1.0 Release Notes
- **Initial Release**: Complete modular platform for Crypto Vault governance.
- **New Feature**: Intelligence Stream for real-time high-value transaction alerts.
- **Security**: Mandatory Sudo Mode for sensitive configuration changes.
- **Intelligence**: Heuristic fraud detection for IP multi-accounting.
