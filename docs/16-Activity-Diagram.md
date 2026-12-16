# Activity Diagram

```mermaid
flowchart TD
 P[Pending] --> E{Eligible acceptance}
 E -->|Decline| P
 E -->|Success| A[Accepted]
 A --> S[Scheduled]
 S --> W[On the Way]
 W --> C[Collected]
 C -->|Payment confirmed| F[Completed]
 P --> X[Cancelled or rejected]
 A --> X
 S --> X
 S -->|Reschedule| P
 A -->|Reschedule| P
```
The administrator can also assign or reassign before travel. A review does not change Completed status.
