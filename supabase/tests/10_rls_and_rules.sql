-- Testes de segurança (RLS) e regras de negócio.
-- Cada bloco falha com exceção se o comportamento não for o esperado.
\set ON_ERROR_STOP on
set client_min_messages = notice;

create schema t;
grant usage on schema t to authenticated, anon;

create function t.as_user(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claim.sub', coalesce(uid::text, ''), false);
end $$;

-- Executa SQL e exige que falhe
create function t.expect_error(stmt text, label text) returns void language plpgsql as $$
begin
  begin
    execute stmt;
  exception when others then
    raise notice 'OK (bloqueado): % → %', label, sqlerrm;
    return;
  end;
  raise exception 'FALHOU: era esperado erro em "%"', label;
end $$;

create function t.check(cond boolean, label text) returns void language plpgsql as $$
begin
  if cond is distinct from true then
    raise exception 'FALHOU: %', label;
  end if;
  raise notice 'OK: %', label;
end $$;
grant execute on all functions in schema t to authenticated, anon;

-- Usuários
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000a', 'ana@lynus.test', '{"full_name":"Ana"}'),
  ('00000000-0000-0000-0000-00000000000b', 'bruno@lynus.test', '{"full_name":"Bruno"}'),
  ('00000000-0000-0000-0000-00000000000c', 'carla@outra.test', '{"full_name":"Carla"}'),
  ('00000000-0000-0000-0000-00000000000d', 'davi@lynus.test', '{}');

select t.check((select count(*) from public.profiles) = 4, 'perfil criado automaticamente no cadastro');

set role authenticated;

-- ---------------------------------------------------------------- Org A (Ana)
select t.as_user('00000000-0000-0000-0000-00000000000a');
select public.create_organization('Lynus Tech', 'lynus-tech');
select t.check((select role from public.organization_members) = 'owner', 'criador vira owner');
select t.expect_error($$insert into public.organizations (name, slug) values ('X', 'xx-direct')$$, 'inserção direta de organização');
select t.expect_error($$select public.create_organization('Ruim', 'Slug Inválido!')$$, 'slug inválido');

-- dados de negócio
insert into public.companies (organization_id, name, dedupe_key, website_status, city, state)
select id, 'Oficina do Zé', 'oficina-do-ze|curitiba', 'no_site_found', 'Curitiba', 'PR' from public.organizations;
select t.expect_error(
  $$insert into public.companies (organization_id, name, dedupe_key) select id, 'Oficina do Zé 2', 'oficina-do-ze|curitiba' from public.organizations$$,
  'deduplicação de empresa por dedupe_key');

insert into public.leads (organization_id, company_id) select organization_id, id from public.companies;
update public.leads set stage = 'analyzed';
select t.check((select count(*) from public.lead_activities where type = 'stage_change') = 1, 'mudança de etapa registra atividade');

-- site publicado exige aprovação
select t.expect_error(
  $$insert into public.generated_sites (organization_id, company_id, name, slug, status) select organization_id, id, 'Site', 'oficina-ze', 'published' from public.companies$$,
  'publicar site sem aprovação');

-- mensagens: envio exige aprovação; opt-out bloqueia
insert into public.conversations (organization_id, company_id, channel, contact_value)
select organization_id, id, 'email', 'contato@oficinadoze.test' from public.companies;
select t.expect_error(
  $$insert into public.messages (organization_id, conversation_id, channel, body, status) select organization_id, id, 'email', 'Olá', 'queued' from public.conversations$$,
  'mensagem enfileirada sem aprovação');
insert into public.contact_opt_outs (organization_id, channel, contact_value)
select organization_id, 'email', 'contato@oficinadoze.test' from public.conversations;
select t.expect_error(
  $$insert into public.messages (organization_id, conversation_id, channel, body, status, approved_by, approved_at)
    select organization_id, id, 'email', 'Olá', 'approved', auth.uid(), now() from public.conversations$$,
  'mensagem para contato com opt-out');

-- mídia gerada por IA não pode ser marcada como foto real
select t.expect_error(
  $$insert into public.media_assets (organization_id, storage_path, mime_type, source, is_real_company_photo)
    select id, 'x.png', 'image/png', 'ai_generated', true from public.organizations$$,
  'imagem de IA marcada como foto real');

-- fato confirmado exige fonte ou verificação humana
select t.expect_error(
  $$insert into public.business_facts (organization_id, company_id, field_key, value, confidence)
    select organization_id, id, 'phone', '"(41) 0000-0000"', 'confirmed' from public.companies$$,
  'fato confirmado sem fonte');

-- financeiro para o dashboard
insert into public.customers (organization_id, company_id, name) select organization_id, id, 'Oficina do Zé' from public.companies;
insert into public.subscriptions (organization_id, customer_id, monthly_amount_cents) select organization_id, id, 7900 from public.customers;
insert into public.payments (organization_id, customer_id, kind, amount_cents, status, due_date, paid_at)
select organization_id, id, 'setup', 69700, 'paid', current_date, now() from public.customers;
insert into public.ai_usage (organization_id, provider, model, feature, cost_usd)
select id, 'anthropic', 'claude-sonnet-5-5', 'site_generation', 0.25 from public.organizations;

select t.check(
  (select (m -> 'finance' ->> 'mrr_cents')::bigint = 7900
      and (m -> 'finance' ->> 'revenue_month_cents')::bigint = 69700
      and (m -> 'companies' ->> 'no_site_found')::int = 1
      and jsonb_array_length(m -> 'monthly') = 12
   from (select public.dashboard_metrics((select id from public.organizations)) m) x),
  'dashboard_metrics calcula indicadores reais');

-- convite para Bruno (sales) e Davi (viewer)
insert into public.organization_invitations (organization_id, email, role, invited_by)
select id, 'bruno@lynus.test', 'sales', auth.uid() from public.organizations;
insert into public.organization_invitations (organization_id, email, role, invited_by)
select id, 'davi@lynus.test', 'viewer', auth.uid() from public.organizations;
select t.expect_error(
  $$insert into public.organization_invitations (organization_id, email, role, invited_by) select id, 'x@y.test', 'owner', auth.uid() from public.organizations$$,
  'convite com papel owner');

reset role;
create temp table tokens as select email::text, token from public.organization_invitations;
grant select on tokens to authenticated, anon;
set role authenticated;

-- ---------------------------------------------------------------- Carla (outra org)
select t.as_user('00000000-0000-0000-0000-00000000000c');
select t.check((select count(*) from public.organizations) = 0, 'usuário de fora não vê a organização');
select t.check((select count(*) from public.companies) = 0, 'usuário de fora não vê empresas');
select t.check((select count(*) from public.profiles) = 1, 'usuário de fora só vê o próprio perfil');
select t.expect_error($$select public.dashboard_metrics('00000000-0000-0000-0000-000000000000'::uuid)$$, 'dashboard de org alheia');
select t.expect_error(
  $$select public.accept_invitation((select token from tokens where email = 'bruno@lynus.test'))$$,
  'aceitar convite enviado para outro e-mail');

select public.create_organization('Agência C', 'agencia-c');
reset role;
create temp table ids as select (select id from public.companies limit 1) company_a, (select id from public.organizations where slug = 'lynus-tech') org_a;
grant select on ids to authenticated;
set role authenticated;
select t.as_user('00000000-0000-0000-0000-00000000000c');
select t.expect_error(
  $$insert into public.companies (organization_id, name, dedupe_key) select org_a, 'Invasão', 'inv' from ids$$,
  'inserir empresa em outra organização');
select t.expect_error(
  $$insert into public.leads (organization_id, company_id) select o.id, i.company_a from public.organizations o, ids i$$,
  'vincular lead da própria org a empresa de outra org');
select t.check((select count(*) from public.audit_logs where organization_id = (select org_a from ids)) = 0, 'não vê auditoria de outra org');

-- ---------------------------------------------------------------- Bruno (sales)
select t.as_user('00000000-0000-0000-0000-00000000000b');
select public.accept_invitation((select token from tokens where email = 'bruno@lynus.test'));
select t.check((select count(*) from public.companies) = 1, 'membro convidado vê empresas da org');
select t.check((select count(*) from public.profiles) = 2, 'membro vê perfis dos colegas');
insert into public.tasks (organization_id, lead_id, title) select organization_id, id, 'Ligar para o Zé' from public.leads;
select t.check((select count(*) from public.tasks) = 1, 'sales cria tarefa');
delete from public.companies;
select t.check((select count(*) from public.companies) = 1, 'sales não exclui empresas (RLS ignora o delete)');
update public.organization_members set role = 'owner' where user_id = auth.uid();
select t.check((select role from public.organization_members where user_id = auth.uid()) = 'sales', 'sales não altera o próprio papel');
select t.check((select count(*) from public.audit_logs) = 0, 'sales não lê auditoria');
select t.expect_error(
  $$insert into public.payments (organization_id, customer_id, kind, amount_cents, due_date) select organization_id, id, 'other', 100, current_date from public.customers$$,
  'sales não lança pagamentos');

-- ---------------------------------------------------------------- Davi (viewer)
select t.as_user('00000000-0000-0000-0000-00000000000d');
select public.accept_invitation((select token from tokens where email = 'davi@lynus.test'));
select t.check((select count(*) from public.companies) = 1, 'viewer lê empresas');
select t.expect_error(
  $$insert into public.companies (organization_id, name, dedupe_key) select id, 'Nova', 'nova' from public.organizations where slug = 'lynus-tech'$$,
  'viewer não escreve');
select t.expect_error($$select public.accept_invitation((select token from tokens where email = 'davi@lynus.test'))$$, 'convite não pode ser reutilizado');

-- ---------------------------------------------------------------- Ana (owner)
select t.as_user('00000000-0000-0000-0000-00000000000a');
select t.check((select count(*) from public.audit_logs) > 0, 'owner lê auditoria');
select t.check((select count(*) from public.audit_logs where table_name = 'organization_members') >= 3, 'alterações de membros auditadas');
select t.expect_error(
  $$delete from public.organization_members where user_id = auth.uid()$$,
  'remover o último owner');
update public.organization_members set role = 'admin' where user_id = '00000000-0000-0000-0000-00000000000b';
select t.check((select role from public.organization_members where user_id = '00000000-0000-0000-0000-00000000000b') = 'admin', 'owner promove membro');

-- ---------------------------------------------------------------- Bruno (agora admin) não pode criar owner
select t.as_user('00000000-0000-0000-0000-00000000000b');
select t.expect_error(
  $$update public.organization_members set role = 'owner' where user_id = '00000000-0000-0000-0000-00000000000d'$$,
  'admin não concede papel owner');

-- ---------------------------------------------------------------- anon
select t.as_user(null);
reset role;
set role anon;
select t.check((select count(*) from public.organizations) = 0, 'anônimo não vê nada');
select t.check((select count(*) from public.niches) = 0, 'anônimo não vê nichos');
select t.check((select organization_name from public.get_invitation_preview((select token from tokens limit 1))) = 'Lynus Tech', 'prévia pública do convite pelo token');
reset role;

-- ---------------------------------------------------------------- exclusão da organização em cascata
set role authenticated;
select t.as_user('00000000-0000-0000-0000-00000000000a');
delete from public.organizations where slug = 'lynus-tech';
reset role;
select t.check((select count(*) from public.companies) = 0, 'excluir organização remove dados em cascata');

\echo '==== TODOS OS TESTES PASSARAM ===='
