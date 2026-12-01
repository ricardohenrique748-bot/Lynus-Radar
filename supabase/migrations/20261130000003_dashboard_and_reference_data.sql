-- =====================================================================
-- 0003 — Métricas do dashboard + dados de referência (nichos e planos)
-- =====================================================================

-- Executa com os privilégios de quem chama (RLS aplicado) e ainda valida
-- explicitamente que o usuário é membro da organização.
create or replace function public.dashboard_metrics(p_org uuid, p_months int default 12)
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
  if not public.is_org_member(p_org) then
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
      from public.companies where organization_id = p_org
    ),
    'sites', (
      select jsonb_build_object(
        'generated', count(*) filter (where status <> 'archived'),
        'in_review', count(*) filter (where status in ('review', 'approved')),
        'published', count(*) filter (where status = 'published'),
        'suspended', count(*) filter (where status = 'suspended')
      )
      from public.generated_sites where organization_id = p_org
    ),
    'leads', (
      select jsonb_build_object(
        'open', count(*) filter (where stage not in ('won', 'lost')),
        'negotiating', count(*) filter (where stage in ('interested', 'proposal_sent', 'negotiation')),
        'won', count(*) filter (where stage = 'won'),
        'lost', count(*) filter (where stage = 'lost'),
        'by_stage', coalesce((
          select jsonb_object_agg(s.stage, s.n)
          from (select stage, count(*) n from public.leads where organization_id = p_org group by stage) s
        ), '{}'::jsonb)
      )
      from public.leads where organization_id = p_org
    ),
    'messages', (
      select jsonb_build_object(
        'sent', count(*) filter (where direction = 'outbound' and status in ('sent', 'delivered', 'read')),
        'pending_approval', count(*) filter (where status = 'pending_approval'),
        'received', count(*) filter (where direction = 'inbound')
      )
      from public.messages where organization_id = p_org
    ),
    'customers', (
      select jsonb_build_object(
        'active', count(*) filter (where status = 'active'),
        'total', count(*)
      )
      from public.customers where organization_id = p_org
    ),
    'finance', jsonb_build_object(
      'revenue_total_cents', (
        select coalesce(sum(amount_cents), 0) from public.payments
        where organization_id = p_org and status = 'paid'
      ),
      'revenue_month_cents', (
        select coalesce(sum(amount_cents), 0) from public.payments
        where organization_id = p_org and status = 'paid' and paid_at >= month_start
      ),
      'mrr_cents', (
        select coalesce(sum(monthly_amount_cents), 0) from public.subscriptions
        where organization_id = p_org and status in ('active', 'past_due')
      ),
      'overdue_cents', (
        select coalesce(sum(amount_cents), 0) from public.payments
        where organization_id = p_org and (status = 'overdue' or (status = 'pending' and due_date < current_date))
      ),
      'expenses_month_cents', (
        select coalesce(sum(amount_cents), 0) from public.expenses
        where organization_id = p_org and currency = 'BRL' and incurred_on >= month_start
      ),
      'ai_cost_month_usd', (
        select coalesce(sum(cost_usd), 0) from public.ai_usage
        where organization_id = p_org and created_at >= month_start
      )
    ),
    'monthly', (
      select coalesce(jsonb_agg(row_to_json(m) order by m.month), '[]'::jsonb)
      from (
        select
          to_char(gs.month, 'YYYY-MM') as month,
          (select coalesce(sum(amount_cents), 0) from public.payments p
            where p.organization_id = p_org and p.status = 'paid'
              and p.paid_at >= gs.month and p.paid_at < gs.month + interval '1 month') as revenue_cents,
          (select coalesce(sum(amount_cents), 0) from public.expenses e
            where e.organization_id = p_org and e.currency = 'BRL'
              and e.incurred_on >= gs.month and e.incurred_on < gs.month + interval '1 month') as expenses_cents,
          (select coalesce(sum(cost_usd), 0) from public.ai_usage a
            where a.organization_id = p_org
              and a.created_at >= gs.month and a.created_at < gs.month + interval '1 month') as ai_cost_usd,
          (select count(*) from public.companies c
            where c.organization_id = p_org
              and c.created_at >= gs.month and c.created_at < gs.month + interval '1 month') as companies_found,
          (select count(*) from public.leads l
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

revoke execute on function public.dashboard_metrics(uuid, int) from public, anon;
grant execute on function public.dashboard_metrics(uuid, int) to authenticated;

-- ---------------------------------------------------------------------
-- Plano inicial (preços definidos pela Lynus Tech)
-- ---------------------------------------------------------------------
insert into public.plans (code, name, description, setup_price_cents, monthly_price_cents, includes_domain, features)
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
insert into public.niches (slug, name, google_place_types, search_keywords, design_guidelines, suggested_systems) values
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
