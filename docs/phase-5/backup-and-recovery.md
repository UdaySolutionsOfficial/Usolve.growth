# Backup & Disaster Recovery Procedures

## 1. Supabase Automated Backups
- Point-in-time recovery (PITR) enabled on Supabase PostgreSQL.
- Daily automated snapshot backups.
- Version-controlled migration files in `supabase/migrations/` provide deterministic infrastructure-as-code schema recreation.
