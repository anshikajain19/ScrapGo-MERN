# ER Diagram

```mermaid
erDiagram
 USER ||--o{ PICKUP : requests
 USER o|--o{ PICKUP : collects
 PICKUP ||--|{ LINE : embeds
 CATEGORY ||--o{ LINE : prices
 USER ||--o{ NOTICE : receives
 USER ||--o{ TICKET : opens
 PICKUP ||--o| SETTLEMENT : embeds
 PICKUP ||--o| REVIEW : embeds
```
LINE, REVIEW and SETTLEMENT are logical parts of a pickup. Their data is stored inside that document.
