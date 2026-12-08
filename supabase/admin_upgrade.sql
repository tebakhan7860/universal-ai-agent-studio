-- ============================================================================
-- Universal BYOK + RAG AI Agent Studio — Dual-Panel Admin & Security Upgrade
-- Run this in your Supabase SQL Editor after supabase/schema.sql
-- ============================================================================

-- 1. Super Admin helper (strictly scoped to the configured admin email)
create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(lower(auth.jwt() ->> 'email') = 'tebakhantebakhan64@gmail.com', false);
$$;

-- 2. Extend public.profiles with role, plan_tier, status, and last_active_at
alter table public.profiles
  add column if not exists role text not null default 'user' check (role in ('user', 'admin')),
  add column if not exists plan_tier text not null default 'Free' check (plan_tier in ('Free', 'Pro')),
  add column if not exists status text not null default 'Active' check (status in ('Active', 'Suspended')),
  add column if not exists last_active_at timestamptz not null default now();

-- Ensure admin profile row has role = 'admin' if already registered
update public.profiles
set role = 'admin'
where lower(email) = 'tebakhantebakhan64@gmail.com';

-- Update signup trigger to assign admin role automatically if matching email
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data ->> 'avatar_url',
    case when lower(new.email) = 'tebakhantebakhan64@gmail.com' then 'admin' else 'user' end
  )
  on conflict (id) do nothing;

  insert into public.activity_logs (user_id, user_email, event_type, summary)
  values (
    new.id,
    new.email,
    'user_signup',
    'New workspace account registered'
  );

  return new;
end;
$$;

-- Allow Super Admin to view and manage all profiles
drop policy if exists "Super admin can view all profiles" on public.profiles;
create policy "Super admin can view all profiles" on public.profiles
  for select using (public.is_super_admin());

drop policy if exists "Super admin can update all profiles" on public.profiles;
create policy "Super admin can update all profiles" on public.profiles
  for update using (public.is_super_admin()) with check (public.is_super_admin());

-- 3. Platform Audit & Activity Logs (metadata only; never stores raw API keys or doc contents)
create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  user_email text,
  event_type text not null,
  summary text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_activity_logs_created on public.activity_logs(created_at desc);
create index if not exists idx_activity_logs_user on public.activity_logs(user_id);

alter table public.activity_logs enable row level security;

drop policy if exists "Users can insert own activity logs" on public.activity_logs;
create policy "Users can insert own activity logs" on public.activity_logs
  for insert with check (auth.uid() = user_id or public.is_super_admin());

drop policy if exists "Only super admin can read activity logs" on public.activity_logs;
create policy "Only super admin can read activity logs" on public.activity_logs
  for select using (public.is_super_admin());

-- 4. Global Announcements Banner
create table if not exists public.global_announcements (
  id uuid primary key default gen_random_uuid(),
  message text not null,
  variant text not null default 'info' check (variant in ('info', 'warning', 'success')),
  is_active boolean not null default true,
  created_by text,
  created_at timestamptz not null default now()
);

alter table public.global_announcements enable row level security;

drop policy if exists "Authenticated users can read active announcements" on public.global_announcements;
create policy "Authenticated users can read active announcements" on public.global_announcements
  for select using (auth.role() = 'authenticated' and (is_active = true or public.is_super_admin()));

drop policy if exists "Only super admin can manage announcements" on public.global_announcements;
create policy "Only super admin can manage announcements" on public.global_announcements
  for all using (public.is_super_admin()) with check (public.is_super_admin());

-- 5. Super Admin Aggregated KPI & User Overview RPC (never exposes encrypted secrets or doc chunks)
create or replace function public.admin_get_platform_overview()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_total_users bigint;
  v_active_agents bigint;
  v_synced_docs bigint;
  v_chats_24h bigint;
  v_chats_all bigint;
  v_users jsonb;
begin
  if not public.is_super_admin() then
    raise exception 'Forbidden: Super Admin access required';
  end if;

  select count(*) into v_total_users from public.profiles;
  select count(*) into v_active_agents from public.agents where status = 'active';
  select count(*) into v_synced_docs from public.memory_sources where sync_status = 'synced';
  select count(*) into v_chats_24h from public.chat_messages where created_at >= now() - interval '24 hours';
  select count(*) into v_chats_all from public.chat_messages;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', p.id,
        'email', p.email,
        'full_name', p.full_name,
        'company_name', p.company_name,
        'role', p.role,
        'plan_tier', p.plan_tier,
        'status', p.status,
        'created_at', p.created_at,
        'last_active_at', coalesce(
          (select max(cm.created_at) from public.chat_messages cm where cm.user_id = p.id),
          p.last_active_at,
          p.updated_at
        ),
        'agent_count', (select count(*) from public.agents a where a.user_id = p.id),
        'synced_docs_count', (
          select count(*) from public.memory_sources ms
          where ms.user_id = p.id and ms.sync_status = 'synced'
        ),
        'connected_providers', (
          select coalesce(array_agg(distinct mc.provider), array[]::text[])
          from public.model_connections mc
          where mc.user_id = p.id
        ),
        'drive_connected', exists(
          select 1 from public.google_oauth_tokens gt where gt.user_id = p.id
        )
      )
      order by p.created_at desc
    ),
    '[]'::jsonb
  )
  into v_users
  from public.profiles p;

  return jsonb_build_object(
    'kpis', jsonb_build_object(
      'total_users', v_total_users,
      'active_agents', v_active_agents,
      'synced_docs', v_synced_docs,
      'chats_24h', v_chats_24h,
      'chats_all_time', v_chats_all
    ),
    'users', v_users
  );
end;
$$;
