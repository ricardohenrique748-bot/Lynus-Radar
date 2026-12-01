-- Testes do gerador de sites: criação atômica, versões, permissões.
\set ON_ERROR_STOP on
set client_min_messages = notice;

set role authenticated;
select t.as_user('00000000-0000-0000-0000-00000000000a');
select public.create_organization('Sites Teste', 'sites-teste');
insert into public.companies (organization_id, name, dedupe_key)
select id, 'Barbearia <Teste>', 'barbearia-teste|goiania|' from public.organizations where slug = 'sites-teste';

create temporary table doc as select
  '{"schema":1,"theme":{"preset":"barbearias","palette":{}},"seo":{"title":"Barbearia"},"sections":[
     {"id":"s1","type":"header","variant":"simple","visible":true,"props":{"name":"X"}},
     {"id":"s2","type":"hero","variant":"split","visible":true,"props":{"headline":"Oi"}},
     {"id":"s3","type":"footer","variant":"default","visible":false,"props":{}}]}'::jsonb as d;
grant select on doc to authenticated;

select public.create_generated_site((select id from public.companies where name = 'Barbearia <Teste>'), 'barbearia-teste', (select d from doc));
select t.check((select count(*) from public.generated_sites where slug = 'barbearia-teste') = 1, 'site criado com o slug pedido');
select t.check((select status from public.generated_sites where slug = 'barbearia-teste') = 'review', 'site gerado fica em revisão');
select t.check((select count(*) from public.site_components) = 3, 'seções viram componentes');
select t.check((select count(*) from public.site_components where not is_visible) = 1, 'visibilidade preservada');
select t.check((select version_number from public.site_versions) = 1, 'versão 1 registrada');
select t.check((select current_version_id is not null from public.generated_sites where slug = 'barbearia-teste'), 'versão atual apontada');

-- slug repetido ganha sufixo
select public.create_generated_site((select id from public.companies where name = 'Barbearia <Teste>'), 'barbearia-teste', (select d from doc));
select t.check((select count(*) from public.generated_sites where slug = 'barbearia-teste-2') = 1, 'slug repetido ganha sufixo -2');

-- nova versão substitui componentes e aprovação volta para revisão
update public.generated_sites set status = 'approved', approved_by = '00000000-0000-0000-0000-00000000000a', approved_at = now() where slug = 'barbearia-teste';
select t.check(public.save_site_version((select id from public.generated_sites where slug = 'barbearia-teste'),
  jsonb_set((select d from doc), '{sections}', ((select d from doc) -> 'sections') - 2), 'teste') = 2, 'nova versão numerada');
select t.check((select count(*) from public.site_components c join public.site_pages p on p.id = c.page_id
  join public.generated_sites s on s.id = p.site_id where s.slug = 'barbearia-teste') = 2, 'componentes substituídos');
select t.check((select status = 'review' and approved_by is null from public.generated_sites where slug = 'barbearia-teste'), 'editar site aprovado exige nova aprovação');

select t.expect_error($$select public.save_site_version((select id from public.generated_sites where slug = 'barbearia-teste'), '{"schema":2}'::jsonb)$$, 'documento inválido');
select t.expect_error($$select public.save_site_version((select id from public.generated_sites where slug = 'barbearia-teste'), '{"schema":1,"theme":{},"sections":[]}'::jsonb)$$, 'site sem seções');

-- exclusão: owner apaga o site e as versões vão junto; não membro não apaga
delete from public.generated_sites where slug = 'barbearia-teste-2';
select t.check((select count(*) from public.generated_sites where slug = 'barbearia-teste-2') = 0, 'owner exclui site');
select t.check((select count(*) from public.site_versions v where not exists (select 1 from public.generated_sites s where s.id = v.site_id)) = 0, 'versões excluídas em cascata');

-- outra organização não edita nem cria
select t.as_user('00000000-0000-0000-0000-00000000000c');
select t.expect_error($$select public.save_site_version((select id from public.generated_sites limit 1), (select d from doc))$$, 'não membro não salva versão');
select t.expect_error($$select public.save_site_version('aaaaaaaa-0000-0000-0000-000000000000', (select d from doc))$$, 'site inexistente');
reset role;
select t.as_user('00000000-0000-0000-0000-00000000000c');
set role authenticated;
select t.expect_error(format($$select public.create_generated_site(%L, 'x-site', (select d from doc))$$,
  (select id from public.companies where name = 'Barbearia <Teste>')), 'não membro não gera site de empresa alheia');
select t.check((select count(*) from public.site_versions) = 0, 'não membro não vê versões');
delete from public.generated_sites;
reset role;
select t.check((select count(*) from public.generated_sites where slug = 'barbearia-teste') = 1, 'não membro não exclui site alheio');
set role authenticated;
reset role;

-- anônimo não executa
set role anon;
select t.expect_error($$select public.save_site_version('aaaaaaaa-0000-0000-0000-000000000000', '{}'::jsonb)$$, 'anônimo não salva');
reset role;

\echo '==== TESTES DE SITES PASSARAM ===='
