-- =====================================================================
-- 0005 — Gerador de sites: criar site e salvar versões de forma atômica.
-- O documento (tema + seções) é montado pelo @lynus/site-kit no painel;
-- aqui ele é validado, versionado e materializado em páginas/componentes.
-- As funções são SECURITY DEFINER com verificação explícita de permissão,
-- porque substituir componentes exige apagar linhas (o RLS de delete é
-- restrito a owner/admin) e quem edita sites pode ser designer/comercial.
-- =====================================================================

create or replace function public.save_site_version(p_site uuid, p_doc jsonb, p_note text default null)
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
    from public.generated_sites where id = p_site for update;
  if not found or not public.can_write_org(v_site.organization_id) then
    raise exception 'Site não encontrado ou sem permissão' using errcode = '42501';
  end if;
  if v_site.status = 'archived' then
    raise exception 'Site arquivado não pode ser editado' using errcode = 'P0001';
  end if;

  select coalesce(max(version_number), 0) + 1 into v_num from public.site_versions where site_id = p_site;
  insert into public.site_versions (organization_id, site_id, version_number, snapshot, note, created_by)
  values (v_site.organization_id, p_site, v_num, p_doc, left(p_note, 200), auth.uid())
  returning id into v_version;

  delete from public.site_pages where site_id = p_site;
  insert into public.site_pages (organization_id, site_id, path, title, seo, sort_order)
  values (v_site.organization_id, p_site, '/', coalesce(left(p_doc #>> '{seo,title}', 200), 'Início'), coalesce(p_doc -> 'seo', '{}'::jsonb), 0)
  returning id into v_page;

  for v_section in select value from jsonb_array_elements(p_doc -> 'sections') loop
    insert into public.site_components (organization_id, page_id, type, variant, props, sort_order, is_visible)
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
  update public.generated_sites
     set theme = p_doc -> 'theme',
         seo = coalesce(p_doc -> 'seo', '{}'::jsonb),
         layout_variant = p_doc #>> '{theme,preset}',
         current_version_id = v_version,
         status = case when status in ('draft', 'generating', 'approved') then 'review'::public.site_status else status end,
         approved_by = case when status = 'approved' then null else approved_by end,
         approved_at = case when status = 'approved' then null else approved_at end
   where id = p_site;

  return v_num;
end;
$$;

create or replace function public.create_generated_site(p_company uuid, p_slug text, p_doc jsonb)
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
  select id, organization_id, niche_id, name into v_company from public.companies where id = p_company;
  if not found or not public.can_write_org(v_company.organization_id) then
    raise exception 'Empresa não encontrada ou sem permissão' using errcode = '42501';
  end if;

  -- slug único na plataforma: base, base-2, base-3...
  v_base := left(regexp_replace(regexp_replace(lower(coalesce(p_slug, '')), '[^a-z0-9-]+', '-', 'g'), '(^-+|-+$)', '', 'g'), 50);
  if char_length(v_base) < 3 then
    v_base := 'site-' || left(replace(p_company::text, '-', ''), 8);
  end if;
  v_slug := v_base;
  while exists (select 1 from public.generated_sites where slug = v_slug) loop
    v_n := v_n + 1;
    v_slug := v_base || '-' || v_n;
  end loop;

  insert into public.generated_sites (organization_id, company_id, niche_id, name, slug, status, created_by)
  values (v_company.organization_id, v_company.id, v_company.niche_id, v_company.name, v_slug, 'generating', auth.uid())
  returning id into v_site;

  perform public.save_site_version(v_site, p_doc, 'Gerado automaticamente');
  return v_site;
end;
$$;

revoke execute on function public.save_site_version(uuid, jsonb, text) from public, anon;
revoke execute on function public.create_generated_site(uuid, text, jsonb) from public, anon;
grant execute on function public.save_site_version(uuid, jsonb, text) to authenticated;
grant execute on function public.create_generated_site(uuid, text, jsonb) to authenticated;
