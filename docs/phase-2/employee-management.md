# Employee & Associate Management — USolve Growth Platform

## 1. Overview
The Employee Management console (`/admin/employees`) manages USolve core staff and official **USolve Growth Associates**. It handles team member registration, automated sequential Employee ID generation, role assignments, onboarding invitation dispatch via Resend, and associate status lifecycle administration.

---

## 2. Sequential Employee ID Generation

Every team member is assigned an official sequential employee ID upon creation:
- **Format**: `USV-[ROLE]-[YEAR]-[SEQUENCE]`
- **Example**: `USV-GA-2026-000001`
- **Database Sequence**: Backed by `employee_id_seq` in PostgreSQL:
  ```sql
  CREATE OR REPLACE FUNCTION generate_employee_id()
  RETURNS TEXT AS $$
  DECLARE
      next_val INT;
      year_str TEXT;
  BEGIN
      SELECT nextval('employee_id_seq') INTO next_val;
      SELECT to_char(CURRENT_DATE, 'YYYY') INTO year_str;
      RETURN 'USV-GA-' || year_str || '-' || LPAD(next_val::TEXT, 6, '0');
  END;
  $$ LANGUAGE plpgsql;
  ```

---

## 3. Associate Onboarding Invitation Flow

When an administrator adds an associate via `AddAssociateModal`:
1. **Database Persistence**: An entry is inserted into `team_members` with `account_status = 'invitation_pending'`.
2. **Edge Function Call (`invite-associate`)**:
   - The admin UI invokes the secure Supabase Edge Function with the associate's name, email, employee ID, and assigned role.
   - The Edge Function verifies the calling user possesses the `employees.manage` or `super_admin` permission.
   - It invokes Supabase Auth Admin API:
     ```ts
     const { data: linkData } = await supabaseAdmin.auth.admin.generateLink({
       type: 'invite',
       email: recipientEmail,
       options: {
         redirectTo: `${appOrigin}/setup-account`,
         data: {
           full_name: fullName,
           employee_id: employeeId,
         },
       },
     });
     ```
   - The generated secure single-use invitation link is injected into a branded transactional email sent via **Resend**.
   - Delivery metadata and Resend message ID are persisted in `email_delivery_logs`.
3. **Candidate Account Setup (`/setup-account`)**:
   - When the associate clicks the email link, they are routed to `/setup-account`.
   - The associate establishes their secure account password (minimum 8 characters).
   - Upon submission, Supabase Auth updates the password, and the status in `team_members` transitions to `active` with `date_of_joining` set to the current timestamp.

---

## 4. Status Lifecycle & Access Management

Associates can be transitioned between four official statuses in the `AssociateDetailDrawer`:
- **Invitation Pending**: Invitation email has been sent; account activation awaiting associate password setup.
- **Active**: Fully verified associate with portal access.
- **Suspended**: Temporarily blocked by administrators. Login to portal is prevented by RLS checks.
- **Inactive**: Offboarded or deactivated associate.
