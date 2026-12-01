-- Testes do Radar: nota de oportunidade e limite mensal.
-- Reaproveita os usuários e o esquema t.* criados em 10_rls_and_rules.sql.
\set ON_ERROR_STOP on
set client_min_messages = notice;

-- nota de oportunidade (função pura)
select t.check(public.compute_opportunity_score('no_site_found', 4.8, 250, true, 'OPERATIONAL') = 100, 'nota máxima: sem site, muito avaliada, telefone, aberta');
select t.check(public.compute_opportunity_score('has_site', 4.8, 250, true, 'OPERATIONAL') = 60, 'empresa com site perde 40 pontos');
select t.check(public.compute_opportunity_score('no_site_found', 4.8, 250, true, 'CLOSED_PERMANENTLY') = 0, 'empresa fechada tem nota 0');
select t.check(public.compute_opportunity_score('unknown', null, null, false, null) = 25, 'sem dados: só "não verificado" + em funcionamento');
select t.check(public.compute_opportunity_score('site_offline', 4.2, 30, false, 'OPERATIONAL') = 70, 'site fora do ar, nota 4,2, 30 avaliações');

set role authenticated;
select t.as_user('00000000-0000-0000-0000-00000000000a');
select public.create_organization('Radar Teste', 'radar-teste');

-- trigger calcula a nota ao inserir e ao atualizar
insert into public.companies (organization_id, name, dedupe_key, website_status, google_rating, google_reviews_count, phone, business_status)
select id, 'Barbearia Central', 'barbearia-central|goiania|', 'no_site_found', 4.7, 120, '(62) 3333-4444', 'OPERATIONAL'
from public.organizations where slug = 'radar-teste';
select t.check((select opportunity_score from public.companies where name = 'Barbearia Central') = 95, 'nota calculada ao inserir');
update public.companies set website_status = 'has_site' where name = 'Barbearia Central';
select t.check((select opportunity_score from public.companies where name = 'Barbearia Central') = 55, 'nota recalculada ao mudar a situação do site');
update public.companies set opportunity_score = 99 where name = 'Barbearia Central';
select t.check((select opportunity_score from public.companies where name = 'Barbearia Central') = 55, 'nota não pode ser forjada manualmente');

-- limite mensal
select t.check((public.radar_month_usage((select id from public.organizations where slug = 'radar-teste')) ->> 'limit_usd')::numeric = 10, 'limite padrão de US$ 10');
insert into public.radar_searches (organization_id, params, status, api_calls, estimated_cost_usd)
select id, '{}', 'completed', 3, 0.105 from public.organizations where slug = 'radar-teste';
select t.check((public.radar_month_usage((select id from public.organizations where slug = 'radar-teste')) ->> 'spent_usd')::numeric = 0.105, 'gasto do mês somado');
update public.organizations set settings = jsonb_build_object('radar', jsonb_build_object('monthly_limit_usd', 25)) where slug = 'radar-teste';
select t.check((public.radar_month_usage((select id from public.organizations where slug = 'radar-teste')) ->> 'limit_usd')::numeric = 25, 'limite configurável pela organização');

-- outra pessoa não vê o gasto
select t.as_user('00000000-0000-0000-0000-00000000000c');
select t.expect_error(
  $$select public.radar_month_usage((select id from public.organizations where slug = 'radar-teste'))$$,
  'gasto do Radar de outra organização');
select t.check((select count(*) from public.companies where name = 'Barbearia Central') = 0, 'empresas do Radar isoladas por organização');
reset role;

\echo '==== TESTES DO RADAR PASSARAM ===='
