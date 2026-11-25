# Admin Client Acquisition CRM (`/admin/crm`)
## Enterprise Pipeline & Conversion Console

### 1. Purpose
The Admin CRM is the command center for USolve leadership to evaluate inbound referral leads forwarded by Growth Associates, schedule discovery meetings, maintain internal negotiation notes, and convert prospects into official clients.

### 2. Core Functional Modules

#### A. Metric Strip & Conversion Funnels
- **Total Inflow**: Aggregated count of all submitted referrals.
- **Under Review**: Deals awaiting executive review.
- **Active Pitching**: Opportunities with scheduled pitch or ongoing discussions.
- **Converted Clients**: Successfully signed and converted business accounts.
- **Conversion Rate**: Automatic conversion percentage calculation.

#### B. Referral Management Table
- Full search across prospect name, company name, associate code, and referral number.
- Filter by status, priority, and date range.
- One-click CSV Export generating enterprise pipeline audit files.

#### C. Referral Detail & Stage Management Console
- Status switcher with audit logging to `referral_events`.
- Tabbed workspace:
  - **Overview**: Prospect contact, selected services, associate details, company brief.
  - **Internal Notes**: USolve private team comments (completely hidden from associates).
  - **Meetings**: Discovery and pitch call scheduling with automatic notification generation.
  - **Audit Timeline**: Chronological log of all interactions and status transitions.

#### D. Official Conversion to Client
- Converts prospect into `clients` table with official Client Code:
  `USV-CL-YYYY-000001`
- Generates private `client_commercials` record capturing:
  - Agreed total project value.
  - Currency (`INR` or `USD`).
  - Agreed payment terms & minimum 50% milestone target.
- Marks prospect as `converted_to_client`.
- Notifies the referring associate of the successful client conversion.
