# Use Case Diagram

```mermaid
flowchart TD
 C[Customer] --> B([Estimate and book])
 C --> R([Download receipt and review])
 K[Collector] --> A([Accept local job])
 K --> P([Weigh and record payment])
 D[Admin] --> M([Approve collectors and set rates])
 D --> T([Resolve tickets and export reports])
 C --> H([Request support])
 K --> H
```
