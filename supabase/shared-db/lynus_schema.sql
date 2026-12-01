-- =====================================================================
-- LYNUS RADAR — Instalação isolada no schema "lynus"
--
-- Seguro para rodar em um projeto Supabase compartilhado com outro
-- sistema (ex.: Localiza no schema "public"):
--   * NÃO cria, altera nem apaga nada no schema "public".
--   * NÃO mexe na tabela supabase_migrations.
--   * Usa trigger próprio "lynus_on_auth_user_created" com fallback seguro.
--
-- Como aplicar no Supabase (Dashboard → SQL Editor):
--   1. Cole e execute este arquivo inteiro.
--   2. Em Project Settings → Data API → Exposed schemas, adicione "lynus"
--      (ficando: public, graphql_public, lynus).
--   3. Em Authentication → URL Configuration → Redirect URLs, adicione
--      a URL do painel Lynus (ex.: http://localhost:5173/** e https://seu-painel.vercel.app/**).
-- =====================================================================

begin;

create schema if not exists lynus;
set local search_path to lynus, public, extensions;

-- ---------------------------------------------------------------------
-- Origem: 20261130000001_foundation.sql
-- ---------------------------------------------------------------------
-- =====================================================================
-- 0001 — Fundação: perfis, organizações, membros, convites, auditoria
-- =====================================================================

-- pgcrypto já instalado no Supabase (schema extensions/public)
create extension if not exists citext with schema extensions;

-- ---------------------------------------------------------------------
-- Tipos
-- ---------------------------------------------------------------------
create type lynus.org_role as enum ('owner', 'admin', 'manager', 'sales', 'designer', 'viewer');

-- ---------------------------------------------------------------------
-- Utilitários
-- ---------------------------------------------------------------------
create or replace function lynus.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- Perfis (complemento de auth.users)
-- ---------------------------------------------------------------------
create table lynus.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text check (char_length(full_name) <= 120),
  avatar_url  text check (char_length(avatar_url) <= 2048),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create trigger profiles_updated_at before update on lynus.profiles
  for each row execute function lynus.set_updated_at();

create or replace function lynus.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into lynus.profiles (id, full_name)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 120))
  on conflict (id) do nothing;
  return new;
exception when others then
  return new;
end;
$$;

drop trigger if exists lynus_on_auth_user_created on auth.users;
create trigger lynus_on_auth_user_created
  after insert on auth.users
  for each row execute function lynus.handle_new_user();

-- ---------------------------------------------------------------------
-- Organizações
-- ---------------------------------------------------------------------
create table lynus.organizations (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 2 and 120),
  slug        text not null unique check (slug ~ '^[a-z0-9](?:[a-z0-9-]{1,46}[a-z0-9])$'),
  settings    jsonb not null default '{}'::jsonb,
  created_by  uuid references auth.users (id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create trigger organizations_updated_at before update on lynus.organizations
  for each row execute function lynus.set_updated_at();

create table lynus.organization_members (
  organization_id uuid not null references lynus.organizations (id) on delete cascade,
  user_id         uuid not null references auth.users (id) on delete cascade,
  role            lynus.org_role not null default 'viewer',
  created_at      timestamptz not null default now(),
  primary key (organization_id, user_id)
);

create index organization_members_user_idx on lynus.organization_members (user_id);

create table lynus.organization_invitations (
  id              uuid primary key default gen_random_uuid(),
  organization_id uuid not null references lynus.organizations (id) on delete cascade,
  email           citext not null check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  role            lynus.org_role not null default 'sales' check (role <> 'owner'),
  token           text not null unique default encode(gen_random_bytes(24), 'hex'),
  invited_by      uuid references auth.users (id) on delete set null,
  expires_at      timestamptz not null default now() + interval '7 days',
  accepted_at     timestamptz,
  accepted_by     uuid references auth.users (id) on delete set null,
  created_at      timestamptz not null default now()
);

create unique index organization_invitations_pending_uq
  on lynus.organization_invitations (organization_id, email)
  where accepted_at is null;

-- ---------------------------------------------------------------------
-- Funções de autorização (usadas pelas políticas RLS)
-- ---------------------------------------------------------------------
create or replace function lynus.is_org_member(org uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from lynus.organization_members m
    where m.organization_id = org and m.user_id = auth.uid()
  );
$$;

create or replace function lynus.has_org_role(org uuid, roles lynus.org_role[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from lynus.organization_members m
    where m.organization_id = org and m.user_id = auth.uid() and m.role = any (roles)
  );
$$;

-- Atalho: pode escrever dados de negócio (todos menos viewer)
create or replace function lynus.can_write_org(org uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select lynus.has_org_role(org, array['owner','admin','manager','sales','designer']::lynus.org_role[]);
$$;

-- Usuário compartilha alguma organização com outro usuário (para ver perfis)
create or replace function lynus.shares_org_with(other uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from lynus.organization_members a
    join lynus.organization_members b on a.organization_id = b.organization_id
    where a.user_id = auth.uid() and b.user_id = other
  );
$$;

-- ---------------------------------------------------------------------
-- Proteção do último owner
-- ---------------------------------------------------------------------
create or replace function lynus.protect_last_owner()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  remaining int;
begin
  if (tg_op = 'DELETE' and old.role = 'owner')
     or (tg_op = 'UPDATE' and old.role = 'owner' and new.role <> 'owner') then
    -- exclusão em cascata da organização inteira é permitida
    if not exists (select 1 from lynus.organizations o where o.id = old.organization_id) then
      return coalesce(new, old);
    end if;
    select count(*) into remaining
    from lynus.organization_members
    where organization_id = old.organization_id and role = 'owner' and user_id <> old.user_id;
    if remaining = 0 then
      raise exception 'A organização precisa ter ao menos um owner' using errcode = 'P0001';
    end if;
  end if;
  return coalesce(new, old);
end;
$$;

create trigger organization_members_protect_owner
  before update or delete on lynus.organization_members
  for each row execute function lynus.protect_last_owner();

-- Somente owners podem conceder/retirar o papel owner
create or replace function lynus.guard_owner_role_changes()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    return new; -- service role / migrações
  end if;
  -- primeiro membro de uma organização recém-criada (create_organization)
  if tg_op = 'INSERT' and not exists (
    select 1 from lynus.organization_members where organization_id = new.organization_id
  ) then
    return new;
  end if;
  if (new.role = 'owner' or (tg_op = 'UPDATE' and old.role = 'owner'))
     and not lynus.has_org_role(new.organization_id, array['owner']::lynus.org_role[]) then
    raise exception 'Apenas owners podem alterar o papel owner' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger organization_members_guard_owner
  before insert or update on lynus.organization_members
  for each row execute function lynus.guard_owner_role_changes();

-- ---------------------------------------------------------------------
-- RPC: criar organização (cria e torna o usuário owner)
-- ---------------------------------------------------------------------
create or replace function lynus.create_organization(p_name text, p_slug text)
returns lynus.organizations
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  org lynus.organizations;
begin
  if uid is null then
    raise exception 'Não autenticado' using errcode = '42501';
  end if;
  if (select count(*) from lynus.organization_members where user_id = uid and role = 'owner') >= 10 then
    raise exception 'Limite de organizações atingido' using errcode = 'P0001';
  end if;

  insert into lynus.organizations (name, slug, created_by)
  values (btrim(p_name), lower(btrim(p_slug)), uid)
  returning * into org;

  insert into lynus.organization_members (organization_id, user_id, role)
  values (org.id, uid, 'owner');

  return org;
end;
$$;

-- ---------------------------------------------------------------------
-- RPC: aceitar convite
-- ---------------------------------------------------------------------
create or replace function lynus.accept_invitation(p_token text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  user_email text;
  inv lynus.organization_invitations;
begin
  if uid is null then
    raise exception 'Não autenticado' using errcode = '42501';
  end if;

  select * into inv from lynus.organization_invitations
  where token = p_token
  for update;

  if inv.id is null or inv.accepted_at is not null or inv.expires_at < now() then
    raise exception 'Convite inválido ou expirado' using errcode = 'P0001';
  end if;

  select email into user_email from auth.users where id = uid;
  if lower(user_email) <> lower(inv.email::text) then
    raise exception 'Este convite foi enviado para outro e-mail' using errcode = '42501';
  end if;

  insert into lynus.organization_members (organization_id, user_id, role)
  values (inv.organization_id, uid, inv.role)
  on conflict (organization_id, user_id) do nothing;

  update lynus.organization_invitations
     set accepted_at = now(), accepted_by = uid
   where id = inv.id;

  return inv.organization_id;
end;
$$;

-- Prévia pública mínima de um convite (nome da org), sem expor dados
create or replace function lynus.get_invitation_preview(p_token text)
returns table (organization_name text, email text, role lynus.org_role, expired boolean, accepted boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select o.name, i.email::text, i.role, i.expires_at < now(), i.accepted_at is not null
  from lynus.organization_invitations i
  join lynus.organizations o on o.id = i.organization_id
  where i.token = p_token;
$$;

-- ---------------------------------------------------------------------
-- Auditoria
-- ---------------------------------------------------------------------
create table lynus.audit_logs (
  id              bigint generated always as identity primary key,
  organization_id uuid references lynus.organizations (id) on delete cascade,
  actor_id        uuid,
  action          text not null,
  table_name      text not null,
  record_id       text,
  old_data        jsonb,
  new_data        jsonb,
  created_at      timestamptz not null default now()
);

create index audit_logs_org_created_idx on lynus.audit_logs (organization_id, created_at desc);
create index audit_logs_record_idx on lynus.audit_logs (table_name, record_id);

create or replace function lynus.audit_row_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  org uuid;
  rec_id text;
  old_j jsonb := case when tg_op in ('UPDATE','DELETE') then to_jsonb(old) end;
  new_j jsonb := case when tg_op in ('INSERT','UPDATE') then to_jsonb(new) end;
begin
  if tg_op = 'UPDATE' and old_j = new_j then
    return new;
  end if;

  org := coalesce(
    (coalesce(new_j, old_j) ->> 'organization_id')::uuid,
    case when tg_table_name = 'organizations' then (coalesce(new_j, old_j) ->> 'id')::uuid end
  );
  rec_id := coalesce(new_j, old_j) ->> 'id';

  -- se a organização foi excluída, não há onde registrar
  if org is not null and not exists (select 1 from lynus.organizations where id = org) then
    return coalesce(new, old);
  end if;

  insert into lynus.audit_logs (organization_id, actor_id, action, table_name, record_id, old_data, new_data)
  values (org, auth.uid(), lower(tg_op), tg_table_name, rec_id, old_j, new_j);

  return coalesce(new, old);
end;
$$;

create trigger audit_organizations after insert or update or delete on lynus.organizations
  for each row execute function lynus.audit_row_change();
create trigger audit_organization_members after insert or update or delete on lynus.organization_members
  for each row execute function lynus.audit_row_change();
create trigger audit_organization_invitations after insert or update or delete on lynus.organization_invitations
  for each row execute function lynus.audit_row_change();

-- ---------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------
alter table lynus.profiles enable row level security;
alter table lynus.organizations enable row level security;
alter table lynus.organization_members enable row level security;
alter table lynus.organization_invitations enable row level security;
alter table lynus.audit_logs enable row level security;

-- profiles
create policy profiles_select on lynus.profiles for select to authenticated
  using (id = auth.uid() or lynus.shares_org_with(id));
create policy profiles_update on lynus.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- organizations (criação apenas via RPC create_organization)
create policy organizations_select on lynus.organizations for select to authenticated
  using (lynus.is_org_member(id));
create policy organizations_update on lynus.organizations for update to authenticated
  using (lynus.has_org_role(id, array['owner','admin']::lynus.org_role[]))
  with check (lynus.has_org_role(id, array['owner','admin']::lynus.org_role[]));
create policy organizations_delete on lynus.organizations for delete to authenticated
  using (lynus.has_org_role(id, array['owner']::lynus.org_role[]));

-- organization_members (entrada apenas via RPC; admins gerenciam papéis)
create policy members_select on lynus.organization_members for select to authenticated
  using (lynus.is_org_member(organization_id));
create policy members_update on lynus.organization_members for update to authenticated
  using (lynus.has_org_role(organization_id, array['owner','admin']::lynus.org_role[]))
  with check (lynus.has_org_role(organization_id, array['owner','admin']::lynus.org_role[]));
create policy members_delete on lynus.organization_members for delete to authenticated
  using (
    user_id = auth.uid()  -- sair da organização
    or lynus.has_org_role(organization_id, array['owner','admin']::lynus.org_role[])
  );

-- organization_invitations
create policy invitations_select on lynus.organization_invitations for select to authenticated
  using (lynus.has_org_role(organization_id, array['owner','admin']::lynus.org_role[]));
create policy invitations_insert on lynus.organization_invitations for insert to authenticated
  with check (
    lynus.has_org_role(organization_id, array['owner','admin']::lynus.org_role[])
    and invited_by = auth.uid()
  );
create policy invitations_delete on lynus.organization_invitations for delete to authenticated
  using (lynus.has_org_role(organization_id, array['owner','admin']::lynus.org_role[]));

-- audit_logs: somente leitura para owner/admin; escrita apenas por trigger
create policy audit_select on lynus.audit_logs for select to authenticated
  using (organization_id is not null and lynus.has_org_role(organization_id, array['owner','admin']::lynus.org_role[]));

-- Funções RPC expostas apenas a usuários autenticados
revoke execute on function lynus.create_organization(text, text) from public, anon;
revoke execute on function lynus.accept_invitation(text) from public, anon;
grant execute on function lynus.create_organization(text, text) to authenticated;
grant execute on function lynus.accept_invitation(text) to authenticated;
grant execute on function lynus.get_invitation_preview(text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- Origem: 20261130000002_business_schema.sql
-- ---------------------------------------------------------------------
-- =====================================================================
-- 0002 — Esquema de negócio: prospecção, pesquisa, sites, publicação,
--        comercial e financeiro. Todas as tabelas isoladas por organização.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Tipos
-- ---------------------------------------------------------------------
create type lynus.website_status as enum ('unknown', 'has_site', 'site_offline', 'no_site_found', 'limited_presence');
create type lynus.data_confidence as enum ('confirmed', 'unconfirmed', 'not_found');
create type lynus.job_status as enum ('pending', 'running', 'completed', 'failed', 'cancelled');
create type lynus.source_type as enum ('google_places', 'website', 'instagram', 'facebook', 'directory', 'search_engine', 'manual', 'customer_provided', 'other');
create type lynus.lead_stage as enum (
  'found', 'analyzed', 'demo_created', 'contact_prepared', 'message_sent',
  'replied', 'interested', 'proposal_sent', 'negotiation', 'won', 'lost'
);
create type lynus.site_status as enum ('draft', 'generating', 'review', 'approved', 'published', 'suspended', 'archived');
create type lynus.domain_status as enum ('pending_verification', 'verifying', 'active', 'failed', 'removed');
create type lynus.deployment_status as enum ('queued', 'building', 'live', 'failed', 'superseded', 'unpublished');
create type lynus.media_source as enum ('upload', 'company_provided', 'stock_licensed', 'ai_generated', 'public_reference');
create type lynus.message_channel as enum ('whatsapp', 'email', 'instagram');
create type lynus.message_direction as enum ('outbound', 'inbound');
create type lynus.message_status as enum ('draft', 'pending_approval', 'approved', 'queued', 'sent', 'delivered', 'read', 'failed', 'cancelled', 'received');
create type lynus.campaign_status as enum ('draft', 'active', 'paused', 'finished');
create type lynus.proposal_status as enum ('draft', 'sent', 'accepted', 'rejected', 'expired');
create type lynus.customer_status as enum ('active', 'inactive', 'churned');
create type lynus.contract_status as enum ('draft', 'active', 'ended', 'cancelled');
create type lynus.subscription_status as enum ('trialing', 'active', 'past_due', 'suspended', 'canceled');
create type lynus.payment_kind as enum ('setup', 'recurring', 'domain', 'custom_project', 'other');
create type lynus.payment_status as enum ('pending', 'paid', 'overdue', 'refunded', 'canceled', 'failed');
create type lynus.expense_category as enum ('ai', 'infrastructure', 'domain', 'maps_api', 'messaging', 'payment_fees', 'marketing', 'other');
create type lynus.opportunity_status as enum ('hypothesis', 'validating', 'validated', 'proposal', 'won', 'discarded');
create type lynus.activity_type as enum ('note', 'call', 'email', 'whatsapp', 'meeting', 'stage_change', 'system');

-- ---------------------------------------------------------------------
-- Nichos (globais quando organization_id é null)
-- ---------------------------------------------------------------------
create table lynus.niches (
  id                   uuid primary key default gen_random_uuid(),
  organization_id      uuid references lynus.organizations (id) on delete cascade,
  slug                 text not null check (slug ~ '^[a-z0-9-]{2,60}$'),
  name                 text not null check (char_length(name) <= 80),
  google_place_types   text[] not null default '{}',
  search_keywords      text[] not null default '{}',
  design_guidelines    jsonb not null default '{}'::jsonb,
  suggested_systems    jsonb not null default '[]'::jsonb,
  is_active            boolean not null default true,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);
create unique index niches_global_slug_uq on lynus.niches (slug) where organization_id is null;
create unique index niches_org_slug_uq on lynus.niches (organization_id, slug) where organization_id is not null;

-- ---------------------------------------------------------------------
-- Radar de oportunidades
-- ---------------------------------------------------------------------
create table lynus.radar_searches (
  id                uuid primary key default gen_random_uuid(),
  organization_id   uuid not null references lynus.organizations (id) on delete cascade,
  niche_id          uuid references lynus.niches (id) on delete set null,
  params            jsonb not null,          -- país, estado, cidade, bairro, raio, termos
  status            lynus.job_status not null default 'pending',
  results_count     int not null default 0,
  new_companies     int not null default 0,
  api_calls         int not null default 0,
  estimated_cost_usd numeric(10,4) not null default 0,
  error             text,
  created_by        uuid references auth.users (id) on delete set null,
  started_at        timestamptz,
  finished_at       timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index radar_searches_org_idx on lynus.radar_searches (organization_id, created_at desc);

create table lynus.companies (
  id                   uuid primary key default gen_random_uuid(),
  organization_id      uuid not null references lynus.organizations (id) on delete cascade,
  niche_id             uuid references lynus.niches (id) on delete set null,
  radar_search_id      uuid references lynus.radar_searches (id) on delete set null,
  name                 text not null check (char_length(name) <= 200),
  legal_name           text,
  document             text,                 -- CNPJ quando confirmado
  google_place_id      text,
  dedupe_key           text not null,        -- nome normalizado + cidade/telefone
  street               text,
  number               text,
  neighborhood         text,
  city                 text,
  state                text,
  country              text not null default 'BR',
  postal_code          text,
  latitude             double precision,
  longitude            double precision,
  phone                text,
  whatsapp             text,
  email                citext,
  website_url          text,
  website_status       lynus.website_status not null default 'unknown',
  website_checked_at   timestamptz,
  instagram_url        text,
  facebook_url         text,
  google_maps_url      text,
  google_rating        numeric(2,1),
  google_reviews_count int,
  business_status      text,
  places_refreshed_at  timestamptz,          -- cache temporário (termos do Google)
  digital_presence_score smallint check (digital_presence_score between 0 and 100),
  created_by           uuid references auth.users (id) on delete set null,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);
create unique index companies_org_place_uq on lynus.companies (organization_id, google_place_id) where google_place_id is not null;
create unique index companies_org_dedupe_uq on lynus.companies (organization_id, dedupe_key);
create index companies_org_status_idx on lynus.companies (organization_id, website_status);
create index companies_org_city_idx on lynus.companies (organization_id, state, city);
create index companies_niche_idx on lynus.companies (niche_id);

-- ---------------------------------------------------------------------
-- Inteligência de pesquisa (dossiê com proveniência)
-- ---------------------------------------------------------------------
create table lynus.business_research (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references lynus.organizations (id) on delete cascade,
  company_id       uuid not null references lynus.companies (id) on delete cascade,
  status           lynus.job_status not null default 'pending',
  summary          text,
  error            text,
  created_by       uuid references auth.users (id) on delete set null,
  started_at       timestamptz,
  completed_at     timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index business_research_company_idx on lynus.business_research (company_id, created_at desc);

create table lynus.business_sources (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references lynus.organizations (id) on delete cascade,
  company_id       uuid not null references lynus.companies (id) on delete cascade,
  research_id      uuid references lynus.business_research (id) on delete set null,
  source_type      lynus.source_type not null,
  url              text,
  title            text,
  http_status      int,
  excerpt          text,
  fetched_at       timestamptz not null default now(),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index business_sources_company_idx on lynus.business_sources (company_id);

create table lynus.business_facts (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references lynus.organizations (id) on delete cascade,
  company_id       uuid not null references lynus.companies (id) on delete cascade,
  research_id      uuid references lynus.business_research (id) on delete set null,
  source_id        uuid references lynus.business_sources (id) on delete set null,
  field_key        text not null,           -- ex.: phone, address, service, differentiator
  value            jsonb not null,
  confidence       lynus.data_confidence not null default 'unconfirmed',
  collected_at     timestamptz not null default now(),
  verified_by      uuid references auth.users (id) on delete set null,
  verified_at      timestamptz,
  notes            text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint confirmed_requires_source check (confidence <> 'confirmed' or source_id is not null or verified_by is not null)
);
create index business_facts_company_idx on lynus.business_facts (company_id, field_key);

-- ---------------------------------------------------------------------
-- CRM: leads, atividades, tarefas
-- ---------------------------------------------------------------------
create table lynus.leads (
  id                  uuid primary key default gen_random_uuid(),
  organization_id     uuid not null references lynus.organizations (id) on delete cascade,
  company_id          uuid not null references lynus.companies (id) on delete cascade,
  stage               lynus.lead_stage not null default 'found',
  owner_id            uuid references auth.users (id) on delete set null,
  score               smallint check (score between 0 and 100),
  estimated_value_cents bigint check (estimated_value_cents >= 0),
  next_contact_at     timestamptz,
  lost_reason         text,
  stage_changed_at    timestamptz not null default now(),
  won_at              timestamptz,
  created_by          uuid references auth.users (id) on delete set null,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  unique (organization_id, company_id)
);
create index leads_org_stage_idx on lynus.leads (organization_id, stage);
create index leads_owner_idx on lynus.leads (owner_id);

create table lynus.lead_activities (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references lynus.organizations (id) on delete cascade,
  lead_id          uuid not null references lynus.leads (id) on delete cascade,
  type             lynus.activity_type not null,
  body             text,
  metadata         jsonb not null default '{}'::jsonb,
  created_by       uuid references auth.users (id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index lead_activities_lead_idx on lynus.lead_activities (lead_id, created_at desc);

create table lynus.tasks (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references lynus.organizations (id) on delete cascade,
  lead_id          uuid references lynus.leads (id) on delete cascade,
  title            text not null check (char_length(title) <= 200),
  description      text,
  due_at           timestamptz,
  completed_at     timestamptz,
  assigned_to      uuid references auth.users (id) on delete set null,
  created_by       uuid references auth.users (id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index tasks_org_due_idx on lynus.tasks (organization_id, due_at) where completed_at is null;

-- ---------------------------------------------------------------------
-- Sites gerados
-- ---------------------------------------------------------------------
create table lynus.generated_sites (
  id                    uuid primary key default gen_random_uuid(),
  organization_id       uuid not null references lynus.organizations (id) on delete cascade,
  company_id            uuid not null references lynus.companies (id) on delete cascade,
  niche_id              uuid references lynus.niches (id) on delete set null,
  name                  text not null,
  slug                  text not null unique check (slug ~ '^[a-z0-9](?:[a-z0-9-]{1,61}[a-z0-9])$'),
  status                lynus.site_status not null default 'draft',
  theme                 jsonb not null default '{}'::jsonb,   -- cores, fontes, raio, estilo
  layout_variant        text,
  seo                   jsonb not null default '{}'::jsonb,
  current_version_id    uuid,
  published_version_id  uuid,
  approved_by           uuid references auth.users (id) on delete set null,
  approved_at           timestamptz,
  published_at          timestamptz,
  suspended_at          timestamptz,
  created_by            uuid references auth.users (id) on delete set null,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),
  constraint publish_requires_approval check (status <> 'published' or approved_by is not null)
);
create index generated_sites_org_status_idx on lynus.generated_sites (organization_id, status);
create index generated_sites_company_idx on lynus.generated_sites (company_id);

create table lynus.site_pages (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references lynus.organizations (id) on delete cascade,
  site_id          uuid not null references lynus.generated_sites (id) on delete cascade,
  path             text not null check (path ~ '^/[a-z0-9/-]*$'),
  title            text not null,
  seo              jsonb not null default '{}'::jsonb,
  sort_order       int not null default 0,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  unique (site_id, path)
);

create table lynus.site_components (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references lynus.organizations (id) on delete cascade,
  page_id          uuid not null references lynus.site_pages (id) on delete cascade,
  type             text not null,          -- hero, services, gallery, testimonials, contact...
  variant          text not null default 'default',
  props            jsonb not null default '{}'::jsonb,
  sort_order       int not null default 0,
  is_visible       boolean not null default true,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index site_components_page_idx on lynus.site_components (page_id, sort_order);

create table lynus.site_versions (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references lynus.organizations (id) on delete cascade,
  site_id          uuid not null references lynus.generated_sites (id) on delete cascade,
  version_number   int not null,
  snapshot         jsonb not null,         -- tema + páginas + componentes
  note             text,
  created_by       uuid references auth.users (id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  unique (site_id, version_number)
);

alter table lynus.generated_sites
  add constraint generated_sites_current_version_fk foreign key (current_version_id) references lynus.site_versions (id) on delete set null,
  add constraint generated_sites_published_version_fk foreign key (published_version_id) references lynus.site_versions (id) on delete set null;

create table lynus.media_assets (
  id                    uuid primary key default gen_random_uuid(),
  organization_id       uuid not null references lynus.organizations (id) on delete cascade,
  company_id            uuid references lynus.companies (id) on delete cascade,
  site_id               uuid references lynus.generated_sites (id) on delete set null,
  storage_path          text not null,
  mime_type             text not null,
  width                 int,
  height                int,
  alt_text              text,
  source                lynus.media_source not null,
  source_url            text,
  license               text,
  license_url           text,
  attribution           text,
  is_real_company_photo boolean not null default false,
  usage_authorized      boolean not null default false,
  authorized_by         uuid references auth.users (id) on delete set null,
  created_by            uuid references auth.users (id) on delete set null,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),
  -- imagem de IA nunca pode ser marcada como foto real da empresa
  constraint ai_not_real_photo check (not (source = 'ai_generated' and is_real_company_photo)),
  -- referência pública só pode ser usada com autorização registrada
  constraint public_reference_needs_auth check (source <> 'public_reference' or not usage_authorized or authorized_by is not null)
);
create index media_assets_company_idx on lynus.media_assets (company_id);
create index media_assets_site_idx on lynus.media_assets (site_id);

-- ---------------------------------------------------------------------
-- Publicação
-- ---------------------------------------------------------------------
create table lynus.domains (
  id                      uuid primary key default gen_random_uuid(),
  organization_id         uuid not null references lynus.organizations (id) on delete cascade,
  site_id                 uuid not null references lynus.generated_sites (id) on delete cascade,
  hostname                citext not null unique check (hostname ~ '^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$'),
  is_primary              boolean not null default false,
  is_platform_subdomain   boolean not null default false,
  status                  lynus.domain_status not null default 'pending_verification',
  ssl_status              text,
  verification            jsonb not null default '{}'::jsonb,   -- registros DNS esperados
  cloudflare_hostname_id  text,
  verified_at             timestamptz,
  last_checked_at         timestamptz,
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);
create unique index domains_primary_uq on lynus.domains (site_id) where is_primary;

create table lynus.deployments (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references lynus.organizations (id) on delete cascade,
  site_id          uuid not null references lynus.generated_sites (id) on delete cascade,
  version_id       uuid references lynus.site_versions (id) on delete set null,
  status           lynus.deployment_status not null default 'queued',
  url              text,
  storage_prefix   text,
  error            text,
  created_by       uuid references auth.users (id) on delete set null,
  started_at       timestamptz,
  finished_at      timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index deployments_site_idx on lynus.deployments (site_id, created_at desc);

-- ---------------------------------------------------------------------
-- Prospecção comercial: campanhas, conversas, mensagens, opt-out
-- ---------------------------------------------------------------------
create table lynus.campaigns (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references lynus.organizations (id) on delete cascade,
  name             text not null,
  channel          lynus.message_channel not null,
  status           lynus.campaign_status not null default 'draft',
  daily_limit      int not null default 30 check (daily_limit between 1 and 1000),
  template         text,
  created_by       uuid references auth.users (id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create table lynus.conversations (
  id                  uuid primary key default gen_random_uuid(),
  organization_id     uuid not null references lynus.organizations (id) on delete cascade,
  lead_id             uuid references lynus.leads (id) on delete cascade,
  company_id          uuid references lynus.companies (id) on delete cascade,
  channel             lynus.message_channel not null,
  contact_value       text not null,       -- telefone E.164 ou e-mail normalizado
  external_thread_id  text,
  last_message_at     timestamptz,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create index conversations_lead_idx on lynus.conversations (lead_id);

create table lynus.messages (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references lynus.organizations (id) on delete cascade,
  conversation_id  uuid not null references lynus.conversations (id) on delete cascade,
  campaign_id      uuid references lynus.campaigns (id) on delete set null,
  lead_id          uuid references lynus.leads (id) on delete set null,
  channel          lynus.message_channel not null,
  direction        lynus.message_direction not null default 'outbound',
  subject          text,
  body             text not null check (char_length(body) <= 10000),
  status           lynus.message_status not null default 'draft',
  approved_by      uuid references auth.users (id) on delete set null,
  approved_at      timestamptz,
  sent_at          timestamptz,
  external_id      text,
  error            text,
  created_by       uuid references auth.users (id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint outbound_send_requires_approval check (
    direction = 'inbound'
    or status in ('draft', 'pending_approval', 'cancelled')
    or approved_by is not null
  )
);
create index messages_org_status_idx on lynus.messages (organization_id, status);
create index messages_org_sent_idx on lynus.messages (organization_id, sent_at) where sent_at is not null;
create index messages_conversation_idx on lynus.messages (conversation_id, created_at);

create table lynus.contact_opt_outs (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references lynus.organizations (id) on delete cascade,
  channel          lynus.message_channel not null,
  contact_value    text not null,
  reason           text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  unique (organization_id, channel, contact_value)
);

-- ---------------------------------------------------------------------
-- Inteligência comercial para sistemas (Módulo 9)
-- ---------------------------------------------------------------------
create table lynus.system_opportunities (
  id                    uuid primary key default gen_random_uuid(),
  organization_id       uuid not null references lynus.organizations (id) on delete cascade,
  company_id            uuid not null references lynus.companies (id) on delete cascade,
  lead_id               uuid references lynus.leads (id) on delete set null,
  title                 text not null,
  hypothesis            text not null,
  suggested_modules     text[] not null default '{}',
  estimated_value_cents bigint check (estimated_value_cents >= 0),
  status                lynus.opportunity_status not null default 'hypothesis',
  validation_notes      text,
  created_by            uuid references auth.users (id) on delete set null,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);
create index system_opportunities_org_idx on lynus.system_opportunities (organization_id, status);

-- ---------------------------------------------------------------------
-- Financeiro
-- ---------------------------------------------------------------------
create table lynus.plans (
  id                  uuid primary key default gen_random_uuid(),
  organization_id     uuid references lynus.organizations (id) on delete cascade,  -- null = plano padrão
  code                text not null check (code ~ '^[a-z0-9_]{2,40}$'),
  name                text not null,
  description         text,
  setup_price_cents   bigint not null check (setup_price_cents >= 0),
  monthly_price_cents bigint not null check (monthly_price_cents >= 0),
  includes_domain     boolean not null default false,
  features            jsonb not null default '[]'::jsonb,
  is_active           boolean not null default true,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create unique index plans_global_code_uq on lynus.plans (code) where organization_id is null;
create unique index plans_org_code_uq on lynus.plans (organization_id, code) where organization_id is not null;

create table lynus.customers (
  id                  uuid primary key default gen_random_uuid(),
  organization_id     uuid not null references lynus.organizations (id) on delete cascade,
  company_id          uuid references lynus.companies (id) on delete set null,
  lead_id             uuid references lynus.leads (id) on delete set null,
  name                text not null,
  document            text,             -- CPF/CNPJ
  email               citext,
  phone               text,
  billing_address     jsonb not null default '{}'::jsonb,
  external_billing_id text,             -- id no gateway (Asaas/Stripe)
  status              lynus.customer_status not null default 'active',
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create index customers_org_idx on lynus.customers (organization_id, status);

create table lynus.proposals (
  id                    uuid primary key default gen_random_uuid(),
  organization_id       uuid not null references lynus.organizations (id) on delete cascade,
  lead_id               uuid references lynus.leads (id) on delete set null,
  customer_id           uuid references lynus.customers (id) on delete set null,
  plan_id               uuid references lynus.plans (id) on delete set null,
  title                 text not null,
  items                 jsonb not null default '[]'::jsonb,
  setup_amount_cents    bigint not null default 0 check (setup_amount_cents >= 0),
  monthly_amount_cents  bigint not null default 0 check (monthly_amount_cents >= 0),
  status                lynus.proposal_status not null default 'draft',
  valid_until           date,
  sent_at               timestamptz,
  accepted_at           timestamptz,
  created_by            uuid references auth.users (id) on delete set null,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);
create index proposals_org_status_idx on lynus.proposals (organization_id, status);

create table lynus.contracts (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references lynus.organizations (id) on delete cascade,
  customer_id      uuid not null references lynus.customers (id) on delete cascade,
  proposal_id      uuid references lynus.proposals (id) on delete set null,
  status           lynus.contract_status not null default 'draft',
  starts_on        date,
  ends_on          date,
  file_path        text,
  signed_at        timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create table lynus.subscriptions (
  id                    uuid primary key default gen_random_uuid(),
  organization_id       uuid not null references lynus.organizations (id) on delete cascade,
  customer_id           uuid not null references lynus.customers (id) on delete cascade,
  plan_id               uuid references lynus.plans (id) on delete set null,
  site_id               uuid references lynus.generated_sites (id) on delete set null,
  status                lynus.subscription_status not null default 'active',
  monthly_amount_cents  bigint not null check (monthly_amount_cents >= 0),
  started_on            date not null default current_date,
  current_period_end    date,
  canceled_at           timestamptz,
  external_id           text,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);
create index subscriptions_org_status_idx on lynus.subscriptions (organization_id, status);

create table lynus.payments (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references lynus.organizations (id) on delete cascade,
  customer_id      uuid not null references lynus.customers (id) on delete cascade,
  subscription_id  uuid references lynus.subscriptions (id) on delete set null,
  kind             lynus.payment_kind not null,
  amount_cents     bigint not null check (amount_cents >= 0),
  status           lynus.payment_status not null default 'pending',
  due_date         date not null,
  paid_at          timestamptz,
  method           text,                -- pix, boleto, cartao
  fee_cents        bigint not null default 0 check (fee_cents >= 0),
  external_id      text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index payments_org_status_idx on lynus.payments (organization_id, status, due_date);
create index payments_org_paid_idx on lynus.payments (organization_id, paid_at) where status = 'paid';
create unique index payments_external_uq on lynus.payments (organization_id, external_id) where external_id is not null;

create table lynus.expenses (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references lynus.organizations (id) on delete cascade,
  category         lynus.expense_category not null,
  description      text not null,
  vendor           text,
  amount_cents     bigint not null check (amount_cents >= 0),
  currency         char(3) not null default 'BRL',
  incurred_on      date not null default current_date,
  customer_id      uuid references lynus.customers (id) on delete set null,
  site_id          uuid references lynus.generated_sites (id) on delete set null,
  created_by       uuid references auth.users (id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index expenses_org_date_idx on lynus.expenses (organization_id, incurred_on);

create table lynus.ai_usage (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references lynus.organizations (id) on delete cascade,
  provider         text not null check (provider in ('anthropic', 'openai', 'google')),
  model            text not null,
  feature          text not null,      -- research, site_generation, copy, message, image...
  input_tokens     int not null default 0,
  output_tokens    int not null default 0,
  units            int not null default 0,       -- imagens, chamadas
  cost_usd         numeric(12,6) not null default 0,
  company_id       uuid references lynus.companies (id) on delete set null,
  site_id          uuid references lynus.generated_sites (id) on delete set null,
  created_by       uuid references auth.users (id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index ai_usage_org_created_idx on lynus.ai_usage (organization_id, created_at);

-- ---------------------------------------------------------------------
-- Triggers updated_at, auditoria e RLS padrão para tabelas da organização
-- ---------------------------------------------------------------------
do $$
declare
  t text;
  org_tables text[] := array[
    'radar_searches','companies','business_research','business_sources','business_facts',
    'leads','lead_activities','tasks','generated_sites','site_pages','site_components','site_versions',
    'media_assets','domains','deployments','campaigns','conversations','messages','contact_opt_outs',
    'system_opportunities','customers','proposals','contracts','subscriptions','payments','expenses','ai_usage'
  ];
  audited text[] := array[
    'companies','business_facts','leads','generated_sites','site_versions','media_assets','domains',
    'deployments','campaigns','messages','contact_opt_outs','proposals','customers','contracts',
    'subscriptions','payments','expenses','system_opportunities'
  ];
begin
  foreach t in array org_tables loop
    execute format('create trigger %I before update on lynus.%I for each row execute function lynus.set_updated_at()', t || '_updated_at', t);
    execute format('alter table lynus.%I enable row level security', t);
    execute format('create policy %I on lynus.%I for select to authenticated using (lynus.is_org_member(organization_id))', t || '_select', t);
    execute format('create policy %I on lynus.%I for insert to authenticated with check (lynus.can_write_org(organization_id))', t || '_insert', t);
    execute format('create policy %I on lynus.%I for update to authenticated using (lynus.can_write_org(organization_id)) with check (lynus.can_write_org(organization_id))', t || '_update', t);
    execute format('create policy %I on lynus.%I for delete to authenticated using (lynus.has_org_role(organization_id, array[''owner'',''admin'']::lynus.org_role[]))', t || '_delete', t);
  end loop;

  foreach t in array audited loop
    execute format('create trigger %I after insert or update or delete on lynus.%I for each row execute function lynus.audit_row_change()', 'audit_' || t, t);
  end loop;
end
$$;

-- Dados financeiros e de custo: escrita restrita a owner/admin/manager
do $$
declare
  t text;
begin
  foreach t in array array['customers','contracts','subscriptions','payments','expenses','ai_usage'] loop
    execute format('drop policy %I on lynus.%I', t || '_insert', t);
    execute format('drop policy %I on lynus.%I', t || '_update', t);
    execute format('create policy %I on lynus.%I for insert to authenticated with check (lynus.has_org_role(organization_id, array[''owner'',''admin'',''manager'']::lynus.org_role[]))', t || '_insert', t);
    execute format('create policy %I on lynus.%I for update to authenticated using (lynus.has_org_role(organization_id, array[''owner'',''admin'',''manager'']::lynus.org_role[])) with check (lynus.has_org_role(organization_id, array[''owner'',''admin'',''manager'']::lynus.org_role[]))', t || '_update', t);
  end loop;
end
$$;

-- Nichos e planos: globais legíveis por todos autenticados; os da organização seguem RLS padrão
create trigger niches_updated_at before update on lynus.niches for each row execute function lynus.set_updated_at();
create trigger plans_updated_at before update on lynus.plans for each row execute function lynus.set_updated_at();
alter table lynus.niches enable row level security;
alter table lynus.plans enable row level security;

create policy niches_select on lynus.niches for select to authenticated
  using (organization_id is null or lynus.is_org_member(organization_id));
create policy niches_insert on lynus.niches for insert to authenticated
  with check (organization_id is not null and lynus.has_org_role(organization_id, array['owner','admin','manager']::lynus.org_role[]));
create policy niches_update on lynus.niches for update to authenticated
  using (organization_id is not null and lynus.has_org_role(organization_id, array['owner','admin','manager']::lynus.org_role[]))
  with check (organization_id is not null and lynus.has_org_role(organization_id, array['owner','admin','manager']::lynus.org_role[]));
create policy niches_delete on lynus.niches for delete to authenticated
  using (organization_id is not null and lynus.has_org_role(organization_id, array['owner','admin']::lynus.org_role[]));

create policy plans_select on lynus.plans for select to authenticated
  using (organization_id is null or lynus.is_org_member(organization_id));
create policy plans_insert on lynus.plans for insert to authenticated
  with check (organization_id is not null and lynus.has_org_role(organization_id, array['owner','admin']::lynus.org_role[]));
create policy plans_update on lynus.plans for update to authenticated
  using (organization_id is not null and lynus.has_org_role(organization_id, array['owner','admin']::lynus.org_role[]))
  with check (organization_id is not null and lynus.has_org_role(organization_id, array['owner','admin']::lynus.org_role[]));
create policy plans_delete on lynus.plans for delete to authenticated
  using (organization_id is not null and lynus.has_org_role(organization_id, array['owner','admin']::lynus.org_role[]));

-- ---------------------------------------------------------------------
-- Integridade entre organizações: registros filhos devem pertencer à
-- mesma organização do registro pai (impede vincular dados de outro tenant)
-- ---------------------------------------------------------------------
create or replace function lynus.assert_same_org()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  parent_table text := tg_argv[0];
  fk_column text := tg_argv[1];
  parent_id uuid;
  parent_org uuid;
begin
  parent_id := (to_jsonb(new) ->> fk_column)::uuid;
  if parent_id is null then
    return new;
  end if;
  execute format('select organization_id from lynus.%I where id = $1', parent_table)
    into parent_org using parent_id;
  if parent_org is distinct from new.organization_id then
    raise exception 'Registro % pertence a outra organização', parent_table using errcode = '42501';
  end if;
  return new;
end;
$$;

do $$
declare
  r record;
begin
  for r in
    select * from (values
      ('business_research','companies','company_id'),
      ('business_sources','companies','company_id'),
      ('business_facts','companies','company_id'),
      ('leads','companies','company_id'),
      ('lead_activities','leads','lead_id'),
      ('tasks','leads','lead_id'),
      ('generated_sites','companies','company_id'),
      ('site_pages','generated_sites','site_id'),
      ('site_components','site_pages','page_id'),
      ('site_versions','generated_sites','site_id'),
      ('media_assets','companies','company_id'),
      ('media_assets','generated_sites','site_id'),
      ('domains','generated_sites','site_id'),
      ('deployments','generated_sites','site_id'),
      ('conversations','leads','lead_id'),
      ('conversations','companies','company_id'),
      ('messages','conversations','conversation_id'),
      ('messages','leads','lead_id'),
      ('messages','campaigns','campaign_id'),
      ('system_opportunities','companies','company_id'),
      ('customers','companies','company_id'),
      ('proposals','leads','lead_id'),
      ('proposals','customers','customer_id'),
      ('contracts','customers','customer_id'),
      ('subscriptions','customers','customer_id'),
      ('subscriptions','generated_sites','site_id'),
      ('payments','customers','customer_id'),
      ('payments','subscriptions','subscription_id'),
      ('expenses','customers','customer_id'),
      ('ai_usage','companies','company_id')
    ) as v(child, parent, fk)
  loop
    execute format(
      'create trigger %I before insert or update of %I, organization_id on lynus.%I for each row execute function lynus.assert_same_org(%L, %L)',
      r.child || '_' || r.fk || '_same_org', r.fk, r.child, r.parent, r.fk
    );
  end loop;
end
$$;

-- ---------------------------------------------------------------------
-- CRM: registrar mudanças de etapa automaticamente
-- ---------------------------------------------------------------------
create or replace function lynus.track_lead_stage()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.stage is distinct from old.stage then
    new.stage_changed_at := now();
    if new.stage = 'won' and new.won_at is null then
      new.won_at := now();
    end if;
    insert into lynus.lead_activities (organization_id, lead_id, type, body, metadata, created_by)
    values (new.organization_id, new.id, 'stage_change', null,
            jsonb_build_object('from', old.stage, 'to', new.stage), auth.uid());
  end if;
  return new;
end;
$$;

create trigger leads_track_stage before update of stage on lynus.leads
  for each row execute function lynus.track_lead_stage();

-- ---------------------------------------------------------------------
-- Mensagens: bloquear envio para contatos com opt-out
-- ---------------------------------------------------------------------
create or replace function lynus.block_opted_out_messages()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  contact text;
begin
  if new.direction = 'outbound' and new.status in ('approved', 'queued', 'sent') then
    select contact_value into contact from lynus.conversations where id = new.conversation_id;
    if exists (
      select 1 from lynus.contact_opt_outs o
      where o.organization_id = new.organization_id
        and o.channel = new.channel
        and o.contact_value = contact
    ) then
      raise exception 'Contato solicitou não receber mensagens por este canal (opt-out)' using errcode = 'P0001';
    end if;
  end if;
  return new;
end;
$$;

create trigger messages_block_opt_out before insert or update of status on lynus.messages
  for each row execute function lynus.block_opted_out_messages();

-- ---------------------------------------------------------------------
-- Origem: 20261130000003_dashboard_and_reference_data.sql
-- ---------------------------------------------------------------------
-- =====================================================================
-- 0003 — Métricas do dashboard + dados de referência (nichos e planos)
-- =====================================================================

-- Executa com os privilégios de quem chama (RLS aplicado) e ainda valida
-- explicitamente que o usuário é membro da organização.
create or replace function lynus.dashboard_metrics(p_org uuid, p_months int default 12)
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  result jsonb;
  month_start date := date_trunc('month', current_date)::date;
  months int := greatest(1, least(coalesce(p_months, 12), 36));
begin
  if not lynus.is_org_member(p_org) then
    raise exception 'Acesso negado' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'companies', (
      select jsonb_build_object(
        'total', count(*),
        'no_site_found', count(*) filter (where website_status = 'no_site_found'),
        'site_offline', count(*) filter (where website_status = 'site_offline'),
        'limited_presence', count(*) filter (where website_status = 'limited_presence'),
        'has_site', count(*) filter (where website_status = 'has_site'),
        'unknown', count(*) filter (where website_status = 'unknown')
      )
      from lynus.companies where organization_id = p_org
    ),
    'sites', (
      select jsonb_build_object(
        'generated', count(*) filter (where status <> 'archived'),
        'in_review', count(*) filter (where status in ('review', 'approved')),
        'published', count(*) filter (where status = 'published'),
        'suspended', count(*) filter (where status = 'suspended')
      )
      from lynus.generated_sites where organization_id = p_org
    ),
    'leads', (
      select jsonb_build_object(
        'open', count(*) filter (where stage not in ('won', 'lost')),
        'negotiating', count(*) filter (where stage in ('interested', 'proposal_sent', 'negotiation')),
        'won', count(*) filter (where stage = 'won'),
        'lost', count(*) filter (where stage = 'lost'),
        'by_stage', coalesce((
          select jsonb_object_agg(s.stage, s.n)
          from (select stage, count(*) n from lynus.leads where organization_id = p_org group by stage) s
        ), '{}'::jsonb)
      )
      from lynus.leads where organization_id = p_org
    ),
    'messages', (
      select jsonb_build_object(
        'sent', count(*) filter (where direction = 'outbound' and status in ('sent', 'delivered', 'read')),
        'pending_approval', count(*) filter (where status = 'pending_approval'),
        'received', count(*) filter (where direction = 'inbound')
      )
      from lynus.messages where organization_id = p_org
    ),
    'customers', (
      select jsonb_build_object(
        'active', count(*) filter (where status = 'active'),
        'total', count(*)
      )
      from lynus.customers where organization_id = p_org
    ),
    'finance', jsonb_build_object(
      'revenue_total_cents', (
        select coalesce(sum(amount_cents), 0) from lynus.payments
        where organization_id = p_org and status = 'paid'
      ),
      'revenue_month_cents', (
        select coalesce(sum(amount_cents), 0) from lynus.payments
        where organization_id = p_org and status = 'paid' and paid_at >= month_start
      ),
      'mrr_cents', (
        select coalesce(sum(monthly_amount_cents), 0) from lynus.subscriptions
        where organization_id = p_org and status in ('active', 'past_due')
      ),
      'overdue_cents', (
        select coalesce(sum(amount_cents), 0) from lynus.payments
        where organization_id = p_org and (status = 'overdue' or (status = 'pending' and due_date < current_date))
      ),
      'expenses_month_cents', (
        select coalesce(sum(amount_cents), 0) from lynus.expenses
        where organization_id = p_org and currency = 'BRL' and incurred_on >= month_start
      ),
      'ai_cost_month_usd', (
        select coalesce(sum(cost_usd), 0) from lynus.ai_usage
        where organization_id = p_org and created_at >= month_start
      )
    ),
    'monthly', (
      select coalesce(jsonb_agg(row_to_json(m) order by m.month), '[]'::jsonb)
      from (
        select
          to_char(gs.month, 'YYYY-MM') as month,
          (select coalesce(sum(amount_cents), 0) from lynus.payments p
            where p.organization_id = p_org and p.status = 'paid'
              and p.paid_at >= gs.month and p.paid_at < gs.month + interval '1 month') as revenue_cents,
          (select coalesce(sum(amount_cents), 0) from lynus.expenses e
            where e.organization_id = p_org and e.currency = 'BRL'
              and e.incurred_on >= gs.month and e.incurred_on < gs.month + interval '1 month') as expenses_cents,
          (select coalesce(sum(cost_usd), 0) from lynus.ai_usage a
            where a.organization_id = p_org
              and a.created_at >= gs.month and a.created_at < gs.month + interval '1 month') as ai_cost_usd,
          (select count(*) from lynus.companies c
            where c.organization_id = p_org
              and c.created_at >= gs.month and c.created_at < gs.month + interval '1 month') as companies_found,
          (select count(*) from lynus.leads l
            where l.organization_id = p_org and l.won_at >= gs.month and l.won_at < gs.month + interval '1 month') as customers_won
        from generate_series(
          (month_start - make_interval(months => months - 1))::timestamptz,
          month_start::timestamptz,
          interval '1 month'
        ) as gs(month)
      ) m
    ),
    'generated_at', now()
  ) into result;

  return result;
end;
$$;

revoke execute on function lynus.dashboard_metrics(uuid, int) from public, anon;
grant execute on function lynus.dashboard_metrics(uuid, int) to authenticated;

-- ---------------------------------------------------------------------
-- Plano inicial (preços definidos pela Lynus Tech)
-- ---------------------------------------------------------------------
insert into lynus.plans (code, name, description, setup_price_cents, monthly_price_cents, includes_domain, features)
values (
  'site_essencial',
  'Site Essencial',
  'Criação de site profissional com hospedagem e manutenção mensal. Domínio próprio cobrado à parte.',
  69700,
  7900,
  false,
  '["Site profissional responsivo","Hospedagem com SSL","Botão de WhatsApp","Formulário de contato","SEO técnico inicial","Manutenção mensal"]'::jsonb
);

-- ---------------------------------------------------------------------
-- Nichos de referência. Os tipos seguem a tabela de "Place Types" da
-- Google Places API (New). Os sistemas sugeridos são hipóteses comerciais.
-- ---------------------------------------------------------------------
insert into lynus.niches (slug, name, google_place_types, search_keywords, design_guidelines, suggested_systems) values
('oficinas', 'Oficinas mecânicas', '{car_repair}', '{oficina mecânica,auto center,funilaria}',
  '{"mood":"robusto, confiável","palette_hint":"grafite, laranja ou vermelho","sections":["hero","services","differentials","gallery","reviews_cta","location","contact"]}',
  '["Gestão de ordens de serviço","Controle de estoque de peças","Cadastro de veículos e histórico","Gestão financeira"]'),
('clinicas', 'Clínicas e consultórios', '{doctor,dentist,physiotherapist,medical_clinic}', '{clínica,consultório,odontologia}',
  '{"mood":"acolhedor, limpo, técnico","palette_hint":"azuis ou verdes suaves, muito branco","sections":["hero","specialties","team","structure","faq","location","contact"]}',
  '["Gestão de pacientes","Agendamento online","Controle financeiro","Prontuário simplificado"]'),
('imobiliarias', 'Imobiliárias', '{real_estate_agency}', '{imobiliária,corretor de imóveis}',
  '{"mood":"sofisticado, aspiracional","palette_hint":"neutros com dourado ou azul profundo","sections":["hero_search","featured","services","about","contact"]}',
  '["CRM imobiliário","Gestão de imóveis","Controle comercial e comissões"]'),
('restaurantes', 'Restaurantes', '{restaurant,meal_takeaway,meal_delivery}', '{restaurante,lanchonete,pizzaria}',
  '{"mood":"apetitoso, caloroso","palette_hint":"tons quentes, fotografia em destaque","sections":["hero","menu_highlights","ambience","hours","delivery","location"]}',
  '["PDV","Gestão de estoque","Controle financeiro","Cardápio digital"]'),
('transportadoras', 'Transportadoras', '{moving_company,storage}', '{transportadora,logística,fretes}',
  '{"mood":"eficiente, corporativo","palette_hint":"azul marinho, amarelo ou verde","sections":["hero","services","coverage","fleet","quote_form","contact"]}',
  '["Gestão de fretes","Rastreamento de entregas","Controle de frota"]'),
('construtoras', 'Construtoras', '{general_contractor}', '{construtora,engenharia,reformas}',
  '{"mood":"sólido, premium","palette_hint":"concreto, preto, acento amarelo ou terracota","sections":["hero","projects","services","process","about","contact"]}',
  '["Gestão de obras","Orçamentos","Controle de materiais"]'),
('contabilidades', 'Escritórios de contabilidade', '{accounting}', '{contabilidade,escritório contábil}',
  '{"mood":"confiável, organizado","palette_hint":"azul, verde-petróleo","sections":["hero","services","segments","process","faq","contact"]}',
  '["Portal do cliente","Gestão de documentos","Controle de obrigações"]'),
('academias', 'Academias', '{gym}', '{academia,crossfit,studio de pilates}',
  '{"mood":"energético","palette_hint":"escuro com acento vibrante","sections":["hero","modalities","plans_cta","structure","schedule","location"]}',
  '["Gestão de alunos e mensalidades","Controle de acesso","Agendamento de aulas"]'),
('saloes', 'Salões de beleza', '{beauty_salon,hair_salon,nail_salon}', '{salão de beleza,estética,manicure}',
  '{"mood":"elegante, delicado","palette_hint":"nude, rosé, preto","sections":["hero","services","gallery","team","booking_cta","location"]}',
  '["Agendamento online","Gestão de clientes","Controle de comissões"]'),
('barbearias', 'Barbearias', '{barber_shop}', '{barbearia}',
  '{"mood":"masculino, artesanal","palette_hint":"preto, madeira, cobre","sections":["hero","services","gallery","barbers","booking_cta","location"]}',
  '["Agendamento online","Planos de assinatura","Gestão financeira"]'),
('lojas', 'Lojas', '{store,clothing_store,furniture_store,hardware_store}', '{loja}',
  '{"mood":"varia por segmento","palette_hint":"derivada da identidade da loja","sections":["hero","categories","featured","about","location","contact"]}',
  '["Gestão de estoque","PDV","Catálogo online"]'),
('servicos', 'Prestadores de serviços', '{electrician,plumber,painter,roofing_contractor,locksmith}', '{eletricista,encanador,pintor,serralheria}',
  '{"mood":"direto, confiável","palette_hint":"cores fortes e contraste alto","sections":["hero","services","coverage","differentials","quote_form","contact"]}',
  '["Orçamentos e ordens de serviço","Agenda de atendimentos","Gestão financeira"]');

-- ---------------------------------------------------------------------
-- Origem: 20261201000001_radar.sql
-- ---------------------------------------------------------------------
-- =====================================================================
-- 0004 — Radar: nota de oportunidade, limite mensal de gasto com o
--        Google Places e apoio à listagem de empresas.
-- =====================================================================

alter table lynus.companies
  add column opportunity_score   smallint check (opportunity_score between 0 and 100),
  add column google_primary_type text;

create index companies_org_score_idx on lynus.companies (organization_id, opportunity_score desc nulls last);
create index companies_radar_search_idx on lynus.companies (radar_search_id);

-- ---------------------------------------------------------------------
-- Nota de oportunidade (0–100): quanto maior, melhor candidata a um site.
--   Situação do site ...... até 40  (sem site 40, fora do ar 35, só redes 30, não verificado 15, com site 0)
--   Movimento (avaliações)  até 25  (1–9: 8, 10–49: 15, 50–199: 20, 200+: 25)
--   Reputação (nota) ...... até 15  (≥4,5: 15, ≥4,0: 10, ≥3,5: 5)
--   Tem telefone .......... 10      (dá para contatar)
--   Em funcionamento ...... 10      (fechada temporária/definitivamente → nota 0)
-- ---------------------------------------------------------------------
create or replace function lynus.compute_opportunity_score(
  p_website_status lynus.website_status,
  p_rating numeric,
  p_reviews int,
  p_has_phone boolean,
  p_business_status text
) returns smallint
language sql
immutable
set search_path = ''
as $$
  select case
    when p_business_status in ('CLOSED_TEMPORARILY', 'CLOSED_PERMANENTLY') then 0
    else (
      case p_website_status
        when 'no_site_found' then 40
        when 'site_offline' then 35
        when 'limited_presence' then 30
        when 'unknown' then 15
        else 0
      end
      + case
          when coalesce(p_reviews, 0) >= 200 then 25
          when coalesce(p_reviews, 0) >= 50 then 20
          when coalesce(p_reviews, 0) >= 10 then 15
          when coalesce(p_reviews, 0) >= 1 then 8
          else 0
        end
      + case
          when p_rating >= 4.5 then 15
          when p_rating >= 4.0 then 10
          when p_rating >= 3.5 then 5
          else 0
        end
      + case when p_has_phone then 10 else 0 end
      + case when coalesce(p_business_status, 'OPERATIONAL') = 'OPERATIONAL' then 10 else 0 end
    )
  end::smallint
$$;

create or replace function lynus.set_company_opportunity_score()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.opportunity_score := lynus.compute_opportunity_score(
    new.website_status,
    new.google_rating,
    new.google_reviews_count,
    coalesce(nullif(trim(new.phone), ''), nullif(trim(new.whatsapp), '')) is not null,
    new.business_status
  );
  return new;
end;
$$;

create trigger companies_opportunity_score
  before insert or update on lynus.companies
  for each row execute function lynus.set_company_opportunity_score();

-- recalcula as empresas que já existirem
update lynus.companies set opportunity_score = null;

-- ---------------------------------------------------------------------
-- Gasto do Radar no mês. Limite em organizations.settings → radar.monthly_limit_usd
-- (padrão US$ 10). A Edge Function consulta isto antes de chamar o Google.
-- ---------------------------------------------------------------------
create or replace function lynus.radar_month_usage(p_org uuid)
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  month_start timestamptz := date_trunc('month', now());
  lim numeric;
begin
  if not lynus.is_org_member(p_org) then
    raise exception 'Acesso negado' using errcode = '42501';
  end if;

  select coalesce((settings -> 'radar' ->> 'monthly_limit_usd')::numeric, 10)
    into lim
    from lynus.organizations where id = p_org;

  return jsonb_build_object(
    'limit_usd', lim,
    'spent_usd', (
      select coalesce(sum(estimated_cost_usd), 0) from lynus.radar_searches
      where organization_id = p_org and created_at >= month_start
    ),
    'api_calls', (
      select coalesce(sum(api_calls), 0) from lynus.radar_searches
      where organization_id = p_org and created_at >= month_start
    ),
    'searches', (
      select count(*) from lynus.radar_searches
      where organization_id = p_org and created_at >= month_start
    )
  );
end;
$$;

revoke execute on function lynus.radar_month_usage(uuid) from public, anon;
grant execute on function lynus.radar_month_usage(uuid) to authenticated;

-- ---------------------------------------------------------------------
-- Origem: 20261201000002_sites.sql
-- ---------------------------------------------------------------------
-- =====================================================================
-- 0005 — Gerador de sites: criar site e salvar versões de forma atômica.
-- O documento (tema + seções) é montado pelo @lynus/site-kit no painel;
-- aqui ele é validado, versionado e materializado em páginas/componentes.
-- As funções são SECURITY DEFINER com verificação explícita de permissão,
-- porque substituir componentes exige apagar linhas (o RLS de delete é
-- restrito a owner/admin) e quem edita sites pode ser designer/comercial.
-- =====================================================================

create or replace function lynus.save_site_version(p_site uuid, p_doc jsonb, p_note text default null)
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_site record;
  v_num int;
  v_version uuid;
  v_page uuid;
  v_section jsonb;
  v_i int := 0;
begin
  if p_doc is null
     or jsonb_typeof(p_doc) <> 'object'
     or (p_doc ->> 'schema') is distinct from '1'
     or jsonb_typeof(p_doc -> 'theme') is distinct from 'object'
     or jsonb_typeof(p_doc -> 'sections') is distinct from 'array'
     or jsonb_array_length(p_doc -> 'sections') = 0
     or jsonb_array_length(p_doc -> 'sections') > 40 then
    raise exception 'Documento do site inválido' using errcode = '22023';
  end if;
  if pg_column_size(p_doc) > 400000 then
    raise exception 'Documento do site muito grande' using errcode = '22023';
  end if;

  select id, organization_id, status into v_site
    from lynus.generated_sites where id = p_site for update;
  if not found or not lynus.can_write_org(v_site.organization_id) then
    raise exception 'Site não encontrado ou sem permissão' using errcode = '42501';
  end if;
  if v_site.status = 'archived' then
    raise exception 'Site arquivado não pode ser editado' using errcode = 'P0001';
  end if;

  select coalesce(max(version_number), 0) + 1 into v_num from lynus.site_versions where site_id = p_site;
  insert into lynus.site_versions (organization_id, site_id, version_number, snapshot, note, created_by)
  values (v_site.organization_id, p_site, v_num, p_doc, left(p_note, 200), auth.uid())
  returning id into v_version;

  delete from lynus.site_pages where site_id = p_site;
  insert into lynus.site_pages (organization_id, site_id, path, title, seo, sort_order)
  values (v_site.organization_id, p_site, '/', coalesce(left(p_doc #>> '{seo,title}', 200), 'Início'), coalesce(p_doc -> 'seo', '{}'::jsonb), 0)
  returning id into v_page;

  for v_section in select value from jsonb_array_elements(p_doc -> 'sections') loop
    insert into lynus.site_components (organization_id, page_id, type, variant, props, sort_order, is_visible)
    values (
      v_site.organization_id, v_page,
      coalesce(v_section ->> 'type', 'unknown'),
      coalesce(v_section ->> 'variant', 'default'),
      coalesce(v_section -> 'props', '{}'::jsonb),
      v_i,
      coalesce((v_section ->> 'visible')::boolean, true)
    );
    v_i := v_i + 1;
  end loop;

  -- edição de um site aprovado volta para revisão; publicado continua no ar com a versão publicada
  update lynus.generated_sites
     set theme = p_doc -> 'theme',
         seo = coalesce(p_doc -> 'seo', '{}'::jsonb),
         layout_variant = p_doc #>> '{theme,preset}',
         current_version_id = v_version,
         status = case when status in ('draft', 'generating', 'approved') then 'review'::lynus.site_status else status end,
         approved_by = case when status = 'approved' then null else approved_by end,
         approved_at = case when status = 'approved' then null else approved_at end
   where id = p_site;

  return v_num;
end;
$$;

create or replace function lynus.create_generated_site(p_company uuid, p_slug text, p_doc jsonb)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_company record;
  v_base text;
  v_slug text;
  v_n int := 1;
  v_site uuid;
begin
  select id, organization_id, niche_id, name into v_company from lynus.companies where id = p_company;
  if not found or not lynus.can_write_org(v_company.organization_id) then
    raise exception 'Empresa não encontrada ou sem permissão' using errcode = '42501';
  end if;

  -- slug único na plataforma: base, base-2, base-3...
  v_base := left(regexp_replace(regexp_replace(lower(coalesce(p_slug, '')), '[^a-z0-9-]+', '-', 'g'), '(^-+|-+$)', '', 'g'), 50);
  if char_length(v_base) < 3 then
    v_base := 'site-' || left(replace(p_company::text, '-', ''), 8);
  end if;
  v_slug := v_base;
  while exists (select 1 from lynus.generated_sites where slug = v_slug) loop
    v_n := v_n + 1;
    v_slug := v_base || '-' || v_n;
  end loop;

  insert into lynus.generated_sites (organization_id, company_id, niche_id, name, slug, status, created_by)
  values (v_company.organization_id, v_company.id, v_company.niche_id, v_company.name, v_slug, 'generating', auth.uid())
  returning id into v_site;

  perform lynus.save_site_version(v_site, p_doc, 'Gerado automaticamente');
  return v_site;
end;
$$;

revoke execute on function lynus.save_site_version(uuid, jsonb, text) from public, anon;
revoke execute on function lynus.create_generated_site(uuid, text, jsonb) from public, anon;
grant execute on function lynus.save_site_version(uuid, jsonb, text) to authenticated;
grant execute on function lynus.create_generated_site(uuid, text, jsonb) to authenticated;

-- ---------------------------------------------------------------------
-- Origem: 20261201000003_site_layouts.sql
-- ---------------------------------------------------------------------
-- =====================================================================
-- 0006 — Layouts: layout_variant passa a guardar o layout visual do site
-- (aurora, editorial, brutal, suave, luxo, bloco), usado para não repetir.
-- =====================================================================

create or replace function lynus.save_site_version(p_site uuid, p_doc jsonb, p_note text default null)
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_site record;
  v_num int;
  v_version uuid;
  v_page uuid;
  v_section jsonb;
  v_i int := 0;
begin
  if p_doc is null
     or jsonb_typeof(p_doc) <> 'object'
     or (p_doc ->> 'schema') is distinct from '1'
     or jsonb_typeof(p_doc -> 'theme') is distinct from 'object'
     or jsonb_typeof(p_doc -> 'sections') is distinct from 'array'
     or jsonb_array_length(p_doc -> 'sections') = 0
     or jsonb_array_length(p_doc -> 'sections') > 40 then
    raise exception 'Documento do site inválido' using errcode = '22023';
  end if;
  if pg_column_size(p_doc) > 400000 then
    raise exception 'Documento do site muito grande' using errcode = '22023';
  end if;

  select id, organization_id, status into v_site
    from lynus.generated_sites where id = p_site for update;
  if not found or not lynus.can_write_org(v_site.organization_id) then
    raise exception 'Site não encontrado ou sem permissão' using errcode = '42501';
  end if;
  if v_site.status = 'archived' then
    raise exception 'Site arquivado não pode ser editado' using errcode = 'P0001';
  end if;

  select coalesce(max(version_number), 0) + 1 into v_num from lynus.site_versions where site_id = p_site;
  insert into lynus.site_versions (organization_id, site_id, version_number, snapshot, note, created_by)
  values (v_site.organization_id, p_site, v_num, p_doc, left(p_note, 200), auth.uid())
  returning id into v_version;

  delete from lynus.site_pages where site_id = p_site;
  insert into lynus.site_pages (organization_id, site_id, path, title, seo, sort_order)
  values (v_site.organization_id, p_site, '/', coalesce(left(p_doc #>> '{seo,title}', 200), 'Início'), coalesce(p_doc -> 'seo', '{}'::jsonb), 0)
  returning id into v_page;

  for v_section in select value from jsonb_array_elements(p_doc -> 'sections') loop
    insert into lynus.site_components (organization_id, page_id, type, variant, props, sort_order, is_visible)
    values (
      v_site.organization_id, v_page,
      coalesce(v_section ->> 'type', 'unknown'),
      coalesce(v_section ->> 'variant', 'default'),
      coalesce(v_section -> 'props', '{}'::jsonb),
      v_i,
      coalesce((v_section ->> 'visible')::boolean, true)
    );
    v_i := v_i + 1;
  end loop;

  -- edição de um site aprovado volta para revisão; publicado continua no ar com a versão publicada
  update lynus.generated_sites
     set theme = p_doc -> 'theme',
         seo = coalesce(p_doc -> 'seo', '{}'::jsonb),
         layout_variant = coalesce(p_doc #>> '{theme,layout}', 'aurora'),
         current_version_id = v_version,
         status = case when status in ('draft', 'generating', 'approved') then 'review'::lynus.site_status else status end,
         approved_by = case when status = 'approved' then null else approved_by end,
         approved_at = case when status = 'approved' then null else approved_at end
   where id = p_site;

  return v_num;
end;
$$;


update lynus.generated_sites s
   set layout_variant = coalesce(v.snapshot #>> '{theme,layout}', 'aurora')
  from lynus.site_versions v
 where v.id = s.current_version_id;

-- ---------------------------------------------------------------------
-- Origem: 20261201000004_public_site_preview.sql
-- ---------------------------------------------------------------------
-- =====================================================================
-- 0007 — Prévia pública de sites (/p/:slug) somente leitura para envio
-- no WhatsApp ao cliente (sem precisar de login).
-- =====================================================================

create or replace function lynus.get_public_site_preview(p_slug text)
returns table (
  slug text,
  name text,
  status lynus.site_status,
  snapshot jsonb
)
language sql
stable
security definer
set search_path = ''
as $$
  select s.slug, s.name, s.status, v.snapshot
  from lynus.generated_sites s
  join lynus.site_versions v
    on v.id = coalesce(
      case when s.status = 'published' then s.published_version_id end,
      s.current_version_id
    )
  where s.slug = lower(trim(coalesce(p_slug, '')))
    and s.status in ('review', 'approved', 'published')
  limit 1;
$$;

revoke all on function lynus.get_public_site_preview(text) from public;
grant execute on function lynus.get_public_site_preview(text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- Backfill de perfis para usuários já existentes em auth.users
-- ---------------------------------------------------------------------
insert into lynus.profiles (id, full_name)
select id, left(coalesce(raw_user_meta_data ->> 'full_name', ''), 120)
from auth.users
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- Permissões do schema "lynus" para PostgREST (RLS continua ativo em tudo)
-- ---------------------------------------------------------------------
grant usage on schema lynus to anon, authenticated, service_role;
grant select, insert, update, delete on all tables in schema lynus to authenticated;
grant all on all tables in schema lynus to service_role;
grant usage, select on all sequences in schema lynus to authenticated, service_role;

alter default privileges in schema lynus
  grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema lynus
  grant all on tables to service_role;
alter default privileges in schema lynus
  grant usage, select on sequences to authenticated, service_role;

-- Expõe o schema "lynus" na API do PostgREST (além do ajuste no Dashboard se necessário)
do $$
begin
  perform set_config('search_path', 'lynus, public, extensions', true);
end
$$;

commit;
