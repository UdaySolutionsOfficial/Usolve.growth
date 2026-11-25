# Project Delivery & Engineering Management

## 1. Project Operations Overview
The Project Management module (`/admin/projects`) enables USolve leadership to oversee client software builds, web developments, digital marketing retainers, and Meta advertising campaigns.

## 2. Sequential Numbering
- **Projects**: `USV-PRJ-YYYY-000001` (managed by sequence `public.project_number_seq` and generator function `generate_project_number()`).
- **Tasks**: `USV-TSK-YYYY-000001` (managed by sequence `public.task_number_seq` and generator function `generate_task_number()`).

## 3. Associate Visibility Wall
- Field `associate_visible BOOLEAN NOT NULL DEFAULT false` on `projects`.
- When `associate_visible = true`, the referring associate can view high-level delivery milestones in their portal (`/portal/prospects`).
- **Strict Confidentiality**: Tasks, milestones, contractor fees, developer allocations, and client commercial amounts are completely blocked from associate visibility via RLS.
