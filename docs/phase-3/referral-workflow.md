# Referral Workflow & Lifecycle
## End-to-End Prospect Progression

### 1. Prospect States & Pipeline Stages

The prospect entity transitions through standardized operational stages:

```
[Draft]
   ↓
[Submitted / Forwarded to USolve]
   ↓
[Under Review by Admin]
   ↓
[Pitch Scheduled]
   ↓
[Proposal Sent / Negotiation]
   ↓
┌──────────────┴──────────────┐
↓                             ↓
[Converted to Client]     [Rejected / Dropped]
```

### 2. Actions & Permissions Matrix

| Stage | Associate Actions | Admin Actions |
| :--- | :--- | :--- |
| **Draft** | Edit, Delete, Forward to USolve | None (Private to associate) |
| **Submitted** | View details, Track progress | Review, Schedule Meeting, Update Stage |
| **Pitch Scheduled**| View meeting notes & timeslot | Conduct pitch, Log internal notes |
| **Proposal Sent** | View stage status | Negotiate terms, Prepare contract |
| **Converted** | View client code (`USV-CL-YYYY-XXXXXX`) | Manage contract amount, Log initial payment |
| **Rejected** | View rejection reason | Archive lead, Record rejection reason |

### 3. Collision Prevention Safeguards
Before any referral can be forwarded to USolve, the system automatically checks for duplicate records. Once submitted, the referral is timestamped and assigned a tracking reference `USV-REF-YYYY-XXXXXX`.
