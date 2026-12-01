-- CHS Management System - Supabase Postgres Schema
-- Run this in Supabase Dashboard -> SQL Editor

create table if not exists public.stock_items (
  id text primary key,
  name text not null,
  category text not null default 'HARDWARE',
  default_rate numeric not null default 0,
  image_url text not null default '',
  features jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.quotations (
  id text primary key,
  quotation_no text not null,
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.app_users (
  id text primary key,
  username text unique not null,
  name text not null,
  email text not null,
  role text not null,
  is_custom_role boolean not null default false,
  organization text not null default 'CHS IT Solutions',
  department text not null default 'IT Operations',
  assigned_modules jsonb not null default '["dashboard","quotations"]'::jsonb,
  password_hash text not null,
  created_at timestamptz not null default now()
);

-- Seed Master Admin account
insert into public.app_users (
  id, username, name, email, role, is_custom_role, organization, department, assigned_modules, password_hash, created_at
) values (
  'usr_admin_master',
  'Darshan262',
  'Darshan',
  'darshan@chs-itsolutions.com',
  'SUPER_ADMIN',
  false,
  'CHS IT Solutions',
  'Executive Management',
  '["dashboard","quotations","delivery","projects","inventory","users"]'::jsonb,
  '9663520153@Dk',
  '2026-11-10T22:50:00.000Z'
) on conflict (id) do nothing;

create table if not exists public.delivery_verifications (
  id text primary key,
  tracking_code text unique not null,
  status text not null default 'DISPATCHED',
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- shortcut: open anon policies for client-side app without Supabase Auth; upgrade to Supabase Auth + per-user RLS before public multi-tenant launch
grant usage on schema public to anon, authenticated;
grant all on table public.stock_items, public.quotations, public.app_users, public.delivery_verifications to anon, authenticated;

alter table public.stock_items enable row level security;
alter table public.quotations enable row level security;
alter table public.app_users enable row level security;
alter table public.delivery_verifications enable row level security;

drop policy if exists "Allow anon all stock_items" on public.stock_items;
create policy "Allow anon all stock_items" on public.stock_items for all to anon, authenticated using (true) with check (true);

drop policy if exists "Allow anon all quotations" on public.quotations;
create policy "Allow anon all quotations" on public.quotations for all to anon, authenticated using (true) with check (true);

drop policy if exists "Allow anon all app_users" on public.app_users;
create policy "Allow anon all app_users" on public.app_users for all to anon, authenticated using (true) with check (true);

drop policy if exists "Allow anon all delivery_verifications" on public.delivery_verifications;
create policy "Allow anon all delivery_verifications" on public.delivery_verifications for all to anon, authenticated using (true) with check (true);

