# USolve Connect — Messaging Architecture

## 1. System Design
USolve Connect is an enterprise 1-to-1 messaging system designed for operational communication between Growth Associates and the USolve Operations Team.

### Key Architectural Tenets:
- **Strict 1-to-1 Threading**: Enforced via `CONSTRAINT uq_associate_conversation UNIQUE (associate_id)` on the `conversations` table. Each associate has exactly one thread with USolve Admin.
- **Atomic Sending & Counting**: Handled via `public.send_usolve_message` stored procedure, which increments unread counters (`admin_unread_count` or `associate_unread_count`) and updates `last_message_preview` in a single transaction.
- **Rich Message Types**:
  - `text`: Regular conversation messages.
  - `quick_template`: Pre-approved administrative notices.
  - `referral_card`: Interactive embedded prospect status cards.
  - `meeting_card`: Calendar confirmation cards.
  - `attachment`: Secure file uploads linked to Supabase Storage.
