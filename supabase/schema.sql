-- ============================================================================
-- Universal BYOK + RAG AI Agent Studio — Supabase PostgreSQL + pgvector Schema
-- 100% Free-Tier Compatible with Strict Row-Level Security (RLS)
-- ============================================================================

-- 1. Enable required extensions
create extension if not exists "pgcrypto";
create extension if not exists "vector";

-- 2. Profiles table (linked 1:1 with Supabase Auth users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  company_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Encrypted Google Drive OAuth tokens (per-user, reusable across all agents)
create table if not exists public.google_oauth_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  google_email text,
  access_token_encrypted text not null,
  refresh_token_encrypted text,
  token_expiry timestamptz,
  scope text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Model Connections (BYOM: Gemini, Groq, OpenAI, OpenAI-Compatible)
create table if not exists public.model_connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null,
  provider text not null check (provider in ('gemini', 'groq', 'openai', 'openai_compatible')),
  model_name text not null,
  base_url text,
  api_key_encrypted text not null,
  api_key_last4 text,
  embedding_provider text not null default 'gemini' check (embedding_provider in ('gemini', 'openai')),
  embedding_model text not null default 'gemini-embedding-001',
  embedding_api_key_encrypted text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Database Connections (Default Supabase Free Tier pgvector OR BYOD PostgreSQL)
create table if not exists public.database_connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null,
  db_type text not null default 'supabase_default' check (db_type in ('supabase_default', 'custom_postgres')),
  connection_uri_encrypted text,
  ssl_mode text not null default 'require',
  vector_table_name text not null default 'memory_chunks',
  last_verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Department-Specific AI Agents
create table if not exists public.agents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  department text not null,
  role_summary text,
  system_instructions text not null,
  rules text,
  -- Conversational Style & Authenticity Engine
  tone_warmth integer not null default 78 check (tone_warmth between 1 and 100),
  tone_conciseness integer not null default 65 check (tone_conciseness between 1 and 100),
  tone_politeness integer not null default 88 check (tone_politeness between 1 and 100),
  enforce_grounding boolean not null default true,
  show_citations boolean not null default true,
  -- Connections
  model_connection_id uuid references public.model_connections(id) on delete set null,
  database_connection_id uuid references public.database_connections(id) on delete set null,
  status text not null default 'active' check (status in ('active', 'draft', 'paused')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. Connected Google Drive Memory Sources (Folders, Docs, Sheets, PDFs per agent)
create table if not exists public.memory_sources (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  agent_id uuid not null references public.agents(id) on delete cascade,
  provider text not null default 'google_drive',
  drive_item_id text not null,
  drive_item_name text not null,
  drive_item_type text not null check (drive_item_type in ('folder', 'document', 'spreadsheet', 'pdf', 'text', 'file')),
  mime_type text,
  web_view_link text,
  sync_status text not null default 'pending' check (sync_status in ('pending', 'syncing', 'synced', 'error')),
  sync_error text,
  file_count integer not null default 0,
  chunk_count integer not null default 0,
  last_synced_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (agent_id, drive_item_id)
);

-- 8. Vectorized Memory Chunks (768-dim works with gemini-embedding-001, gemini-embedding-2, and OpenAI text-embedding-3-small)
create table if not exists public.memory_chunks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  agent_id uuid not null references public.agents(id) on delete cascade,
  memory_source_id uuid not null references public.memory_sources(id) on delete cascade,
  source_file_id text not null,
  source_file_name text not null,
  source_file_url text,
  source_mime_type text,
  chunk_index integer not null,
  content text not null,
  token_estimate integer,
  metadata jsonb not null default '{}'::jsonb,
  embedding vector(768) not null,
  created_at timestamptz not null default now()
);

-- 9. Live Playground Chat History
create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  agent_id uuid not null references public.agents(id) on delete cascade,
  role text not null check (role in ('user', 'assistant', 'system')),
  content text not null,
  citations jsonb not null default '[]'::jsonb,
  model_used text,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- Indexes
-- ============================================================================

create index if not exists idx_agents_user_id on public.agents(user_id);
create index if not exists idx_agents_department on public.agents(user_id, department);
create index if not exists idx_model_connections_user_id on public.model_connections(user_id);
create index if not exists idx_database_connections_user_id on public.database_connections(user_id);
create index if not exists idx_memory_sources_agent_id on public.memory_sources(agent_id);
create index if not exists idx_memory_chunks_agent_id on public.memory_chunks(agent_id);
create index if not exists idx_memory_chunks_source_id on public.memory_chunks(memory_source_id);
create index if not exists idx_chat_messages_agent_created on public.chat_messages(agent_id, created_at asc);

-- HNSW cosine similarity index for fast semantic RAG retrieval
create index if not exists idx_memory_chunks_embedding_hnsw
  on public.memory_chunks
  using hnsw (embedding vector_cosine_ops);

-- ============================================================================
-- Automatic updated_at Trigger
-- ============================================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_google_oauth_tokens_updated_at on public.google_oauth_tokens;
create trigger trg_google_oauth_tokens_updated_at before update on public.google_oauth_tokens
  for each row execute function public.set_updated_at();

drop trigger if exists trg_model_connections_updated_at on public.model_connections;
create trigger trg_model_connections_updated_at before update on public.model_connections
  for each row execute function public.set_updated_at();

drop trigger if exists trg_database_connections_updated_at on public.database_connections;
create trigger trg_database_connections_updated_at before update on public.database_connections
  for each row execute function public.set_updated_at();

drop trigger if exists trg_agents_updated_at on public.agents;
create trigger trg_agents_updated_at before update on public.agents
  for each row execute function public.set_updated_at();

drop trigger if exists trg_memory_sources_updated_at on public.memory_sources;
create trigger trg_memory_sources_updated_at before update on public.memory_sources
  for each row execute function public.set_updated_at();

-- ============================================================================
-- Automatic Profile Creation on User Signup
-- ============================================================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================================
-- Row-Level Security (RLS) — Strict Multi-Tenant Isolation
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.google_oauth_tokens enable row level security;
alter table public.model_connections enable row level security;
alter table public.database_connections enable row level security;
alter table public.agents enable row level security;
alter table public.memory_sources enable row level security;
alter table public.memory_chunks enable row level security;
alter table public.chat_messages enable row level security;

-- Profiles policies
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile" on public.profiles
  for insert with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- Google OAuth tokens policies
drop policy if exists "Users manage own google tokens" on public.google_oauth_tokens;
create policy "Users manage own google tokens" on public.google_oauth_tokens
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Model connections policies
drop policy if exists "Users manage own model connections" on public.model_connections;
create policy "Users manage own model connections" on public.model_connections
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Database connections policies
drop policy if exists "Users manage own database connections" on public.database_connections;
create policy "Users manage own database connections" on public.database_connections
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Agents policies
drop policy if exists "Users manage own agents" on public.agents;
create policy "Users manage own agents" on public.agents
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Memory sources policies
drop policy if exists "Users manage own memory sources" on public.memory_sources;
create policy "Users manage own memory sources" on public.memory_sources
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Memory chunks policies
drop policy if exists "Users manage own memory chunks" on public.memory_chunks;
create policy "Users manage own memory chunks" on public.memory_chunks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Chat messages policies
drop policy if exists "Users manage own chat messages" on public.chat_messages;
create policy "Users manage own chat messages" on public.chat_messages
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ============================================================================
-- Semantic Vector Search RPC (RLS-Safe via security invoker + explicit auth.uid())
-- ============================================================================

create or replace function public.match_memory_chunks(
  p_agent_id uuid,
  p_query_embedding vector(768),
  p_match_threshold float default 0.25,
  p_match_count int default 6
)
returns table (
  id uuid,
  memory_source_id uuid,
  source_file_id text,
  source_file_name text,
  source_file_url text,
  chunk_index integer,
  content text,
  metadata jsonb,
  similarity float
)
language sql
stable
security invoker
set search_path = public
as $$
  select
    mc.id,
    mc.memory_source_id,
    mc.source_file_id,
    mc.source_file_name,
    mc.source_file_url,
    mc.chunk_index,
    mc.content,
    mc.metadata,
    1 - (mc.embedding <=> p_query_embedding) as similarity
  from public.memory_chunks mc
  where mc.agent_id = p_agent_id
    and mc.user_id = auth.uid()
    and 1 - (mc.embedding <=> p_query_embedding) >= p_match_threshold
  order by mc.embedding <=> p_query_embedding
  limit p_match_count;
$$;
