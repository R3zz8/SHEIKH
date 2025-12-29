```mermaid
graph TD
    subgraph User Interaction
        A[User] -->|1. Requests Deposit| B(Frontend UI);
        B -->|2. POST /api/crypto/create-payment| C(Next.js Backend);
    end

    subgraph Backend Logic
        C -->|3. Generate new address| D(HD Wallet Service);
        D -->|4. Store xpub only| E(Database);
        C -->|5. Create Pending Payment| E;
        C -->|6. Return Address + QR| B;
    end

    subgraph Payment Confirmation
        A -->|7. Sends USDT TRC20| F(Tron Blockchain);
        G(Blockchain Monitor) -->|8. Listens for Transfers| F;
        G -->|9. Validate Transaction| C;
        C -->|10. Update Payment Status| E;
        C -->|11. Credit User Balance| E;
    end

    subgraph Cold Storage
        H(Offline Signing Process) -.->|Periodically Sweeps Funds| F;
    end

    style A fill:#f9f,stroke:#333,stroke-width:2px;
    style B fill:#ccf,stroke:#333,stroke-width:2px;
    style C fill:#cfc,stroke:#333,stroke-width:2px;
    style D fill:#ff9,stroke:#333,stroke-width:2px;
    style E fill:#f99,stroke:#333,stroke-width:2px;
    style F fill:#9cf,stroke:#333,stroke-width:2px;
    style G fill:#99f,stroke:#333,stroke-width:2px;
    style H fill:#ccc,stroke:#333,stroke-width:2px;
```
