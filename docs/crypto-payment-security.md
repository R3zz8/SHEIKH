# Crypto Payment System: Security Notes & Operational Checklist

## 🔐 Security Notes

### 1. Private Key Management
- **NEVER** store private keys or mnemonic phrases on the server. The mnemonic should be generated and stored in a secure, offline environment (e.g., a hardware wallet or a password manager).
- The `xpub` is stored on the server and is used to derive public addresses. It cannot be used to sign transactions, but it should still be treated as sensitive data.

### 2. API Security
- The `create-payment` endpoint is protected and requires user authentication.
- The `blockchain-listener` webhook is protected by a secret token (`WEBHOOK_SECRET`). This secret should be a long, randomly generated string and stored securely in environment variables.

### 3. Blockchain Monitoring
- The blockchain monitor should be run as a cron job at a reasonable interval (e.g., every 5 minutes).
- The monitor should be idempotent, meaning it can be run multiple times without causing duplicate processing.

### 4. Transaction Validation
- The `blockchain-listener` validates that the incoming transaction is a USDT TRC20 transaction by checking the contract address.
- The system checks for underpayments and flags them accordingly.

### 5. Reconciliation
- A daily reconciliation process should be implemented to compare the database records with the blockchain data.
- Any discrepancies should be investigated immediately.

## 📋 Operational Checklist

### Daily Tasks
- **Monitor Cron Job:** Ensure the blockchain monitor cron job is running successfully.
- **Check for Failed Payments:** Investigate any payments with a `FAILED` or `UNDERPAID` status.
- **Review Logs:** Check the application logs for any errors or warnings related to the payment system.

### Weekly Tasks
- **Reconciliation:** Perform a weekly reconciliation of all transactions.
- **Review Security Alerts:** Check for any security alerts or notifications from the server or any related services.

### Monthly Tasks
- **Update Dependencies:** Review and update all dependencies to their latest versions to patch any security vulnerabilities.
- **Audit User Balances:** Perform a random audit of user balances to ensure they are consistent with the ledger.

### As-Needed Tasks
- **Sweep Funds:** Periodically, funds should be swept from the hot wallet addresses to a secure cold storage wallet. This is a manual process that requires offline signing.
- **Update `xpub`:** If the master wallet is ever compromised, a new mnemonic and `xpub` should be generated and the system updated accordingly.
