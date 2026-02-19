# Crypto Gateway Architecture

## System Diagram

```mermaid
graph TD
    User([User])
    Frontend[Frontend - Next.js]
    API[API Routes]
    DB[(PostgreSQL)]
    MonitorEngine[Monitor Engine]
    TronMonitor[Tron Monitor]
    TronGrid[TronGrid API]
    AuditLogger[Audit Logger]

    User -->|Initiate Payment| Frontend
    Frontend -->|POST /api/crypto/create-payment| API
    API -->|Create Record| DB
    API -->|Generate Address| DB

    MonitorEngine -->|Schedule| TronMonitor
    TronMonitor -->|Query Events| TronGrid
    TronGrid -->|Transaction Found| TronMonitor
    TronMonitor -->|Check State| DB
    TronMonitor -->|Update Payment| DB
    TronMonitor -->|Log Event| AuditLogger
    AuditLogger -->|Store Logs| DB

    subgraph Monitoring
        HealthCheck[/api/health/crypto]
        MonitorState[Monitor State Table]
    end

    HealthCheck --> DB
    HealthCheck --> TronGrid
    TronMonitor --> MonitorState
```

## Component Breakdown

### 1. Payment Initiation
- Users request a deposit address via the Frontend.
- The API uses `WalletService` (HD Wallet) to derive a unique address from the xpub.
- Private keys are NOT stored on the server.

### 2. Monitoring Engine
- A singleton engine that coordinates multiple network monitors.
- Currently supports TRON (USDT TRC-20).
- Triggered periodically via a secure API endpoint (`/api/crypto/monitor`).

### 3. Reliability Layer
- **State Tracking:** Uses `MonitorState` to remember where it left off.
- **Retries:** Exponential backoff for all external network calls.
- **Validation:** Strict Zod schema validation for all API inputs.

### 4. Security Layer
- **Rate Limiting:** Protects against DoS and abuse on critical endpoints.
- **Audit Logging:** Every sensitive action is logged to the `AuditLog` table.
- **Replay Protection:** Blockchain transaction hashes are checked for uniqueness before processing.
