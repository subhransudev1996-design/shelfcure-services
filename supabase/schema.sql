-- ShelfCure admin panel schema
-- Run this once in the Supabase Dashboard → SQL Editor → New query → Run.
--
-- Column names are quoted camelCase on purpose so rows map 1:1 onto the
-- TypeScript types in src/lib/admin/types.ts with no translation layer.
-- Dates are stored as 'YYYY-MM-DD' text to match the existing app code.

create table if not exists public.leads (
  id               text primary key,
  name             text not null default '',
  company          text not null default '',
  email            text not null default '',
  phone            text not null default '',
  source           text not null default 'website',
  status           text not null default 'new',
  "estimatedValue" bigint not null default 0,
  "serviceInterest" text not null default '',
  notes            text not null default '',
  "nextFollowUpDate" text not null default '',
  "followUps"      jsonb not null default '[]'::jsonb,
  -- Outreach / prospect-list fields (CSV imports)
  address          text not null default '',
  city             text not null default '',
  district         text not null default '',
  state            text not null default '',
  pincode          text not null default '',
  "altPhone"       text not null default '',
  whatsapp         text not null default '',
  "facebookUrl"    text not null default '',
  "instagramUrl"   text not null default '',
  "linkedinUrl"    text not null default '',
  "youtubeUrl"     text not null default '',
  "googleMapsUrl"  text not null default '',
  "googleBusinessUrl" text not null default '',
  "reviewCount"    text not null default '',
  rating           text not null default '',
  "sourceUrl"      text not null default '',
  "dateCollected"  text not null default '',
  "websiteStatus"  text not null default '',
  "createdAt"      text not null default to_char(now(), 'YYYY-MM-DD'),
  "updatedAt"      text not null default to_char(now(), 'YYYY-MM-DD')
);

-- Migrations for tables created before these features existed.
-- Safe to re-run; existing rows get the defaults.
alter table public.leads add column if not exists "nextFollowUpDate" text not null default '';
alter table public.leads add column if not exists "followUps" jsonb not null default '[]'::jsonb;
alter table public.leads add column if not exists address text not null default '';
alter table public.leads add column if not exists city text not null default '';
alter table public.leads add column if not exists district text not null default '';
alter table public.leads add column if not exists state text not null default '';
alter table public.leads add column if not exists pincode text not null default '';
alter table public.leads add column if not exists "altPhone" text not null default '';
alter table public.leads add column if not exists whatsapp text not null default '';
alter table public.leads add column if not exists "facebookUrl" text not null default '';
alter table public.leads add column if not exists "instagramUrl" text not null default '';
alter table public.leads add column if not exists "linkedinUrl" text not null default '';
alter table public.leads add column if not exists "youtubeUrl" text not null default '';
alter table public.leads add column if not exists "googleMapsUrl" text not null default '';
alter table public.leads add column if not exists "googleBusinessUrl" text not null default '';
alter table public.leads add column if not exists "reviewCount" text not null default '';
alter table public.leads add column if not exists rating text not null default '';
alter table public.leads add column if not exists "sourceUrl" text not null default '';
alter table public.leads add column if not exists "dateCollected" text not null default '';
alter table public.leads add column if not exists "websiteStatus" text not null default '';

create table if not exists public.clients (
  id          text primary key,
  name        text not null default '',
  company     text not null default '',
  email       text not null default '',
  phone       text not null default '',
  city        text not null default '',
  status      text not null default 'active',
  "leadId"    text,
  notes       text not null default '',
  "createdAt" text not null default to_char(now(), 'YYYY-MM-DD')
);

create table if not exists public.projects (
  id          text primary key,
  name        text not null default '',
  "clientId"  text not null default '',
  service     text not null default '',
  status      text not null default 'planning',
  budget      bigint not null default 0,
  progress    int not null default 0,
  "startDate" text not null default '',
  "endDate"   text not null default '',
  description text not null default '',
  "createdAt" text not null default to_char(now(), 'YYYY-MM-DD')
);

create table if not exists public.payments (
  id          text primary key,
  "projectId" text not null default '',
  "clientId"  text not null default '',
  "invoiceNo" text not null default '',
  amount      bigint not null default 0,
  status      text not null default 'pending',
  date        text not null default '',
  note        text not null default ''
);

create table if not exists public.investments (
  id          text primary key,
  "projectId" text not null default '',  -- '' = company-level investment
  category    text not null default 'other',
  amount      bigint not null default 0,
  date        text not null default '',
  description text not null default ''
);

-- ─── Staff system ────────────────────────────────────────────────────────────
-- Each row maps 1:1 to a Supabase Auth user. role: 'admin' | 'staff'.

create table if not exists public.staff (
  id          uuid primary key,            -- auth.users id
  name        text not null default '',
  email       text not null default '',
  phone       text not null default '',
  role        text not null default 'staff',
  active      boolean not null default true,
  "createdAt" text not null default to_char(now(), 'YYYY-MM-DD')
);

-- Lead assignment: '' = unassigned (only admin sees it).
alter table public.leads add column if not exists "assignedTo" text not null default '';

-- Register the existing admin account (id from Supabase Auth).
insert into public.staff (id, name, email, role, active)
values ('08a34ece-c5cf-4b85-8a70-698de0fb6ac8', 'Admin', 'admin@shelfcure.com', 'admin', true)
on conflict (id) do nothing;

-- security definer so policies can call it without RLS recursion on staff.
create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.staff
    where id = auth.uid() and role = 'admin' and active
  );
$$;

-- ─── Row Level Security ──────────────────────────────────────────────────────
-- Admin: full access to everything.
-- Staff: only leads assigned to them (read/create/update, no delete).
-- The anon key alone gets nothing.

alter table public.leads       enable row level security;
alter table public.clients     enable row level security;
alter table public.projects    enable row level security;
alter table public.payments    enable row level security;
alter table public.investments enable row level security;
alter table public.staff       enable row level security;

-- Drop superseded / older policies (idempotent).
drop policy if exists "authenticated full access" on public.leads;
drop policy if exists "authenticated full access" on public.clients;
drop policy if exists "authenticated full access" on public.projects;
drop policy if exists "authenticated full access" on public.payments;
drop policy if exists "authenticated full access" on public.investments;
drop policy if exists "leads select" on public.leads;
drop policy if exists "leads insert" on public.leads;
drop policy if exists "leads update" on public.leads;
drop policy if exists "leads delete" on public.leads;
drop policy if exists "clients admin" on public.clients;
drop policy if exists "clients insert by staff" on public.clients;
drop policy if exists "projects admin" on public.projects;
drop policy if exists "payments admin" on public.payments;
drop policy if exists "investments admin" on public.investments;
drop policy if exists "staff select own or admin" on public.staff;
drop policy if exists "staff admin manage" on public.staff;

-- Leads: admin sees all; staff see/edit only their assigned leads.
create policy "leads select" on public.leads
  for select to authenticated
  using (is_admin() or "assignedTo" = auth.uid()::text);
create policy "leads insert" on public.leads
  for insert to authenticated
  with check (is_admin() or "assignedTo" = auth.uid()::text);
create policy "leads update" on public.leads
  for update to authenticated
  using (is_admin() or "assignedTo" = auth.uid()::text)
  with check (is_admin() or "assignedTo" = auth.uid()::text);
create policy "leads delete" on public.leads
  for delete to authenticated
  using (is_admin());

-- Clients: admin-only, except staff may create one when converting a lead.
create policy "clients admin" on public.clients
  for all to authenticated using (is_admin()) with check (is_admin());
create policy "clients insert by staff" on public.clients
  for insert to authenticated with check (true);

-- Finance & projects: admin only.
create policy "projects admin" on public.projects
  for all to authenticated using (is_admin()) with check (is_admin());
create policy "payments admin" on public.payments
  for all to authenticated using (is_admin()) with check (is_admin());
create policy "investments admin" on public.investments
  for all to authenticated using (is_admin()) with check (is_admin());

-- Staff table: everyone can read their own profile; admin manages all.
create policy "staff select own or admin" on public.staff
  for select to authenticated
  using (id = auth.uid() or is_admin());
create policy "staff admin manage" on public.staff
  for all to authenticated using (is_admin()) with check (is_admin());
