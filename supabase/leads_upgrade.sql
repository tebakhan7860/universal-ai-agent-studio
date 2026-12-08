-- ============================================================================
-- Lead Management & 2-Way AI Channel Messaging Schema
-- ============================================================================

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  full_name text not null,
  phone text,
  email text,
  company text,
  requirement text,
  source text not null default 'Manual',
  stage text not null default 'New' check (stage in ('New', 'Contacted', 'Replied', 'Hot Lead', 'Follow-Up', 'Converted')),
  ai_paused boolean not null default false,
  follow_up_at timestamptz,
  last_contacted_at timestamptz,
  assigned_agent_id uuid references public.agents(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.lead_messages (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  direction text not null check (direction in ('outbound', 'inbound')),
  channel text not null default 'WhatsApp',
  content text not null,
  status text not null default 'sent',
  agent_id uuid references public.agents(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.leads enable row level security;
alter table public.lead_messages enable row level security;

drop policy if exists "Users can manage own leads" on public.leads;
create policy "Users can manage own leads"
  on public.leads for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can manage own lead messages" on public.lead_messages;
create policy "Users can manage own lead messages"
  on public.lead_messages for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
