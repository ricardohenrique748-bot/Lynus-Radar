# Módulo — Radar de oportunidades (Etapa 3, parte 1)

## Entregue

### Telas
- **Radar** (`/radar`): escolha do nicho (ou termo livre), cidade, UF, bairro e quantidade (20/40/60 empresas). Mostra o custo máximo da busca antes de rodar, o gasto do mês contra o limite e o histórico das 20 últimas buscas (resultado, novas, custo, falhas).
- **Empresas** (`/empresas`): lista ordenada pela nota de oportunidade, com filtros por nome, cidade, situação do site, nicho e busca de origem (filtros ficam na URL). Paginação de 50.
- **Detalhe da empresa** (`/empresas/:id`): contato e endereço, presença digital, explicação da nota (pontos por critério), fontes consultadas com data e botão **Verificar site novamente**.
- Menu lateral agrupado: Plataforma, Prospecção (Radar, Empresas), Configurações.
- **Organização → Limite mensal do Radar** (owner/admin).
- **Login com Google** (opcional, aparece só com `VITE_AUTH_GOOGLE=true`).

### Edge Function `radar`
- `search`: Google Places **Text Search (New)**, campos mínimos (`X-Goog-FieldMask`), até 3 páginas.
- Bloqueia a busca se passar do limite mensal (`radar_month_usage`).
- Deduplicação por `google_place_id` e por chave nome + cidade + final do telefone. Repetir uma busca só atualiza o cache do Google (`places_refreshed_at`).
- Verificação do site (GET com timeout de 8 s, até 6 em paralelo, segue redirecionamentos, bloqueia endereços internos):
  - sem link → **Sem site localizado**; link de Instagram/Facebook/Linktree/WhatsApp → **Só redes sociais**;
  - respondeu (inclusive 401/403/429, que indicam bloqueio de robôs) → **Com site ativo**; 404/5xx/sem resposta → **Site fora do ar**.
- Registra a proveniência em `business_sources` (perfil do Google + cada verificação de site, com status HTTP).
- Grava status, custo estimado e erro em `radar_searches`. Erros do Google aparecem com a mensagem original.
- Usa o token do usuário: o RLS decide quem pode buscar e gravar.
- `recheck_website`: refaz a verificação de uma empresa.

### Nota de oportunidade (0–100)
Calculada no banco (`compute_opportunity_score`, por trigger — não pode ser alterada à mão):

| Critério | Pontos |
|---|---|
| Situação do site | sem site 40 · fora do ar 35 · só redes 30 · não verificado 15 · com site 0 |
| Nº de avaliações | 1–9: 8 · 10–49: 15 · 50–199: 20 · 200+: 25 |
| Nota no Google | ≥4,5: 15 · ≥4,0: 10 · ≥3,5: 5 |
| Tem telefone | 10 |
| Em funcionamento | 10 (empresa fechada → nota 0) |

## Testes
- `npm run test:db` — 13 novos testes SQL (nota, trigger, limite mensal, isolamento).
- `npm test` — lógica do Radar (deduplicação, classificação de links, SSRF, conversão do Google, validação) e espelho da nota.
- `npm run test:e2e:radar` — 23 verificações da Edge Function real contra um Google falso (ver `docs/SETUP.md` §6).

## Pendente (Etapa 3, parte 2)
- Dossiê com IA (Claude) a partir das fontes, com fatos e nível de confiança (`business_research`, `business_facts`). Requer a chave da Anthropic.
- Checagens extras de "sem site" (busca pelo nome, domínio provável).
