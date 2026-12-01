-- =====================================================================
-- 0001 — Fundação: perfis, organizações, membros, convites, auditoria
-- =====================================================================

create extension if not exists pgcrypto;
create extension if not exists citext;

-- ---------------------------------------------------------------------
-- Tipos
-- ---------------------------------------------------------------------
create type public.org_role as enum ('owner', 'admin', 'manager', 'sales', 'designer', 'viewer');

-- ---------------------------------------------------------------------
-- Utilitários
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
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
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text check (char_length(full_name) <= 120),
  avatar_url  text check (char_length(avatar_url) <= 2048),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 120));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- Organizações
-- ---------------------------------------------------------------------
create table public.organizations (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 2 and 120),
  slug        text not null unique check (slug ~ '^[a-z0-9](?:[a-z0-9-]{1,46}[a-z0-9])$'),
  settings    jsonb not null default '{}'::jsonb,
  created_by  uuid references auth.users (id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create trigger organizations_updated_at before update on public.organizations
  for each row execute function public.set_updated_at();

create table public.organization_members (
  organization_id uuid not null references public.organizations (id) on delete cascade,
  user_id         uuid not null references auth.users (id) on delete cascade,
  role            public.org_role not null default 'viewer',
  created_at      timestamptz not null default now(),
  primary key (organization_id, user_id)
);

create index organization_members_user_idx on public.organization_members (user_id);

create table public.organization_invitations (
  id              uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  email           citext not null check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  role            public.org_role not null default 'sales' check (role <> 'owner'),
  token           text not null unique default encode(gen_random_bytes(24), 'hex'),
  invited_by      uuid references auth.users (id) on delete set null,
  expires_at      timestamptz not null default now() + interval '7 days',
  accepted_at     timestamptz,
  accepted_by     uuid references auth.users (id) on delete set null,
  created_at      timestamptz not null default now()
);

create unique index organization_invitations_pending_uq
  on public.organization_invitations (organization_id, email)
  where accepted_at is null;

-- ---------------------------------------------------------------------
-- Funções de autorização (usadas pelas políticas RLS)
-- ---------------------------------------------------------------------
create or replace function public.is_org_member(org uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.organization_members m
    where m.organization_id = org and m.user_id = auth.uid()
  );
$$;

create or replace function public.has_org_role(org uuid, roles public.org_role[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.organization_members m
    where m.organization_id = org and m.user_id = auth.uid() and m.role = any (roles)
  );
$$;

-- Atalho: pode escrever dados de negócio (todos menos viewer)
create or replace function public.can_write_org(org uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.has_org_role(org, array['owner','admin','manager','sales','designer']::public.org_role[]);
$$;

-- Usuário compartilha alguma organização com outro usuário (para ver perfis)
create or replace function public.shares_org_with(other uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.organization_members a
    join public.organization_members b on a.organization_id = b.organization_id
    where a.user_id = auth.uid() and b.user_id = other
  );
$$;

-- ---------------------------------------------------------------------
-- Proteção do último owner
-- ---------------------------------------------------------------------
create or replace function public.protect_last_owner()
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
    if not exists (select 1 from public.organizations o where o.id = old.organization_id) then
      return coalesce(new, old);
    end if;
    select count(*) into remaining
    from public.organization_members
    where organization_id = old.organization_id and role = 'owner' and user_id <> old.user_id;
    if remaining = 0 then
      raise exception 'A organização precisa ter ao menos um owner' using errcode = 'P0001';
    end if;
  end if;
  return coalesce(new, old);
end;
$$;

create trigger organization_members_protect_owner
  before update or delete on public.organization_members
  for each row execute function public.protect_last_owner();

-- Somente owners podem conceder/retirar o papel owner
create or replace function public.guard_owner_role_changes()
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
    select 1 from public.organization_members where organization_id = new.organization_id
  ) then
    return new;
  end if;
  if (new.role = 'owner' or (tg_op = 'UPDATE' and old.role = 'owner'))
     and not public.has_org_role(new.organization_id, array['owner']::public.org_role[]) then
    raise exception 'Apenas owners podem alterar o papel owner' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger organization_members_guard_owner
  before insert or update on public.organization_members
  for each row execute function public.guard_owner_role_changes();

-- ---------------------------------------------------------------------
-- RPC: criar organização (cria e torna o usuário owner)
-- ---------------------------------------------------------------------
create or replace function public.create_organization(p_name text, p_slug text)
returns public.organizations
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  org public.organizations;
begin
  if uid is null then
    raise exception 'Não autenticado' using errcode = '42501';
  end if;
  if (select count(*) from public.organization_members where user_id = uid and role = 'owner') >= 10 then
    raise exception 'Limite de organizações atingido' using errcode = 'P0001';
  end if;

  insert into public.organizations (name, slug, created_by)
  values (btrim(p_name), lower(btrim(p_slug)), uid)
  returning * into org;

  insert into public.organization_members (organization_id, user_id, role)
  values (org.id, uid, 'owner');

  return org;
end;
$$;

-- ---------------------------------------------------------------------
-- RPC: aceitar convite
-- ---------------------------------------------------------------------
create or replace function public.accept_invitation(p_token text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  user_email text;
  inv public.organization_invitations;
begin
  if uid is null then
    raise exception 'Não autenticado' using errcode = '42501';
  end if;

  select * into inv from public.organization_invitations
  where token = p_token
  for update;

  if inv.id is null or inv.accepted_at is not null or inv.expires_at < now() then
    raise exception 'Convite inválido ou expirado' using errcode = 'P0001';
  end if;

  select email into user_email from auth.users where id = uid;
  if lower(user_email) <> lower(inv.email::text) then
    raise exception 'Este convite foi enviado para outro e-mail' using errcode = '42501';
  end if;

  insert into public.organization_members (organization_id, user_id, role)
  values (inv.organization_id, uid, inv.role)
  on conflict (organization_id, user_id) do nothing;

  update public.organization_invitations
     set accepted_at = now(), accepted_by = uid
   where id = inv.id;

  return inv.organization_id;
end;
$$;

-- Prévia pública mínima de um convite (nome da org), sem expor dados
create or replace function public.get_invitation_preview(p_token text)
returns table (organization_name text, email text, role public.org_role, expired boolean, accepted boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select o.name, i.email::text, i.role, i.expires_at < now(), i.accepted_at is not null
  from public.organization_invitations i
  join public.organizations o on o.id = i.organization_id
  where i.token = p_token;
$$;

-- ---------------------------------------------------------------------
-- Auditoria
-- ---------------------------------------------------------------------
create table public.audit_logs (
  id              bigint generated always as identity primary key,
  organization_id uuid references public.organizations (id) on delete cascade,
  actor_id        uuid,
  action          text not null,
  table_name      text not null,
  record_id       text,
  old_data        jsonb,
  new_data        jsonb,
  created_at      timestamptz not null default now()
);

create index audit_logs_org_created_idx on public.audit_logs (organization_id, created_at desc);
create index audit_logs_record_idx on public.audit_logs (table_name, record_id);

create or replace function public.audit_row_change()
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
  if org is not null and not exists (select 1 from public.organizations where id = org) then
    return coalesce(new, old);
  end if;

  insert into public.audit_logs (organization_id, actor_id, action, table_name, record_id, old_data, new_data)
  values (org, auth.uid(), lower(tg_op), tg_table_name, rec_id, old_j, new_j);

  return coalesce(new, old);
end;
$$;

create trigger audit_organizations after insert or update or delete on public.organizations
  for each row execute function public.audit_row_change();
create trigger audit_organization_members after insert or update or delete on public.organization_members
  for each row execute function public.audit_row_change();
create trigger audit_organization_invitations after insert or update or delete on public.organization_invitations
  for each row execute function public.audit_row_change();

-- ---------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.organization_invitations enable row level security;
alter table public.audit_logs enable row level security;

-- profiles
create policy profiles_select on public.profiles for select to authenticated
  using (id = auth.uid() or public.shares_org_with(id));
create policy profiles_update on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- organizations (criação apenas via RPC create_organization)
create policy organizations_select on public.organizations for select to authenticated
  using (public.is_org_member(id));
create policy organizations_update on public.organizations for update to authenticated
  using (public.has_org_role(id, array['owner','admin']::public.org_role[]))
  with check (public.has_org_role(id, array['owner','admin']::public.org_role[]));
create policy organizations_delete on public.organizations for delete to authenticated
  using (public.has_org_role(id, array['owner']::public.org_role[]));

-- organization_members (entrada apenas via RPC; admins gerenciam papéis)
create policy members_select on public.organization_members for select to authenticated
  using (public.is_org_member(organization_id));
create policy members_update on public.organization_members for update to authenticated
  using (public.has_org_role(organization_id, array['owner','admin']::public.org_role[]))
  with check (public.has_org_role(organization_id, array['owner','admin']::public.org_role[]));
create policy members_delete on public.organization_members for delete to authenticated
  using (
    user_id = auth.uid()  -- sair da organização
    or public.has_org_role(organization_id, array['owner','admin']::public.org_role[])
  );

-- organization_invitations
create policy invitations_select on public.organization_invitations for select to authenticated
  using (public.has_org_role(organization_id, array['owner','admin']::public.org_role[]));
create policy invitations_insert on public.organization_invitations for insert to authenticated
  with check (
    public.has_org_role(organization_id, array['owner','admin']::public.org_role[])
    and invited_by = auth.uid()
  );
create policy invitations_delete on public.organization_invitations for delete to authenticated
  using (public.has_org_role(organization_id, array['owner','admin']::public.org_role[]));

-- audit_logs: somente leitura para owner/admin; escrita apenas por trigger
create policy audit_select on public.audit_logs for select to authenticated
  using (organization_id is not null and public.has_org_role(organization_id, array['owner','admin']::public.org_role[]));

-- Funções RPC expostas apenas a usuários autenticados
revoke execute on function public.create_organization(text, text) from public, anon;
revoke execute on function public.accept_invitation(text) from public, anon;
grant execute on function public.create_organization(text, text) to authenticated;
grant execute on function public.accept_invitation(text) to authenticated;
grant execute on function public.get_invitation_preview(text) to anon, authenticated;
