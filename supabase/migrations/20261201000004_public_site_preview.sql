-- =====================================================================
-- 0007 — Prévia pública de sites (/p/:slug) somente leitura para envio
-- no WhatsApp ao cliente (sem precisar de login).
-- =====================================================================

create or replace function public.get_public_site_preview(p_slug text)
returns table (
  slug text,
  name text,
  status public.site_status,
  snapshot jsonb
)
language sql
stable
security definer
set search_path = ''
as $$
  select s.slug, s.name, s.status, v.snapshot
  from public.generated_sites s
  join public.site_versions v
    on v.id = coalesce(
      case when s.status = 'published' then s.published_version_id end,
      s.current_version_id
    )
  where s.slug = lower(trim(coalesce(p_slug, '')))
    and s.status in ('review', 'approved', 'published')
  limit 1;
$$;

revoke all on function public.get_public_site_preview(text) from public;
grant execute on function public.get_public_site_preview(text) to anon, authenticated;
