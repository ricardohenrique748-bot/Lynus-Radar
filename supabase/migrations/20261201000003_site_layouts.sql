-- =====================================================================
-- 0006 — Layouts: layout_variant passa a guardar o layout visual do site
-- (aurora, editorial, brutal, suave, luxo, bloco), usado para não repetir.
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
         layout_variant = coalesce(p_doc #>> '{theme,layout}', 'aurora'),
         current_version_id = v_version,
         status = case when status in ('draft', 'generating', 'approved') then 'review'::public.site_status else status end,
         approved_by = case when status = 'approved' then null else approved_by end,
         approved_at = case when status = 'approved' then null else approved_at end
   where id = p_site;

  return v_num;
end;
$$;


update public.generated_sites s
   set layout_variant = coalesce(v.snapshot #>> '{theme,layout}', 'aurora')
  from public.site_versions v
 where v.id = s.current_version_id;
