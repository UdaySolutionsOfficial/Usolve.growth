# Recruitment Workflow & Candidate Journey — USolve Growth Platform

## 1. Candidate Application Journey

The USolve Growth Associate recruitment pipeline is designed to be transparent, high-trust, and completely auditable.

```mermaid
flowchart TD
    A["Public Visitor on /join-us"] --> B["Reads Earnings & Journey"]
    B --> C["Submits Application Form"]
    C --> D{"Spam Check (Turnstile) + Honeypot"}
    D -- Failed --> E["Reject Request"]
    D -- Passed --> F{"Duplicate Email Check"}
    F -- Active Application Exists --> G["Notify Candidate of Existing Application"]
    F -- Clean --> H["Insert into 'applications' (status: new)"]
    H --> I["Generate 'USV-APP-YYYY-000001'"]
    I --> J["Insert 'application_events' (INITIAL_SUBMISSION)"]
    J --> K["Trigger Resend Confirmation Email"]
    K --> L["Display Application Number to Candidate"]
```

---

## 2. Admin Review Workflow (`/admin/recruitment`)

Admins and HR recruiters access `/admin/recruitment` to manage candidates:
1. **Search & Filter**: Real-time filtering by status (`new`, `under_review`, `shortlisted`, `interview_scheduled`, `accepted`, `rejected`, `withdrawn`), participation preference (`part_time`, `full_time`, `flexible`), and multi-field text search (candidate name, email, phone, application number).
2. **Review Modal**:
   - Comprehensive profile display: full name, contact details, country/city, qualifications, portfolio/LinkedIn URL, skills tags, spoken languages, and reason for interest.
   - Status transition buttons (`Under Review`, `Shortlist`, `Reject`, `Schedule Interview`, `Accept & Add to Team`).
   - Every status change logs an immutable entry into `application_events` capturing timestamp, previous status, new status, and admin author.
3. **Internal Reviewer Notes**:
   - Reviewers can post timestamped notes and observations on candidate suitability into `application_notes`.
4. **Interview Scheduling**:
   - Direct integration to book interviews specifying meeting mode (`google_meet`, `zoom`, `phone`, `in_person`), scheduled time, timezone, meeting link, and candidate preparation instructions.
   - Status updates automatically to `interview_scheduled` and logs an event.
5. **Acceptance & Onboarding**:
   - Selecting "Accept & Add to Team" marks status as `accepted` and redirects directly to `/admin/employees?candidate_id=<id>` with the Associate creation modal pre-populated with candidate information.
