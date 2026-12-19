-- =============================================================================
-- HLG Rotary Hospital – Consent Manager
-- Supabase PostgreSQL Schema (DPDP Act 2023 Compliant)
-- =============================================================================
-- Run this entire script in your Supabase Dashboard → SQL Editor → New query.
-- All sensitive patient/consent payloads are stored in JSONB columns. When
-- client-side encryption is enabled, you may also store EncryptedEnvelope JSON.

create extension if not exists "pgcrypto";

-- Helper trigger function for updated_at timestamps
create or replace function public.hlg_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Hospital Settings (single hospital row 'default')
create table if not exists public.hlg_settings (
  id text primary key,
  hospital_name text not null,
  dpo_email text,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_hlg_settings_updated_at on public.hlg_settings;
create trigger trg_hlg_settings_updated_at
  before update on public.hlg_settings
  for each row execute function public.hlg_touch_updated_at();

-- 2. Staff Users (PBKDF2 PIN hash only; never plaintext PINs)
create table if not exists public.hlg_users (
  id text primary key,
  username text not null unique,
  full_name text not null,
  role text not null check (role in ('admin', 'front_desk', 'nurse', 'doctor', 'dpo', 'medical_records')),
  active boolean not null default true,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create index if not exists idx_hlg_users_role on public.hlg_users (role);

drop trigger if exists trg_hlg_users_updated_at on public.hlg_users;
create trigger trg_hlg_users_updated_at
  before update on public.hlg_users
  for each row execute function public.hlg_touch_updated_at();

-- 3. Patient Registry
create table if not exists public.hlg_patients (
  id text primary key,
  uhid text not null unique,
  patient_name text not null,
  patient_type text not null check (patient_type in ('OP', 'IP', 'OT', 'Emergency')),
  department text,
  ot_date timestamptz,
  is_minor boolean not null default false,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create index if not exists idx_hlg_patients_type on public.hlg_patients (patient_type);
create index if not exists idx_hlg_patients_ot_date on public.hlg_patients (ot_date);
create index if not exists idx_hlg_patients_dept on public.hlg_patients (department);

drop trigger if exists trg_hlg_patients_updated_at on public.hlg_patients;
create trigger trg_hlg_patients_updated_at
  before update on public.hlg_patients
  for each row execute function public.hlg_touch_updated_at();

-- 4. Consent Template Library (versioned EN / GU / HI)
create table if not exists public.hlg_templates (
  id text primary key,
  code text not null,
  version text not null,
  category text not null,
  legal_review_status text not null default 'pending' check (legal_review_status in ('pending', 'approved')),
  active boolean not null default true,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create index if not exists idx_hlg_templates_code on public.hlg_templates (code);

drop trigger if exists trg_hlg_templates_updated_at on public.hlg_templates;
create trigger trg_hlg_templates_updated_at
  before update on public.hlg_templates
  for each row execute function public.hlg_touch_updated_at();

-- 5. Signed & Pending Consents (tamper-evident SHA-256 hash + verification ID)
create table if not exists public.hlg_consents (
  id text primary key,
  verification_id text not null unique,
  patient_id text not null,
  patient_uhid text not null,
  template_id text not null,
  template_version text not null,
  language text not null check (language in ('en', 'gu', 'hi')),
  status text not null check (status in ('pending', 'signed', 'withdrawn', 'expired', 'emergency_pending')),
  sha256_hash text,
  signed_at timestamptz,
  review_due_at timestamptz,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create index if not exists idx_hlg_consents_patient on public.hlg_consents (patient_id);
create index if not exists idx_hlg_consents_status on public.hlg_consents (status);
create index if not exists idx_hlg_consents_review_due on public.hlg_consents (review_due_at);

drop trigger if exists trg_hlg_consents_updated_at on public.hlg_consents;
create trigger trg_hlg_consents_updated_at
  before update on public.hlg_consents
  for each row execute function public.hlg_touch_updated_at();

-- 6. Data Principal Rights Requests Register
create table if not exists public.hlg_rights_requests (
  id text primary key,
  reference_no text not null unique,
  request_type text not null,
  status text not null check (status in ('open', 'in_progress', 'resolved', 'rejected')),
  due_date date not null,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create index if not exists idx_hlg_rights_status_due on public.hlg_rights_requests (status, due_date);

drop trigger if exists trg_hlg_rights_updated_at on public.hlg_rights_requests;
create trigger trg_hlg_rights_updated_at
  before update on public.hlg_rights_requests
  for each row execute function public.hlg_touch_updated_at();

-- 7. Breach Incident Register
create table if not exists public.hlg_breaches (
  id text primary key,
  reference_no text not null unique,
  severity text not null check (severity in ('low', 'medium', 'high', 'critical')),
  status text not null check (status in ('investigating', 'contained', 'reported', 'closed')),
  incident_date date not null,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_hlg_breaches_updated_at on public.hlg_breaches;
create trigger trg_hlg_breaches_updated_at
  before update on public.hlg_breaches
  for each row execute function public.hlg_touch_updated_at();

-- 8. Immutable Append-Only Audit Trail (hash-chained)
create table if not exists public.hlg_audit_logs (
  id text primary key,
  seq integer not null unique,
  action text not null,
  actor text not null,
  entry_hash text not null,
  prev_hash text not null,
  created_at timestamptz not null default now(),
  data jsonb not null
);

-- Enforce append-only immutability on audit logs at database level
create or replace function public.hlg_prevent_audit_mutation()
returns trigger
language plpgsql
as $$
begin
  raise exception 'hlg_audit_logs is append-only and cannot be modified or deleted';
end;
$$;

drop trigger if exists trg_hlg_audit_immutable_upd on public.hlg_audit_logs;
create trigger trg_hlg_audit_immutable_upd
  before update or delete on public.hlg_audit_logs
  for each row execute function public.hlg_prevent_audit_mutation();

-- =============================================================================
-- Row Level Security (RLS)
-- =============================================================================
alter table public.hlg_settings enable row level security;
alter table public.hlg_users enable row level security;
alter table public.hlg_patients enable row level security;
alter table public.hlg_templates enable row level security;
alter table public.hlg_consents enable row level security;
alter table public.hlg_rights_requests enable row level security;
alter table public.hlg_breaches enable row level security;
alter table public.hlg_audit_logs enable row level security;

-- IMPORTANT:
-- By default, RLS blocks all public/anon access.
--
-- OPTION A (Production — Active Default): Authenticated Supabase Auth users only.
-- Staff sign in via Supabase Auth inside the app (Login screen or Settings → Cloud Sync).
-- Keep hlg_audit_logs SELECT + INSERT only (append-only trigger also blocks UPDATE/DELETE).
drop policy if exists "hlg_settings_sync" on public.hlg_settings;
drop policy if exists "hlg_users_sync" on public.hlg_users;
drop policy if exists "hlg_patients_sync" on public.hlg_patients;
drop policy if exists "hlg_templates_sync" on public.hlg_templates;
drop policy if exists "hlg_consents_sync" on public.hlg_consents;
drop policy if exists "hlg_rights_sync" on public.hlg_rights_requests;
drop policy if exists "hlg_breaches_sync" on public.hlg_breaches;
drop policy if exists "hlg_audit_read" on public.hlg_audit_logs;
drop policy if exists "hlg_audit_insert" on public.hlg_audit_logs;

drop policy if exists "staff_settings_all" on public.hlg_settings;
create policy "staff_settings_all" on public.hlg_settings for all to authenticated using (true) with check (true);

drop policy if exists "staff_users_all" on public.hlg_users;
create policy "staff_users_all" on public.hlg_users for all to authenticated using (true) with check (true);

drop policy if exists "staff_patients_all" on public.hlg_patients;
create policy "staff_patients_all" on public.hlg_patients for all to authenticated using (true) with check (true);

drop policy if exists "staff_templates_all" on public.hlg_templates;
create policy "staff_templates_all" on public.hlg_templates for all to authenticated using (true) with check (true);

drop policy if exists "staff_consents_all" on public.hlg_consents;
create policy "staff_consents_all" on public.hlg_consents for all to authenticated using (true) with check (true);

drop policy if exists "staff_rights_all" on public.hlg_rights_requests;
create policy "staff_rights_all" on public.hlg_rights_requests for all to authenticated using (true) with check (true);

drop policy if exists "staff_breaches_all" on public.hlg_breaches;
create policy "staff_breaches_all" on public.hlg_breaches for all to authenticated using (true) with check (true);

drop policy if exists "staff_audit_read" on public.hlg_audit_logs;
create policy "staff_audit_read" on public.hlg_audit_logs for select to authenticated using (true);

drop policy if exists "staff_audit_insert" on public.hlg_audit_logs;
create policy "staff_audit_insert" on public.hlg_audit_logs for insert to authenticated with check (true);

-- OPTION B (Sandbox / Synthetic Demo Data ONLY — NOT for real patient PII):
-- Uncomment only if testing in an isolated non-production project without Auth:
-- create policy "hlg_settings_sync" on public.hlg_settings for all using (true) with check (true);
-- create policy "hlg_users_sync" on public.hlg_users for all using (true) with check (true);
-- create policy "hlg_patients_sync" on public.hlg_patients for all using (true) with check (true);
-- create policy "hlg_templates_sync" on public.hlg_templates for all using (true) with check (true);
-- create policy "hlg_consents_sync" on public.hlg_consents for all using (true) with check (true);
-- create policy "hlg_rights_sync" on public.hlg_rights_requests for all using (true) with check (true);
-- create policy "hlg_breaches_sync" on public.hlg_breaches for all using (true) with check (true);
-- create policy "hlg_audit_read" on public.hlg_audit_logs for select using (true);
-- create policy "hlg_audit_insert" on public.hlg_audit_logs for insert with check (true);
