# Sequence Diagram

```mermaid
sequenceDiagram
 participant C as Customer
 participant S as Express
 participant D as MongoDB
 participant K as Collector
 C->>S: Submit material IDs and quantities
 S->>D: Read rates and create pickup
 D-->>S: Pickup ID
 S-->>C: Pickup ID
 K->>S: Accept pickup
 S->>D: Save against current version
 D-->>S: Success or conflict
 S-->>K: Assignment or HTTP 409
 K->>S: Schedule, travel and submit weights
 S->>D: Save calculated total
 K->>S: Confirm external payment
 S->>D: Record completion
 C->>S: Request receipt
 S-->>C: PDF after ownership check
```
