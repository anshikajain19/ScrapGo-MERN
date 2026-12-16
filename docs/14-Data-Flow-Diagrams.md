# Data Flow Diagrams

## Level 0
```mermaid
flowchart TD
 C[Customer] -->|Booking and feedback| S[ScrapGo]
 S -->|Quote and receipt| C
 K[Collector] -->|Status and measurement| S
 S -->|Eligible jobs| K
 A[Admin] -->|Approvals and rates| S
 S -->|Reports| A
```
## Level 1
```mermaid
flowchart TD
 U[User] --> Auth[1 Authenticate]
 Auth <--> Users[(Users)]
 Auth --> Quote[2 Estimate and book]
 Rates[(Categories)] --> Quote
 Quote --> Jobs[(Pickups)]
 Jobs <--> Collect[3 Assign and measure]
 Collect --> Pay[4 Record payment]
 Pay --> Jobs
 Jobs --> Report[5 Summarize and issue PDF]
 Report --> U
```
