# Client Collision & Duplicate Prevention
## Technical Specification

### 1. The Business Problem
In multi-associate referral networks, multiple agents may inadvertently contact or submit the same company lead. To ensure fairness and eliminate attribution disputes:
1. First associate to forward a valid lead retains referral ownership.
2. An existing or ongoing client can never be claimed by another associate.
3. Phone numbers and email formats can vary widely (e.g. `+91 98765-43210` vs `09876543210` vs `9876543210`).

### 2. Normalization Engine

#### Phone Normalization
- Removes all whitespace, hyphens, brackets, and non-digit characters.
- Extracts the canonical national significant 10-digit sequence (or international E.164 digits).
- Stored as `phone_normalized` on both `prospects` and `clients`.

#### Email Normalization
- Trimmed of whitespace.
- Converted strictly to lowercase (`LOWER(TRIM(email))`).

### 3. Database Function: `check_prospect_duplicate`
The PostgreSQL function `check_prospect_duplicate` checks:
1. Whether an active client in `clients` already matches the email or normalized phone number.
2. Whether an existing submitted referral in `prospects` (`is_draft = false`) matches the email or normalized phone number.

If a collision is detected, the submission is halted immediately with an explicit error identifying the conflict.
