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
  "amcRenewalDate" text not null default '',  -- '' = no AMC contract tracked
  "createdAt" text not null default to_char(now(), 'YYYY-MM-DD')
);

alter table public.projects add column if not exists "amcRenewalDate" text not null default '';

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
  description text not null default '',
  "campaignId" text not null default ''  -- '' = not attributed to a campaign
);

alter table public.investments add column if not exists "campaignId" text not null default '';

-- ─── Campaigns ────────────────────────────────────────────────────────────────

create table if not exists public.campaigns (
  id          text primary key,
  name        text not null default '',
  platform    text not null default '',
  status      text not null default 'active',
  "startDate" text not null default '',
  "endDate"   text not null default '',
  notes       text not null default '',
  "createdAt" text not null default to_char(now(), 'YYYY-MM-DD')
);

alter table public.leads add column if not exists "campaignId" text not null default '';

-- ─── Meetings & Requirements ──────────────────────────────────────────────────

create table if not exists public.meetings (
  id                 text primary key,
  "leadId"           text not null default '',
  "projectId"        text not null default '',
  title              text not null default '',
  date               text not null default '',
  mode               text not null default 'video-call',
  "staffAttendees"   jsonb not null default '[]'::jsonb,
  "externalAttendees" text not null default '',
  "recordingUrl"     text not null default '',
  notes              text not null default '',
  "createdAt"        text not null default to_char(now(), 'YYYY-MM-DD')
);

create table if not exists public.requirements (
  id              text primary key,
  "leadId"        text not null default '',
  "projectId"     text not null default '',
  title           text not null default '',
  content         text not null default '',
  "versionNumber" int not null default 1,
  status          text not null default 'draft',
  "approvalToken" text not null default '',
  "clientNote"    text not null default '',
  "sentAt"        text not null default '',
  "respondedAt"   text not null default '',
  history         jsonb not null default '[]'::jsonb,  -- array of RequirementVersionSnapshot
  "createdAt"     text not null default to_char(now(), 'YYYY-MM-DD'),
  "updatedAt"     text not null default to_char(now(), 'YYYY-MM-DD')
);

-- ─── Quotations & Invoices ───────────────────────────────────────────────────

create table if not exists public.quotations (
  id               text primary key,
  "leadId"         text not null default '',
  "clientId"       text,
  "quoteNo"        text not null default '',
  items            jsonb not null default '[]'::jsonb,
  subtotal         bigint not null default 0,
  discount         bigint not null default 0,
  "gstRate"        numeric not null default 18,
  "gstAmount"      bigint not null default 0,
  total            bigint not null default 0,
  "validUntil"     text not null default '',
  status           text not null default 'draft',
  notes            text not null default '',
  terms            text not null default '',
  "acceptanceToken" text not null default '',
  "projectId"      text,
  "createdAt"      text not null default to_char(now(), 'YYYY-MM-DD'),
  "sentAt"         text not null default '',
  "respondedAt"    text not null default ''
);

create table if not exists public.invoices (
  id          text primary key,
  "projectId" text not null default '',
  "clientId"  text not null default '',
  "invoiceNo" text not null default '',
  type        text not null default 'tax-invoice',
  items       jsonb not null default '[]'::jsonb,
  subtotal    bigint not null default 0,
  discount    bigint not null default 0,
  "gstRate"   numeric not null default 18,
  "gstAmount" bigint not null default 0,
  total       bigint not null default 0,
  status      text not null default 'draft',
  "issuedDate" text not null default '',
  "dueDate"   text not null default '',
  notes       text not null default '',
  "createdAt" text not null default to_char(now(), 'YYYY-MM-DD')
);

alter table public.payments add column if not exists "invoiceId" text;

-- ─── Tasks ────────────────────────────────────────────────────────────────────

create table if not exists public.tasks (
  id               text primary key,
  "projectId"      text not null default '',
  title            text not null default '',
  description      text not null default '',
  assignee         text not null default '',  -- staff id, '' = unassigned
  priority         text not null default 'medium',
  status           text not null default 'todo',
  "estimatedHours" numeric not null default 0,
  "actualHours"    numeric not null default 0,
  deadline         text not null default '',
  dependencies     jsonb not null default '[]'::jsonb,  -- array of task ids
  comments         jsonb not null default '[]'::jsonb,  -- array of {id, authorId, authorName, text, createdAt}
  "createdAt"      text not null default to_char(now(), 'YYYY-MM-DD'),
  "updatedAt"      text not null default to_char(now(), 'YYYY-MM-DD')
);

-- Task status migration: the kanban now mirrors the real dev pipeline
-- (design→frontend→backend→api→internal-testing→uat→deployment) instead of a
-- generic todo/in-progress/in-review/done. Safe to re-run — once a row has
-- been remapped its old value no longer matches, so these become no-ops.
update public.tasks set status = 'design' where status = 'todo';
update public.tasks set status = 'backend' where status = 'in-progress';
update public.tasks set status = 'internal-testing' where status = 'in-review';
update public.tasks set status = 'deployment' where status = 'done';
alter table public.tasks alter column status set default 'design';

-- ─── Bugs ─────────────────────────────────────────────────────────────────────

create table if not exists public.bugs (
  id            text primary key,
  "projectId"   text not null default '',
  "taskId"      text not null default '',  -- '' = not linked to a task
  title         text not null default '',
  description   text not null default '',
  severity      text not null default 'medium',
  status        text not null default 'open',
  assignee      text not null default '',  -- staff id, '' = unassigned
  "reportedBy"  text not null default '',
  "createdAt"   text not null default to_char(now(), 'YYYY-MM-DD'),
  "resolvedAt"  text not null default ''
);

-- ─── Client Portal ───────────────────────────────────────────────────────────

create table if not exists public.deliverables (
  id            text primary key,
  "projectId"   text not null default '',
  title         text not null default '',
  description   text not null default '',
  "dueDate"     text not null default '',
  status        text not null default 'pending',
  "clientNote"  text not null default '',
  "submittedAt" text not null default '',
  "respondedAt" text not null default '',
  "createdAt"   text not null default to_char(now(), 'YYYY-MM-DD')
);

create table if not exists public.tickets (
  id          text primary key,
  "clientId"  text not null default '',
  "projectId" text not null default '',  -- '' = not tied to a specific project
  subject     text not null default '',
  description text not null default '',
  status      text not null default 'open',
  replies     jsonb not null default '[]'::jsonb,  -- array of {id, authorId, authorName, authorType, text, createdAt}
  "createdAt" text not null default to_char(now(), 'YYYY-MM-DD'),
  "updatedAt" text not null default to_char(now(), 'YYYY-MM-DD')
);

-- Each row maps 1:1 to a Supabase Auth user, parallel to `staff` below but
-- granting a /portal login (not /admin) scoped to one CRM Client.
create table if not exists public.client_users (
  id          uuid primary key,            -- auth.users id
  "clientId"  text not null default '',
  email       text not null default '',
  active      boolean not null default true,
  "createdAt" text not null default to_char(now(), 'YYYY-MM-DD')
);

-- ─── Staff system ────────────────────────────────────────────────────────────
-- Each row maps 1:1 to a Supabase Auth user.
-- role: 'admin' | 'sales-manager' | 'telecaller' | 'project-manager' | 'finance'
--     | 'developer' | 'designer' | 'qa' | 'devops'.

create table if not exists public.staff (
  id          uuid primary key,            -- auth.users id
  name        text not null default '',
  email       text not null default '',
  phone       text not null default '',
  role        text not null default 'telecaller',
  active      boolean not null default true,
  "createdAt" text not null default to_char(now(), 'YYYY-MM-DD')
);

-- Migration: the old binary role model only had 'staff' — map it onto the
-- closest new role (same scope: assigned leads only). Safe to re-run.
update public.staff set role = 'telecaller' where role = 'staff';
alter table public.staff alter column role set default 'telecaller';

-- Lead assignment: '' = unassigned (only admin sees it).
alter table public.leads add column if not exists "assignedTo" text not null default '';

-- Register the existing admin account (id from Supabase Auth).
insert into public.staff (id, name, email, role, active)
values ('08a34ece-c5cf-4b85-8a70-698de0fb6ac8', 'Admin', 'admin@shelfcure.com', 'admin', true)
on conflict (id) do nothing;

-- security definer so policies can call it without RLS recursion on staff.
create or replace function public.has_role(roles text[])
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.staff
    where id = auth.uid() and role = any(roles) and active
  );
$$;

-- Thin wrapper kept for readability where the check really is admin-only.
create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select has_role(array['admin']);
$$;

-- security definer client-portal analogue of has_role(): returns the calling
-- user's clientId, or null if they're not an active client_user (i.e. not a
-- portal login at all). Used by client-scoped RLS policies below.
create or replace function public.client_id_for_auth_user()
returns text
language sql stable security definer
set search_path = public
as $$
  select "clientId" from public.client_users where id = auth.uid() and active limit 1;
$$;

-- ─── Row Level Security ──────────────────────────────────────────────────────
-- Admin: full access to everything.
-- Telecaller: only leads assigned to them (read/create/update, no delete).
-- Other roles: scoped per module — see the capability matrix in
-- src/lib/admin/permissions.ts, which this section mirrors.
-- The anon key alone gets nothing.

alter table public.leads       enable row level security;
alter table public.clients     enable row level security;
alter table public.projects    enable row level security;
alter table public.payments    enable row level security;
alter table public.investments enable row level security;
alter table public.staff       enable row level security;
alter table public.quotations  enable row level security;
alter table public.invoices    enable row level security;
alter table public.tasks       enable row level security;
alter table public.campaigns   enable row level security;
alter table public.meetings     enable row level security;
alter table public.requirements enable row level security;
alter table public.bugs         enable row level security;
alter table public.deliverables enable row level security;
alter table public.tickets      enable row level security;
alter table public.client_users enable row level security;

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
drop policy if exists "clients rw" on public.clients;
drop policy if exists "clients read" on public.clients;
drop policy if exists "projects admin" on public.projects;
drop policy if exists "projects rw" on public.projects;
drop policy if exists "projects read finance" on public.projects;
drop policy if exists "payments admin" on public.payments;
drop policy if exists "payments rw" on public.payments;
drop policy if exists "investments admin" on public.investments;
drop policy if exists "investments rw" on public.investments;
drop policy if exists "staff select own or admin" on public.staff;
drop policy if exists "staff admin manage" on public.staff;
drop policy if exists "quotations admin" on public.quotations;
drop policy if exists "quotations rw" on public.quotations;
drop policy if exists "quotations read finance" on public.quotations;
drop policy if exists "invoices admin" on public.invoices;
drop policy if exists "invoices rw" on public.invoices;
drop policy if exists "invoices read pm" on public.invoices;
drop policy if exists "tasks pm admin" on public.tasks;
drop policy if exists "tasks assignee select" on public.tasks;
drop policy if exists "tasks delivery read" on public.tasks;
drop policy if exists "tasks assignee update" on public.tasks;
drop policy if exists "campaigns rw" on public.campaigns;
drop policy if exists "campaigns read finance" on public.campaigns;
drop policy if exists "meetings rw" on public.meetings;
drop policy if exists "requirements rw" on public.requirements;
drop policy if exists "bugs manage" on public.bugs;
drop policy if exists "bugs assignee select" on public.bugs;
drop policy if exists "bugs assignee update" on public.bugs;
drop policy if exists "projects client read" on public.projects;
drop policy if exists "invoices client read" on public.invoices;
drop policy if exists "deliverables manage" on public.deliverables;
drop policy if exists "deliverables client select" on public.deliverables;
drop policy if exists "deliverables client respond" on public.deliverables;
drop policy if exists "tickets manage" on public.tickets;
drop policy if exists "tickets client select" on public.tickets;
drop policy if exists "tickets client insert" on public.tickets;
drop policy if exists "tickets client reply" on public.tickets;
drop policy if exists "client_users admin manage" on public.client_users;
drop policy if exists "client_users select own" on public.client_users;

-- Leads: admin + sales-manager see/edit everything; telecaller only their
-- own assigned leads (same scope the old binary 'staff' role had).
create policy "leads select" on public.leads
  for select to authenticated
  using (has_role(array['admin', 'sales-manager']) or "assignedTo" = auth.uid()::text);
create policy "leads insert" on public.leads
  for insert to authenticated
  with check (has_role(array['admin', 'sales-manager']) or "assignedTo" = auth.uid()::text);
create policy "leads update" on public.leads
  for update to authenticated
  using (has_role(array['admin', 'sales-manager']) or "assignedTo" = auth.uid()::text)
  with check (has_role(array['admin', 'sales-manager']) or "assignedTo" = auth.uid()::text);
create policy "leads delete" on public.leads
  for delete to authenticated
  using (has_role(array['admin', 'sales-manager']));

-- Clients: admin + sales-manager manage; project-manager/finance read-only;
-- any authenticated staff may insert when converting a lead (telecaller flow).
create policy "clients rw" on public.clients
  for all to authenticated
  using (has_role(array['admin', 'sales-manager']))
  with check (has_role(array['admin', 'sales-manager']));
create policy "clients read" on public.clients
  for select to authenticated
  using (has_role(array['project-manager', 'finance']));
create policy "clients insert by staff" on public.clients
  for insert to authenticated with check (true);

-- Projects: admin + project-manager manage; finance read-only.
create policy "projects rw" on public.projects
  for all to authenticated
  using (has_role(array['admin', 'project-manager']))
  with check (has_role(array['admin', 'project-manager']));
create policy "projects read finance" on public.projects
  for select to authenticated
  using (has_role(array['finance']));
create policy "projects client read" on public.projects
  for select to authenticated
  using ("clientId" = client_id_for_auth_user());

-- Payments & investments: admin, finance and project-manager all manage —
-- these are logged from the project page during delivery as well as by Finance.
create policy "payments rw" on public.payments
  for all to authenticated
  using (has_role(array['admin', 'finance', 'project-manager']))
  with check (has_role(array['admin', 'finance', 'project-manager']));
create policy "investments rw" on public.investments
  for all to authenticated
  using (has_role(array['admin', 'finance', 'project-manager']))
  with check (has_role(array['admin', 'finance', 'project-manager']));

-- Staff table: everyone can read their own profile; admin + sales-manager read all.
create policy "staff select own or admin" on public.staff
  for select to authenticated
  using (id = auth.uid() or has_role(array['admin', 'sales-manager']));
create policy "staff admin manage" on public.staff
  for all to authenticated using (is_admin()) with check (is_admin());

-- Quotations: admin + sales-manager manage; finance read-only.
-- Client acceptance goes through the service-role-gated /api/quote/[token]
-- route, not direct table access.
create policy "quotations rw" on public.quotations
  for all to authenticated
  using (has_role(array['admin', 'sales-manager']))
  with check (has_role(array['admin', 'sales-manager']));
create policy "quotations read finance" on public.quotations
  for select to authenticated
  using (has_role(array['finance']));

-- Invoices: admin + finance manage; project-manager read-only.
create policy "invoices rw" on public.invoices
  for all to authenticated
  using (has_role(array['admin', 'finance']))
  with check (has_role(array['admin', 'finance']));
create policy "invoices read pm" on public.invoices
  for select to authenticated
  using (has_role(array['project-manager']));
create policy "invoices client read" on public.invoices
  for select to authenticated
  using ("clientId" = client_id_for_auth_user());

-- Tasks: admin + project-manager manage everything (create/assign/delete).
-- The 4 delivery roles can READ every task (needed to correctly evaluate
-- dependency-blocking on their own tasks even when the blocking task is
-- assigned to a teammate) but may only UPDATE their own assigned rows.
create policy "tasks pm admin" on public.tasks
  for all to authenticated
  using (has_role(array['admin', 'project-manager']))
  with check (has_role(array['admin', 'project-manager']));
create policy "tasks delivery read" on public.tasks
  for select to authenticated
  using (has_role(array['developer', 'designer', 'qa', 'devops']));
create policy "tasks assignee update" on public.tasks
  for update to authenticated
  using (assignee = auth.uid()::text)
  with check (assignee = auth.uid()::text);

-- Campaigns: admin + sales-manager manage; finance read-only (same shape as Quotations).
create policy "campaigns rw" on public.campaigns
  for all to authenticated
  using (has_role(array['admin', 'sales-manager']))
  with check (has_role(array['admin', 'sales-manager']));
create policy "campaigns read finance" on public.campaigns
  for select to authenticated
  using (has_role(array['finance']));

-- Meetings & Requirements: admin + sales-manager + project-manager manage —
-- both sales (pre-conversion) and delivery (post-conversion) log these.
create policy "meetings rw" on public.meetings
  for all to authenticated
  using (has_role(array['admin', 'sales-manager', 'project-manager']))
  with check (has_role(array['admin', 'sales-manager', 'project-manager']));
create policy "requirements rw" on public.requirements
  for all to authenticated
  using (has_role(array['admin', 'sales-manager', 'project-manager']))
  with check (has_role(array['admin', 'sales-manager', 'project-manager']));

-- Bugs: admin + project-manager + QA triage everything (the global /admin/bugs
-- page and the per-project embedded list). Developer/designer/devops have no
-- access to either of those pages — they only see and update their own
-- assigned bugs, via /admin/my-bugs.
create policy "bugs manage" on public.bugs
  for all to authenticated
  using (has_role(array['admin', 'project-manager', 'qa']))
  with check (has_role(array['admin', 'project-manager', 'qa']));
create policy "bugs assignee select" on public.bugs
  for select to authenticated
  using (assignee = auth.uid()::text);
create policy "bugs assignee update" on public.bugs
  for update to authenticated
  using (assignee = auth.uid()::text)
  with check (assignee = auth.uid()::text);

-- Deliverables: admin + project-manager manage everything (create/submit/
-- delete). A client can read their own project's deliverables and respond
-- (status/clientNote) — the portal UI, not RLS, limits which fields a client
-- actually sends in that update, same "RLS scopes rows, UX scopes fields"
-- approach already used for read-only staff roles elsewhere in this file.
create policy "deliverables manage" on public.deliverables
  for all to authenticated
  using (has_role(array['admin', 'project-manager']))
  with check (has_role(array['admin', 'project-manager']));
create policy "deliverables client select" on public.deliverables
  for select to authenticated
  using ("projectId" in (select id from public.projects where "clientId" = client_id_for_auth_user()));
create policy "deliverables client respond" on public.deliverables
  for update to authenticated
  using ("projectId" in (select id from public.projects where "clientId" = client_id_for_auth_user()))
  with check ("projectId" in (select id from public.projects where "clientId" = client_id_for_auth_user()));

-- Tickets: admin + project-manager + sales-manager triage everything (the
-- global /admin/tickets page). A client can read/raise/reply to only their
-- own tickets.
create policy "tickets manage" on public.tickets
  for all to authenticated
  using (has_role(array['admin', 'project-manager', 'sales-manager']))
  with check (has_role(array['admin', 'project-manager', 'sales-manager']));
create policy "tickets client select" on public.tickets
  for select to authenticated
  using ("clientId" = client_id_for_auth_user());
create policy "tickets client insert" on public.tickets
  for insert to authenticated
  with check ("clientId" = client_id_for_auth_user());
create policy "tickets client reply" on public.tickets
  for update to authenticated
  using ("clientId" = client_id_for_auth_user())
  with check ("clientId" = client_id_for_auth_user());

-- Client portal logins: admin + sales-manager manage (invite/reset/revoke);
-- a client user can read their own profile row (needed to resolve their
-- clientId client-side after signing in).
create policy "client_users admin manage" on public.client_users
  for all to authenticated
  using (has_role(array['admin', 'sales-manager']))
  with check (has_role(array['admin', 'sales-manager']));
create policy "client_users select own" on public.client_users
  for select to authenticated
  using (id = auth.uid());
