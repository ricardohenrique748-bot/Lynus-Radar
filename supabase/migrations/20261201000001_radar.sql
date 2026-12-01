-- =====================================================================
-- 0004 — Radar: nota de oportunidade, limite mensal de gasto com o
--        Google Places e apoio à listagem de empresas.
-- =====================================================================

alter table public.companies
  add column opportunity_score   smallint check (opportunity_score between 0 and 100),
  add column google_primary_type text;

create index companies_org_score_idx on public.companies (organization_id, opportunity_score desc nulls last);
create index companies_radar_search_idx on public.companies (radar_search_id);

-- ---------------------------------------------------------------------
-- Nota de oportunidade (0–100): quanto maior, melhor candidata a um site.
--   Situação do site ...... até 40  (sem site 40, fora do ar 35, só redes 30, não verificado 15, com site 0)
--   Movimento (avaliações)  até 25  (1–9: 8, 10–49: 15, 50–199: 20, 200+: 25)
--   Reputação (nota) ...... até 15  (≥4,5: 15, ≥4,0: 10, ≥3,5: 5)
--   Tem telefone .......... 10      (dá para contatar)
--   Em funcionamento ...... 10      (fechada temporária/definitivamente → nota 0)
-- ---------------------------------------------------------------------
create or replace function public.compute_opportunity_score(
  p_website_status public.website_status,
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

create or replace function public.set_company_opportunity_score()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.opportunity_score := public.compute_opportunity_score(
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
  before insert or update on public.companies
  for each row execute function public.set_company_opportunity_score();

-- recalcula as empresas que já existirem
update public.companies set opportunity_score = null;

-- ---------------------------------------------------------------------
-- Gasto do Radar no mês. Limite em organizations.settings → radar.monthly_limit_usd
-- (padrão US$ 10). A Edge Function consulta isto antes de chamar o Google.
-- ---------------------------------------------------------------------
create or replace function public.radar_month_usage(p_org uuid)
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
  if not public.is_org_member(p_org) then
    raise exception 'Acesso negado' using errcode = '42501';
  end if;

  select coalesce((settings -> 'radar' ->> 'monthly_limit_usd')::numeric, 10)
    into lim
    from public.organizations where id = p_org;

  return jsonb_build_object(
    'limit_usd', lim,
    'spent_usd', (
      select coalesce(sum(estimated_cost_usd), 0) from public.radar_searches
      where organization_id = p_org and created_at >= month_start
    ),
    'api_calls', (
      select coalesce(sum(api_calls), 0) from public.radar_searches
      where organization_id = p_org and created_at >= month_start
    ),
    'searches', (
      select count(*) from public.radar_searches
      where organization_id = p_org and created_at >= month_start
    )
  );
end;
$$;

revoke execute on function public.radar_month_usage(uuid) from public, anon;
grant execute on function public.radar_month_usage(uuid) to authenticated;
