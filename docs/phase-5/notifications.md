# Unified Notifications & Alerts

## 1. Multi-Channel Alert Hub
- **Database Schema**: `public.notifications` table with fields `recipient_id`, `title`, `message`, `type`, `is_read`, `read_at`.
- **Categories**: `client_approved`, `meeting_scheduled`, `referral_status`, `system`.
- **Components**:
  - `NotificationsPopover`: Header bell icon with real-time unread badge counter.
  - `AdminNotificationsPage`: Full management console (`/admin/notifications`) with filters and "Send Broadcast" functionality.
