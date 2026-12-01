-- =====================================================================
-- 0002 — Esquema de negócio: prospecção, pesquisa, sites, publicação,
--        comercial e financeiro. Todas as tabelas isoladas por organização.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Tipos
-- ---------------------------------------------------------------------
create type public.website_status as enum ('unknown', 'has_site', 'site_offline', 'no_site_found', 'limited_presence');
create type public.data_confidence as enum ('confirmed', 'unconfirmed', 'not_found');
create type public.job_status as enum ('pending', 'running', 'completed', 'failed', 'cancelled');
create type public.source_type as enum ('google_places', 'website', 'instagram', 'facebook', 'directory', 'search_engine', 'manual', 'customer_provided', 'other');
create type public.lead_stage as enum (
  'found', 'analyzed', 'demo_created', 'contact_prepared', 'message_sent',
  'replied', 'interested', 'proposal_sent', 'negotiation', 'won', 'lost'
);
create type public.site_status as enum ('draft', 'generating', 'review', 'approved', 'published', 'suspended', 'archived');
create type public.domain_status as enum ('pending_verification', 'verifying', 'active', 'failed', 'removed');
create type public.deployment_status as enum ('queued', 'building', 'live', 'failed', 'superseded', 'unpublished');
create type public.media_source as enum ('upload', 'company_provided', 'stock_licensed', 'ai_generated', 'public_reference');
create type public.message_channel as enum ('whatsapp', 'email', 'instagram');
create type public.message_direction as enum ('outbound', 'inbound');
create type public.message_status as enum ('draft', 'pending_approval', 'approved', 'queued', 'sent', 'delivered', 'read', 'failed', 'cancelled', 'received');
create type public.campaign_status as enum ('draft', 'active', 'paused', 'finished');
create type public.proposal_status as enum ('draft', 'sent', 'accepted', 'rejected', 'expired');
create type public.customer_status as enum ('active', 'inactive', 'churned');
create type public.contract_status as enum ('draft', 'active', 'ended', 'cancelled');
create type public.subscription_status as enum ('trialing', 'active', 'past_due', 'suspended', 'canceled');
create type public.payment_kind as enum ('setup', 'recurring', 'domain', 'custom_project', 'other');
create type public.payment_status as enum ('pending', 'paid', 'overdue', 'refunded', 'canceled', 'failed');
create type public.expense_category as enum ('ai', 'infrastructure', 'domain', 'maps_api', 'messaging', 'payment_fees', 'marketing', 'other');
create type public.opportunity_status as enum ('hypothesis', 'validating', 'validated', 'proposal', 'won', 'discarded');
create type public.activity_type as enum ('note', 'call', 'email', 'whatsapp', 'meeting', 'stage_change', 'system');

-- ---------------------------------------------------------------------
-- Nichos (globais quando organization_id é null)
-- ---------------------------------------------------------------------
create table public.niches (
  id                   uuid primary key default gen_random_uuid(),
  organization_id      uuid references public.organizations (id) on delete cascade,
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
create unique index niches_global_slug_uq on public.niches (slug) where organization_id is null;
create unique index niches_org_slug_uq on public.niches (organization_id, slug) where organization_id is not null;

-- ---------------------------------------------------------------------
-- Radar de oportunidades
-- ---------------------------------------------------------------------
create table public.radar_searches (
  id                uuid primary key default gen_random_uuid(),
  organization_id   uuid not null references public.organizations (id) on delete cascade,
  niche_id          uuid references public.niches (id) on delete set null,
  params            jsonb not null,          -- país, estado, cidade, bairro, raio, termos
  status            public.job_status not null default 'pending',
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
create index radar_searches_org_idx on public.radar_searches (organization_id, created_at desc);

create table public.companies (
  id                   uuid primary key default gen_random_uuid(),
  organization_id      uuid not null references public.organizations (id) on delete cascade,
  niche_id             uuid references public.niches (id) on delete set null,
  radar_search_id      uuid references public.radar_searches (id) on delete set null,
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
  website_status       public.website_status not null default 'unknown',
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
create unique index companies_org_place_uq on public.companies (organization_id, google_place_id) where google_place_id is not null;
create unique index companies_org_dedupe_uq on public.companies (organization_id, dedupe_key);
create index companies_org_status_idx on public.companies (organization_id, website_status);
create index companies_org_city_idx on public.companies (organization_id, state, city);
create index companies_niche_idx on public.companies (niche_id);

-- ---------------------------------------------------------------------
-- Inteligência de pesquisa (dossiê com proveniência)
-- ---------------------------------------------------------------------
create table public.business_research (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references public.organizations (id) on delete cascade,
  company_id       uuid not null references public.companies (id) on delete cascade,
  status           public.job_status not null default 'pending',
  summary          text,
  error            text,
  created_by       uuid references auth.users (id) on delete set null,
  started_at       timestamptz,
  completed_at     timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index business_research_company_idx on public.business_research (company_id, created_at desc);

create table public.business_sources (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references public.organizations (id) on delete cascade,
  company_id       uuid not null references public.companies (id) on delete cascade,
  research_id      uuid references public.business_research (id) on delete set null,
  source_type      public.source_type not null,
  url              text,
  title            text,
  http_status      int,
  excerpt          text,
  fetched_at       timestamptz not null default now(),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index business_sources_company_idx on public.business_sources (company_id);

create table public.business_facts (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references public.organizations (id) on delete cascade,
  company_id       uuid not null references public.companies (id) on delete cascade,
  research_id      uuid references public.business_research (id) on delete set null,
  source_id        uuid references public.business_sources (id) on delete set null,
  field_key        text not null,           -- ex.: phone, address, service, differentiator
  value            jsonb not null,
  confidence       public.data_confidence not null default 'unconfirmed',
  collected_at     timestamptz not null default now(),
  verified_by      uuid references auth.users (id) on delete set null,
  verified_at      timestamptz,
  notes            text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint confirmed_requires_source check (confidence <> 'confirmed' or source_id is not null or verified_by is not null)
);
create index business_facts_company_idx on public.business_facts (company_id, field_key);

-- ---------------------------------------------------------------------
-- CRM: leads, atividades, tarefas
-- ---------------------------------------------------------------------
create table public.leads (
  id                  uuid primary key default gen_random_uuid(),
  organization_id     uuid not null references public.organizations (id) on delete cascade,
  company_id          uuid not null references public.companies (id) on delete cascade,
  stage               public.lead_stage not null default 'found',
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
create index leads_org_stage_idx on public.leads (organization_id, stage);
create index leads_owner_idx on public.leads (owner_id);

create table public.lead_activities (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references public.organizations (id) on delete cascade,
  lead_id          uuid not null references public.leads (id) on delete cascade,
  type             public.activity_type not null,
  body             text,
  metadata         jsonb not null default '{}'::jsonb,
  created_by       uuid references auth.users (id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index lead_activities_lead_idx on public.lead_activities (lead_id, created_at desc);

create table public.tasks (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references public.organizations (id) on delete cascade,
  lead_id          uuid references public.leads (id) on delete cascade,
  title            text not null check (char_length(title) <= 200),
  description      text,
  due_at           timestamptz,
  completed_at     timestamptz,
  assigned_to      uuid references auth.users (id) on delete set null,
  created_by       uuid references auth.users (id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index tasks_org_due_idx on public.tasks (organization_id, due_at) where completed_at is null;

-- ---------------------------------------------------------------------
-- Sites gerados
-- ---------------------------------------------------------------------
create table public.generated_sites (
  id                    uuid primary key default gen_random_uuid(),
  organization_id       uuid not null references public.organizations (id) on delete cascade,
  company_id            uuid not null references public.companies (id) on delete cascade,
  niche_id              uuid references public.niches (id) on delete set null,
  name                  text not null,
  slug                  text not null unique check (slug ~ '^[a-z0-9](?:[a-z0-9-]{1,61}[a-z0-9])$'),
  status                public.site_status not null default 'draft',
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
create index generated_sites_org_status_idx on public.generated_sites (organization_id, status);
create index generated_sites_company_idx on public.generated_sites (company_id);

create table public.site_pages (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references public.organizations (id) on delete cascade,
  site_id          uuid not null references public.generated_sites (id) on delete cascade,
  path             text not null check (path ~ '^/[a-z0-9/-]*$'),
  title            text not null,
  seo              jsonb not null default '{}'::jsonb,
  sort_order       int not null default 0,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  unique (site_id, path)
);

create table public.site_components (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references public.organizations (id) on delete cascade,
  page_id          uuid not null references public.site_pages (id) on delete cascade,
  type             text not null,          -- hero, services, gallery, testimonials, contact...
  variant          text not null default 'default',
  props            jsonb not null default '{}'::jsonb,
  sort_order       int not null default 0,
  is_visible       boolean not null default true,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index site_components_page_idx on public.site_components (page_id, sort_order);

create table public.site_versions (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references public.organizations (id) on delete cascade,
  site_id          uuid not null references public.generated_sites (id) on delete cascade,
  version_number   int not null,
  snapshot         jsonb not null,         -- tema + páginas + componentes
  note             text,
  created_by       uuid references auth.users (id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  unique (site_id, version_number)
);

alter table public.generated_sites
  add constraint generated_sites_current_version_fk foreign key (current_version_id) references public.site_versions (id) on delete set null,
  add constraint generated_sites_published_version_fk foreign key (published_version_id) references public.site_versions (id) on delete set null;

create table public.media_assets (
  id                    uuid primary key default gen_random_uuid(),
  organization_id       uuid not null references public.organizations (id) on delete cascade,
  company_id            uuid references public.companies (id) on delete cascade,
  site_id               uuid references public.generated_sites (id) on delete set null,
  storage_path          text not null,
  mime_type             text not null,
  width                 int,
  height                int,
  alt_text              text,
  source                public.media_source not null,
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
create index media_assets_company_idx on public.media_assets (company_id);
create index media_assets_site_idx on public.media_assets (site_id);

-- ---------------------------------------------------------------------
-- Publicação
-- ---------------------------------------------------------------------
create table public.domains (
  id                      uuid primary key default gen_random_uuid(),
  organization_id         uuid not null references public.organizations (id) on delete cascade,
  site_id                 uuid not null references public.generated_sites (id) on delete cascade,
  hostname                citext not null unique check (hostname ~ '^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$'),
  is_primary              boolean not null default false,
  is_platform_subdomain   boolean not null default false,
  status                  public.domain_status not null default 'pending_verification',
  ssl_status              text,
  verification            jsonb not null default '{}'::jsonb,   -- registros DNS esperados
  cloudflare_hostname_id  text,
  verified_at             timestamptz,
  last_checked_at         timestamptz,
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);
create unique index domains_primary_uq on public.domains (site_id) where is_primary;

create table public.deployments (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references public.organizations (id) on delete cascade,
  site_id          uuid not null references public.generated_sites (id) on delete cascade,
  version_id       uuid references public.site_versions (id) on delete set null,
  status           public.deployment_status not null default 'queued',
  url              text,
  storage_prefix   text,
  error            text,
  created_by       uuid references auth.users (id) on delete set null,
  started_at       timestamptz,
  finished_at      timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index deployments_site_idx on public.deployments (site_id, created_at desc);

-- ---------------------------------------------------------------------
-- Prospecção comercial: campanhas, conversas, mensagens, opt-out
-- ---------------------------------------------------------------------
create table public.campaigns (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references public.organizations (id) on delete cascade,
  name             text not null,
  channel          public.message_channel not null,
  status           public.campaign_status not null default 'draft',
  daily_limit      int not null default 30 check (daily_limit between 1 and 1000),
  template         text,
  created_by       uuid references auth.users (id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create table public.conversations (
  id                  uuid primary key default gen_random_uuid(),
  organization_id     uuid not null references public.organizations (id) on delete cascade,
  lead_id             uuid references public.leads (id) on delete cascade,
  company_id          uuid references public.companies (id) on delete cascade,
  channel             public.message_channel not null,
  contact_value       text not null,       -- telefone E.164 ou e-mail normalizado
  external_thread_id  text,
  last_message_at     timestamptz,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create index conversations_lead_idx on public.conversations (lead_id);

create table public.messages (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references public.organizations (id) on delete cascade,
  conversation_id  uuid not null references public.conversations (id) on delete cascade,
  campaign_id      uuid references public.campaigns (id) on delete set null,
  lead_id          uuid references public.leads (id) on delete set null,
  channel          public.message_channel not null,
  direction        public.message_direction not null default 'outbound',
  subject          text,
  body             text not null check (char_length(body) <= 10000),
  status           public.message_status not null default 'draft',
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
create index messages_org_status_idx on public.messages (organization_id, status);
create index messages_org_sent_idx on public.messages (organization_id, sent_at) where sent_at is not null;
create index messages_conversation_idx on public.messages (conversation_id, created_at);

create table public.contact_opt_outs (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references public.organizations (id) on delete cascade,
  channel          public.message_channel not null,
  contact_value    text not null,
  reason           text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  unique (organization_id, channel, contact_value)
);

-- ---------------------------------------------------------------------
-- Inteligência comercial para sistemas (Módulo 9)
-- ---------------------------------------------------------------------
create table public.system_opportunities (
  id                    uuid primary key default gen_random_uuid(),
  organization_id       uuid not null references public.organizations (id) on delete cascade,
  company_id            uuid not null references public.companies (id) on delete cascade,
  lead_id               uuid references public.leads (id) on delete set null,
  title                 text not null,
  hypothesis            text not null,
  suggested_modules     text[] not null default '{}',
  estimated_value_cents bigint check (estimated_value_cents >= 0),
  status                public.opportunity_status not null default 'hypothesis',
  validation_notes      text,
  created_by            uuid references auth.users (id) on delete set null,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);
create index system_opportunities_org_idx on public.system_opportunities (organization_id, status);

-- ---------------------------------------------------------------------
-- Financeiro
-- ---------------------------------------------------------------------
create table public.plans (
  id                  uuid primary key default gen_random_uuid(),
  organization_id     uuid references public.organizations (id) on delete cascade,  -- null = plano padrão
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
create unique index plans_global_code_uq on public.plans (code) where organization_id is null;
create unique index plans_org_code_uq on public.plans (organization_id, code) where organization_id is not null;

create table public.customers (
  id                  uuid primary key default gen_random_uuid(),
  organization_id     uuid not null references public.organizations (id) on delete cascade,
  company_id          uuid references public.companies (id) on delete set null,
  lead_id             uuid references public.leads (id) on delete set null,
  name                text not null,
  document            text,             -- CPF/CNPJ
  email               citext,
  phone               text,
  billing_address     jsonb not null default '{}'::jsonb,
  external_billing_id text,             -- id no gateway (Asaas/Stripe)
  status              public.customer_status not null default 'active',
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create index customers_org_idx on public.customers (organization_id, status);

create table public.proposals (
  id                    uuid primary key default gen_random_uuid(),
  organization_id       uuid not null references public.organizations (id) on delete cascade,
  lead_id               uuid references public.leads (id) on delete set null,
  customer_id           uuid references public.customers (id) on delete set null,
  plan_id               uuid references public.plans (id) on delete set null,
  title                 text not null,
  items                 jsonb not null default '[]'::jsonb,
  setup_amount_cents    bigint not null default 0 check (setup_amount_cents >= 0),
  monthly_amount_cents  bigint not null default 0 check (monthly_amount_cents >= 0),
  status                public.proposal_status not null default 'draft',
  valid_until           date,
  sent_at               timestamptz,
  accepted_at           timestamptz,
  created_by            uuid references auth.users (id) on delete set null,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);
create index proposals_org_status_idx on public.proposals (organization_id, status);

create table public.contracts (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references public.organizations (id) on delete cascade,
  customer_id      uuid not null references public.customers (id) on delete cascade,
  proposal_id      uuid references public.proposals (id) on delete set null,
  status           public.contract_status not null default 'draft',
  starts_on        date,
  ends_on          date,
  file_path        text,
  signed_at        timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create table public.subscriptions (
  id                    uuid primary key default gen_random_uuid(),
  organization_id       uuid not null references public.organizations (id) on delete cascade,
  customer_id           uuid not null references public.customers (id) on delete cascade,
  plan_id               uuid references public.plans (id) on delete set null,
  site_id               uuid references public.generated_sites (id) on delete set null,
  status                public.subscription_status not null default 'active',
  monthly_amount_cents  bigint not null check (monthly_amount_cents >= 0),
  started_on            date not null default current_date,
  current_period_end    date,
  canceled_at           timestamptz,
  external_id           text,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);
create index subscriptions_org_status_idx on public.subscriptions (organization_id, status);

create table public.payments (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references public.organizations (id) on delete cascade,
  customer_id      uuid not null references public.customers (id) on delete cascade,
  subscription_id  uuid references public.subscriptions (id) on delete set null,
  kind             public.payment_kind not null,
  amount_cents     bigint not null check (amount_cents >= 0),
  status           public.payment_status not null default 'pending',
  due_date         date not null,
  paid_at          timestamptz,
  method           text,                -- pix, boleto, cartao
  fee_cents        bigint not null default 0 check (fee_cents >= 0),
  external_id      text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index payments_org_status_idx on public.payments (organization_id, status, due_date);
create index payments_org_paid_idx on public.payments (organization_id, paid_at) where status = 'paid';
create unique index payments_external_uq on public.payments (organization_id, external_id) where external_id is not null;

create table public.expenses (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references public.organizations (id) on delete cascade,
  category         public.expense_category not null,
  description      text not null,
  vendor           text,
  amount_cents     bigint not null check (amount_cents >= 0),
  currency         char(3) not null default 'BRL',
  incurred_on      date not null default current_date,
  customer_id      uuid references public.customers (id) on delete set null,
  site_id          uuid references public.generated_sites (id) on delete set null,
  created_by       uuid references auth.users (id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index expenses_org_date_idx on public.expenses (organization_id, incurred_on);

create table public.ai_usage (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references public.organizations (id) on delete cascade,
  provider         text not null check (provider in ('anthropic', 'openai', 'google')),
  model            text not null,
  feature          text not null,      -- research, site_generation, copy, message, image...
  input_tokens     int not null default 0,
  output_tokens    int not null default 0,
  units            int not null default 0,       -- imagens, chamadas
  cost_usd         numeric(12,6) not null default 0,
  company_id       uuid references public.companies (id) on delete set null,
  site_id          uuid references public.generated_sites (id) on delete set null,
  created_by       uuid references auth.users (id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index ai_usage_org_created_idx on public.ai_usage (organization_id, created_at);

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
    execute format('create trigger %I before update on public.%I for each row execute function public.set_updated_at()', t || '_updated_at', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for select to authenticated using (public.is_org_member(organization_id))', t || '_select', t);
    execute format('create policy %I on public.%I for insert to authenticated with check (public.can_write_org(organization_id))', t || '_insert', t);
    execute format('create policy %I on public.%I for update to authenticated using (public.can_write_org(organization_id)) with check (public.can_write_org(organization_id))', t || '_update', t);
    execute format('create policy %I on public.%I for delete to authenticated using (public.has_org_role(organization_id, array[''owner'',''admin'']::public.org_role[]))', t || '_delete', t);
  end loop;

  foreach t in array audited loop
    execute format('create trigger %I after insert or update or delete on public.%I for each row execute function public.audit_row_change()', 'audit_' || t, t);
  end loop;
end
$$;

-- Dados financeiros e de custo: escrita restrita a owner/admin/manager
do $$
declare
  t text;
begin
  foreach t in array array['customers','contracts','subscriptions','payments','expenses','ai_usage'] loop
    execute format('drop policy %I on public.%I', t || '_insert', t);
    execute format('drop policy %I on public.%I', t || '_update', t);
    execute format('create policy %I on public.%I for insert to authenticated with check (public.has_org_role(organization_id, array[''owner'',''admin'',''manager'']::public.org_role[]))', t || '_insert', t);
    execute format('create policy %I on public.%I for update to authenticated using (public.has_org_role(organization_id, array[''owner'',''admin'',''manager'']::public.org_role[])) with check (public.has_org_role(organization_id, array[''owner'',''admin'',''manager'']::public.org_role[]))', t || '_update', t);
  end loop;
end
$$;

-- Nichos e planos: globais legíveis por todos autenticados; os da organização seguem RLS padrão
create trigger niches_updated_at before update on public.niches for each row execute function public.set_updated_at();
create trigger plans_updated_at before update on public.plans for each row execute function public.set_updated_at();
alter table public.niches enable row level security;
alter table public.plans enable row level security;

create policy niches_select on public.niches for select to authenticated
  using (organization_id is null or public.is_org_member(organization_id));
create policy niches_insert on public.niches for insert to authenticated
  with check (organization_id is not null and public.has_org_role(organization_id, array['owner','admin','manager']::public.org_role[]));
create policy niches_update on public.niches for update to authenticated
  using (organization_id is not null and public.has_org_role(organization_id, array['owner','admin','manager']::public.org_role[]))
  with check (organization_id is not null and public.has_org_role(organization_id, array['owner','admin','manager']::public.org_role[]));
create policy niches_delete on public.niches for delete to authenticated
  using (organization_id is not null and public.has_org_role(organization_id, array['owner','admin']::public.org_role[]));

create policy plans_select on public.plans for select to authenticated
  using (organization_id is null or public.is_org_member(organization_id));
create policy plans_insert on public.plans for insert to authenticated
  with check (organization_id is not null and public.has_org_role(organization_id, array['owner','admin']::public.org_role[]));
create policy plans_update on public.plans for update to authenticated
  using (organization_id is not null and public.has_org_role(organization_id, array['owner','admin']::public.org_role[]))
  with check (organization_id is not null and public.has_org_role(organization_id, array['owner','admin']::public.org_role[]));
create policy plans_delete on public.plans for delete to authenticated
  using (organization_id is not null and public.has_org_role(organization_id, array['owner','admin']::public.org_role[]));

-- ---------------------------------------------------------------------
-- Integridade entre organizações: registros filhos devem pertencer à
-- mesma organização do registro pai (impede vincular dados de outro tenant)
-- ---------------------------------------------------------------------
create or replace function public.assert_same_org()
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
  execute format('select organization_id from public.%I where id = $1', parent_table)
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
      'create trigger %I before insert or update of %I, organization_id on public.%I for each row execute function public.assert_same_org(%L, %L)',
      r.child || '_' || r.fk || '_same_org', r.fk, r.child, r.parent, r.fk
    );
  end loop;
end
$$;

-- ---------------------------------------------------------------------
-- CRM: registrar mudanças de etapa automaticamente
-- ---------------------------------------------------------------------
create or replace function public.track_lead_stage()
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
    insert into public.lead_activities (organization_id, lead_id, type, body, metadata, created_by)
    values (new.organization_id, new.id, 'stage_change', null,
            jsonb_build_object('from', old.stage, 'to', new.stage), auth.uid());
  end if;
  return new;
end;
$$;

create trigger leads_track_stage before update of stage on public.leads
  for each row execute function public.track_lead_stage();

-- ---------------------------------------------------------------------
-- Mensagens: bloquear envio para contatos com opt-out
-- ---------------------------------------------------------------------
create or replace function public.block_opted_out_messages()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  contact text;
begin
  if new.direction = 'outbound' and new.status in ('approved', 'queued', 'sent') then
    select contact_value into contact from public.conversations where id = new.conversation_id;
    if exists (
      select 1 from public.contact_opt_outs o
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

create trigger messages_block_opt_out before insert or update of status on public.messages
  for each row execute function public.block_opted_out_messages();
