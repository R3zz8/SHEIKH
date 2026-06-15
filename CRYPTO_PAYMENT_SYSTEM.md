# Crypto Vault Payment Infrastructure - Production Documentation

## System Architecture Summary

The Crypto Vault payment system follows a **Hybrid FinTech Architecture** where external blockchain processing is decoupled from the internal financial core.

### 1. External Layer: NOWPayments
- **Invoice Management**: Handles the generation of unique deposit addresses and QR codes for USDT (TRC20/ERC20).
- **Blockchain Monitoring**: NOWPayments monitors the blockchain for transaction detection, confirmation, and potential underpayments.
- **IPN (Instant Payment Notification)**: Securely notifies the system via signed webhooks.

### 2. Internal Core: Crypto Vault Financial Engine
- **Authoritative Ledger**: Every financial operation (Deposit, Request, Lock, Unlock, Finalize) creates an immutable entry in the `BalanceLedger` table.
- **Atomic Balance Service**: Manages `availableBalance` and `lockedBalance` using row-level locking (`SELECT FOR UPDATE`) and database transactions to prevent race conditions.
- **Withdrawal Lifecycle**:
    - `PENDING`: Funds are locked (deducted from available, added to locked).
    - `COMPLETED`: Admin verifies manual transfer, enters TXID, and finalizes the ledger (deducted from locked and total).
    - `REJECTED`: Funds are unlocked and restored to the user's available balance.

### 3. Security Hardening
- **Webhook Integrity**: HMCA-SHA512 signature verification with constant-time comparison.
- **Idempotency**: `WebhookEvent` registry ensures each blockchain transaction is processed exactly once.
- **Concurrency Control**: Serializable isolation levels on critical financial routes.
- **Admin Audit Trail**: `WithdrawalAuditLog` tracks every action taken by admins on user funds.

---

## Production Readiness Assessment

**Status**: **READY FOR DEPLOYMENT**

The system has been refactored from a basic on-chain monitor to an enterprise-grade infrastructure. It handles critical edge cases like partial payments, replay attacks, and concurrent balance updates. The UI/UX matches the Crypto Vault premium luxury aesthetic.

---

## Deployment Checklist

1. [ ] **Prisma Migration**: Run `npx prisma db push` (or migrate dev) to apply schema changes.
2. [ ] **Environment Variables**: Configure all required secrets in the production environment (see below).
3. [ ] **Webhook Configuration**: Set the NOWPayments IPN URL to `https://your-domain.com/api/webhooks/nowpayments`.
4. [ ] **Admin Roles**: Ensure superadmin accounts are properly flagged in the `User` table to access the Withdrawal Ops dashboard.
5. [ ] **API Keys**: Verify NOWPayments API key has permissions for Invoice and Payment status.

---

## Required Environment Variables

| Variable | Description | Example/Mode |
|----------|-------------|--------------|
| `NOWPAYMENTS_API_KEY` | Your NOWPayments API Key | `XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXX` |
| `NOWPAYMENTS_IPN_SECRET` | Secret for IPN signature verification | Generate in NOWPayments Dashboard |
| `NOWPAYMENTS_MODE` | API Endpoint selector | `sandbox` or `production` |
| `NOWPAYMENTS_IPN_CALLBACK_URL` | Absolute URL for IPN | `https://api.cryptovault.com/api/webhooks/nowpayments` |
| `CRYPTO_MONITOR_SECRET` | Secret for internal monitor trigger | `min-32-character-random-string` |
| `DATABASE_URL` | PostgreSQL Connection String | `postgresql://...` |

---

## Remaining Risks & Mitigation

| Risk | Impact | Mitigation |
|------|--------|------------|
| NOWPayments Downtime | Deposits delayed | System will process pending invoices once NOWPayments service resumes. Status polling remains as a backup. |
| Admin Key Compromise | Unauthorized withdrawals | Manual withdrawal flow requires second-tier approval (not automated) and is fully audited. |
| Database Connection Loss | Inconsistent Ledger | All financial updates are wrapped in ACID transactions; they will either fully commit or fully rollback. |
| TRON Network Congestion | Slow confirmations | Handled by NOWPayments blockchain monitoring layer. Users can track status in real-time. |
