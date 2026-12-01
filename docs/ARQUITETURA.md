# Lynus Tech — Plataforma de Prospecção e Criação de Sites

Documento de arquitetura (Etapa 1). Atualizado em 01/12/2026.

> **Uso interno da Lynus Tech.** A plataforma não será vendida a terceiros: não há planos, assinaturas ou limites de uso da *plataforma*. (Os planos de `plans` são os serviços que a Lynus vende aos seus clientes de sites.)

---

## 1. Análise do ambiente

| Item | Situação |
|---|---|
| Pasta do projeto | Vazia — projeto iniciado do zero (nenhuma funcionalidade existente a preservar) |
| Node.js / npm | v26.13 / 11.20 |
| Git | 2.56 (repositório inicializado, branch `main`) |
| Docker | 29.9 — usado para testar as migrações SQL localmente |
| Supabase CLI | Não instalado → usar `npx supabase` |
| Wrangler (Cloudflare) | Não instalado → usar `npx wrangler` (Etapa 5) |
| Projeto Supabase | **Não existe ainda** — precisa ser criado em supabase.com |
| Conta Cloudflare | **Não informada** — necessária na Etapa 5 |

Observação: a pasta está dentro do OneDrive. A sincronização de `node_modules` deixa o OneDrive lento e pode corromper arquivos. Recomendo mover o projeto para fora do OneDrive (ex.: `C:\dev\lynus`) e usar o GitHub como backup.

---

## 2. Visão geral

```
                 ┌──────────────────────────────────────────────┐
                 │  Painel administrativo (React + Vite + TS)   │
                 │  apps/admin  →  Cloudflare Pages             │
                 └───────────────┬──────────────────────────────┘
                                 │ supabase-js (JWT do usuário, RLS)
                                 ▼
 ┌──────────────────────────────────────────────────────────────────┐
 │ Supabase                                                         │
 │  • Auth (e-mail/senha, magic link)                               │
 │  • PostgreSQL + RLS (isolamento por organização)                 │
 │  • Storage (logos, fotos, mídias)                                │
 │  • Edge Functions (Deno) — ÚNICO lugar com chaves de API:        │
 │      radar-search · research-company · generate-site ·           │
 │      publish-site · domain-connect · send-message ·              │
 │      billing-webhook · whatsapp-webhook                          │
 │  • pg_cron + filas (pgmq) para jobs longos e limites de envio    │
 └───────┬───────────────┬───────────────┬──────────────┬───────────┘
         │               │               │              │
   Google Places   Claude / OpenAI   Meta (WhatsApp,  Asaas / Stripe
   (Radar)         (pesquisa, copy,  Instagram)       (cobrança)
                   imagens)          Resend (e-mail)
                                 │
                                 ▼ publish-site gera HTML estático
 ┌──────────────────────────────────────────────────────────────────┐
 │ Cloudflare (sites dos clientes)                                  │
 │  • R2: /sites/{site_id}/{version}/index.html, assets             │
 │  • Worker "site-runtime": Host → site_id → serve do R2 (cache)   │
 │  • Cloudflare for SaaS (Custom Hostnames): domínio próprio + SSL │
 │  • Subdomínio padrão: {slug}.<dominio-neutro-da-plataforma>      │
 └──────────────────────────────────────────────────────────────────┘
```

### Decisões principais

1. **Sem backend próprio (sem NestJS).** Toda lógica sensível roda em Edge Functions do Supabase; o restante é RLS + funções SQL. Menos infraestrutura, custo baixo.
2. **Segredos só no servidor.** O frontend recebe apenas a `anon key` pública do Supabase. Chaves do Google, Anthropic, OpenAI, Meta, Cloudflare e gateway de pagamento ficam em `supabase secrets`.
3. **Multi-tenant por `organization_id`.** Todas as tabelas de negócio têm `organization_id` e políticas RLS baseadas em `organization_members`. Uma organização = uma agência/equipe usando a plataforma (inicialmente a própria Lynus Tech, mas preparado para vender o SaaS a outras agências).
4. **Site = documento JSON versionado, publicado como HTML estático.** O editor altera `site_pages`/`site_components` (JSON de props + tema). Ao publicar, uma Edge Function renderiza HTML/CSS estático com a biblioteca de componentes e envia ao R2. Vantagens: sites muito rápidos, SEO bom, custo quase zero por site, isolamento total entre clientes, rollback instantâneo (basta apontar para outra versão).
5. **Uma infraestrutura para todos os sites.** Um único Worker atende todos os domínios (o mapeamento hostname→site fica no KV da Cloudflare, sincronizado na publicação). Domínios próprios via *Custom Hostnames* com SSL automático. Nada de hospedagem manual por cliente.
6. **Os sites dos clientes não carregam a marca Lynus Tech**: o subdomínio de demonstração usa um domínio neutro (ex.: `site-demo.com.br`, a registrar) e nenhum rodapé ou metadado da plataforma.
7. **Proveniência obrigatória dos dados.** Cada informação sobre uma empresa vira um registro em `business_facts` com fonte, data e confiança (`confirmed`/`unconfirmed`/`not_found`). O gerador de sites só usa fatos `confirmed` (ou `unconfirmed` com aprovação humana explícita) e nunca inventa dados.
8. **Revisão humana antes de qualquer ação externa.** Publicação exige `approved_by`; mensagens exigem aprovação (`pending_approval → approved`) antes de entrar na fila de envio.

---

## 3. Estrutura de pastas

```
/
├── apps/
│   ├── admin/                  # Painel (React + Vite + TS + Tailwind)  ← Etapa 2
│   │   └── src/
│   │       ├── components/     # UI reutilizável (ui/, layout/)
│   │       ├── features/       # Um diretório por módulo (auth, dashboard, radar, crm…)
│   │       ├── lib/            # supabase client, env, formatação
│   │       ├── providers/      # Auth, Organização
│   │       └── types/          # Tipos do banco
│   └── site-runtime/           # Worker Cloudflare que serve os sites     ← Etapa 5
├── packages/
│   └── site-kit/               # Biblioteca de seções/temas + renderizador HTML ← Etapa 4
│                               # (compartilhada entre editor e publish-site)
├── supabase/
│   ├── migrations/             # Esquema versionado
│   ├── functions/              # Edge Functions (Deno)                  ← Etapas 3–7
│   ├── seed.sql
│   └── tests/                  # Testes SQL de RLS e regras
└── docs/                       # Arquitetura e documentação por módulo
```

---

## 4. Banco de dados

Todas as tabelas de negócio: `id uuid`, `organization_id`, `created_at`, `updated_at` (trigger), RLS habilitado. Valores monetários em centavos (`bigint`). Detalhes completos nas migrações em `supabase/migrations/`.

### Identidade e organizações
| Tabela | Função |
|---|---|
| `auth.users` (Supabase) + `profiles` | Usuários ("users"); perfil criado por trigger no cadastro |
| `organizations` | Organização (tenant) |
| `organization_members` | Vínculo usuário↔organização com papel: `owner`, `admin`, `manager`, `sales`, `designer`, `viewer` |
| `organization_invitations` | Convites por link com token e expiração |
| `audit_logs` | Histórico de alterações (trigger genérico grava antes/depois) |

### Prospecção e inteligência
| Tabela | Função |
|---|---|
| `niches` | Nichos (globais ou da organização): tipos do Google Places, palavras-chave, diretrizes visuais, sistemas sugeridos |
| `radar_searches` | Cada pesquisa do Radar: parâmetros, status, resultados, custo estimado |
| `companies` | Empresas encontradas. Deduplicação por `google_place_id` e por `dedupe_key` (nome normalizado + telefone/cidade). Situação do site: `unknown`, `has_site`, `site_offline`, `no_site_found`, `limited_presence` |
| `business_research` | Dossiê (uma execução de pesquisa por empresa) |
| `business_sources` | Cada fonte consultada: tipo, URL, data, status HTTP, trecho |
| `business_facts` | Cada dado coletado: campo, valor, **confiança**, fonte, data, quem verificou |

### Sites e publicação
| Tabela | Função |
|---|---|
| `generated_sites` | Site de uma empresa: slug, tema (cores/fontes), status, versão atual/publicada, aprovação |
| `site_pages` | Páginas do site |
| `site_components` | Seções/componentes da página (tipo, variante, props JSON, ordem) |
| `site_versions` | Snapshot imutável do site a cada salvamento/publicação |
| `media_assets` | Mídias com **licença e origem** (`company_provided`, `stock_licensed`, `ai_generated`…) e indicador `is_real_company_photo` |
| `domains` | Domínios: hostname, status de verificação, SSL, id do custom hostname na Cloudflare |
| `deployments` | Cada publicação/despublicação, versão, URL, erro |

### Comercial
| Tabela | Função |
|---|---|
| `leads` | Oportunidade por empresa com etapa do funil (11 etapas), responsável, próximo contato |
| `lead_activities` | Histórico: notas, ligações, mudanças de etapa (automática por trigger) |
| `tasks` | Tarefas e próximos contatos |
| `campaigns` | Campanhas por canal com limite diário |
| `conversations` / `messages` | Conversas e mensagens com fluxo de aprovação e status de entrega |
| `contact_opt_outs` | Lista de opt-out por canal (bloqueio obrigatório antes de enviar) |
| `proposals` | Propostas (itens, criação, mensalidade, validade) |
| `system_opportunities` | Módulo 9: hipóteses de sistemas personalizados por empresa |

### Financeiro
| Tabela | Função |
|---|---|
| `plans` | Planos (seed: Site Essencial R$ 697 + R$ 79/mês) |
| `customers` | Clientes conquistados (CPF/CNPJ, cobrança) |
| `contracts` | Contratos |
| `subscriptions` | Assinaturas recorrentes |
| `payments` | Pagamentos (criação, mensalidade, domínio, projeto) — sincronizados por webhook do gateway |
| `expenses` | Custos de infraestrutura, domínios, APIs |
| `ai_usage` | Cada chamada de IA: provedor, modelo, tokens, custo em USD |

### Segurança no banco
- Funções `is_org_member(org)` e `has_org_role(org, papéis[])` (`security definer`, `search_path` fixo) usadas por todas as políticas.
- Leitura: qualquer membro. Escrita: membros exceto `viewer`. Exclusão: `owner`/`admin`. Auditoria: leitura apenas `owner`/`admin`, escrita só por trigger.
- Proteção contra remover/rebaixar o último `owner`.
- Criação de organização e aceite de convite apenas via funções RPC validadas.
- Sem SQL dinâmico a partir de entrada de usuário; supabase-js usa consultas parametrizadas.

---

## 5. Integrações

| Integração | Uso | Observações |
|---|---|---|
| **Supabase** | Auth, banco, storage, edge functions, cron | Obrigatória desde a Etapa 2 |
| **Google Places API (New)** | Radar: Text Search / Nearby Search por nicho+região; campos `websiteUri`, telefone, endereço, avaliações | Ver restrições de cache abaixo |
| **Verificação HTTP própria** | Confirmar se o site informado está no ar (HEAD/GET com timeout, SSL, redirecionamentos) | Sem custo |
| **Anthropic Claude API** | Pesquisa/síntese do dossiê, estrutura e textos do site, mensagens, hipóteses de sistemas | Saída estruturada (JSON) validada com schema |
| **OpenAI API** | Geração de imagens ilustrativas (marcadas como `ai_generated`) e alternativa de texto | Opcional |
| **Instagram Graph API — Business Discovery** | Dados públicos (bio, nº de posts, mídias) de contas comerciais/criador | Exige conta Instagram Business própria + app Meta aprovado. Não funciona para perfis pessoais |
| **Facebook Pages** | Dados públicos de páginas | Exige "Page Public Content Access" (revisão da Meta — difícil de obter). Alternativa: link informado manualmente |
| **WhatsApp Business Platform (Cloud API)** | Envio de mensagens | **Ver risco R1** |
| **Resend** (ou Amazon SES) | E-mail de prospecção e transacional | Domínio próprio com SPF/DKIM/DMARC |
| **Cloudflare** R2 + Workers + KV + *Cloudflare for SaaS* | Hospedagem, domínios próprios, SSL automático | Etapa 5 |
| **Gateway de pagamento** — recomendado **Asaas** (alternativas: Mercado Pago, Stripe) | Pix, boleto, cartão recorrente, webhooks | Etapa 7 |
| **Registro de domínios** | Registro.br (`.com.br`) não tem API de revenda simples | Na Etapa 5: cliente registra ou a Lynus registra manualmente; a plataforma só valida o DNS |

---

## 6. Custos estimados (a confirmar nas páginas oficiais antes de contratar)

Valores aproximados em USD, com base nas tabelas públicas conhecidas. Eles mudam com frequência, então cada integração paga será reapresentada com o preço vigente antes de ser ativada.

| Serviço | Plano inicial | Custo mensal estimado |
|---|---|---|
| Supabase | Free para desenvolvimento → Pro em produção | US$ 0 → US$ 25 |
| Cloudflare Workers Paid + R2 + KV | Workers Paid; R2 tem 10 GB grátis | ~US$ 5 |
| Cloudflare for SaaS (domínios próprios) | 100 hostnames grátis, depois ~US$ 0,10/hostname | US$ 0 até 100 clientes |
| Domínio neutro da plataforma | `.com.br` | ~R$ 40/ano |
| Google Places (New) | Cota gratuita mensal por SKU; Text Search com campos de contato fica na faixa "Enterprise" (~US$ 35 por 1.000 chamadas, cada chamada retorna até 20 empresas) | ~US$ 0–50 com uso moderado e campos mínimos |
| Claude API | Dossiê + site + mensagens ≈ 30–80 mil tokens por empresa | ~US$ 0,10–0,50 por site gerado |
| OpenAI imagens | Opcional, por imagem gerada | ~US$ 0,02–0,20 por imagem |
| WhatsApp Cloud API | Cobrança por mensagem de template (marketing no Brasil ≈ US$ 0,06) | Proporcional ao volume |
| Resend | 3.000 e-mails/mês grátis → US$ 20 | US$ 0–20 |
| Asaas | Sem mensalidade; taxa por cobrança (Pix ~R$ 1–2; boleto ~R$ 2–3; cartão %) | Proporcional |

**Custo fixo para operar em produção: aproximadamente US$ 35–60/mês**, mais custos variáveis por site gerado (< US$ 1). Com o plano Site Essencial (R$ 697 + R$ 79/mês), o custo direto por cliente é baixo; a margem depende principalmente do tempo humano de revisão.

---

## 7. Cronograma

Estimativa para 1 desenvolvedor com assistência de IA. Cada etapa termina com testes e documentação.

| Etapa | Conteúdo | Duração | Depende de |
|---|---|---|---|
| 1 | Arquitetura (este documento) | concluída | — |
| 2 | Fundação: auth, organizações, membros/convites, esquema completo + RLS, dashboard real | 1–2 semanas | Projeto Supabase |
| 3 | Radar (Google Places, deduplicação, checagem de site, **nota de oportunidade 0–100**) + Inteligência (dossiê com proveniência) + **login com Google** | Radar + nota + login Google: **concluídos** (01/12/2026). Dossiê com IA: pendente | Chave Google; chave Anthropic; app Meta (opcional) |
| 4 | site-kit (biblioteca de seções e temas por nicho), gerador com IA, **geração em lote (até 10 empresas)**, **novos tipos: link na bio e página de vendas**, **gerador de teste rápido** (nome + ramo → prévia, sem cadastrar empresa), editor visual com versões | v1 sem IA **concluída** (01/12/2026): modelos, gerador, lote, editor, versões. Pendente: IA, link na bio, página de vendas | Etapa 3 |
| 5 | Worker de publicação, R2, subdomínios, domínios próprios, SSL, suspensão | 2–3 semanas | Conta Cloudflare + domínio neutro |
| 6 | CRM (kanban, atividades, tarefas, lembretes), **precificação (porte + adicionais → valor sugerido) e proposta automática**, **contrato com dados do cliente e assinatura eletrônica**, **meta diária e contador de abordagens**, mensagens com aprovação, opt-out | 2–3 semanas | Resend; decisão sobre WhatsApp |
| 7 | Cobrança dos clientes de sites (mensalidades), webhooks de pagamento, custos, rentabilidade | 1–2 semanas | Conta Asaas |
| 8 | Testes de segurança, carga, responsividade, E2E (Playwright) | 1–2 semanas | Todas |

**Total: 15 a 24 semanas** até a versão completa (as adições de 01/12/2026 acrescentam cerca de 2–3 semanas).

---

## 8. Riscos e dependências

| # | Risco | Impacto | Mitigação |
|---|---|---|---|
| R1 | **Política do WhatsApp Business Platform exige opt-in prévio** do destinatário para mensagens iniciadas pela empresa. Abordagem fria em massa pela API viola a política e pode banir o número. | Alto | Primeiro contato por **e-mail** (B2B, com opt-out) ou por **envio manual assistido** (a plataforma gera a mensagem e um link `wa.me`; uma pessoa envia pelo app). API do WhatsApp só depois que o lead responder ou consentir. |
| R2 | **Termos do Google Maps Platform** proíbem guardar a maior parte do conteúdo do Places além de cache temporário (o `place_id` pode ser guardado sem limite). | Médio | Guardar `place_id` permanentemente e dados de contato como cache com `places_refreshed_at`; reconsultar antes de usar; dados confirmados por outras fontes (site, informação do próprio cliente) ficam como fatos próprios. |
| R3 | **LGPD** — dados de MEIs e profissionais liberais são dados pessoais. | Alto | Base legal de legítimo interesse documentada (LIA), opt-out em toda mensagem, `contact_opt_outs` aplicado antes de cada envio, retenção limitada de leads perdidos, canal para pedidos do titular. |
| R4 | "Sem site no Google" ≠ "sem site". | Médio | Status `no_site_found` (nunca "não possui"); checagens adicionais (busca do nome, redes sociais, domínio provável) e confirmação humana. |
| R5 | Uso de fotos do Instagram/Facebook sem licença. | Alto | `media_assets` exige origem e licença; imagens públicas coletadas ficam como **referência** e só são usadas no site com autorização registrada. |
| R6 | IA "inventar" informações no site. | Alto | Gerador recebe apenas fatos aprovados; saída validada por schema; textos factuais (endereço, telefone, serviços) vêm do banco, não do modelo; revisão obrigatória antes de publicar. |
| R7 | Sites com cara de template. | Médio | Biblioteca com variantes por seção, tokens de tema por nicho, combinação controlada pela IA a partir de diretrizes de design. |
| R8 | Acesso às APIs da Meta (app review) é lento e incerto. | Médio | Módulos funcionam sem Meta; Instagram/Facebook entram como fonte opcional. |
| R9 | Custos de API escalando. | Médio | `ai_usage` + limites por organização, cache de pesquisas, campos mínimos no Places, alertas no dashboard. |
| R10 | Projeto dentro do OneDrive. | Baixo | Mover para fora do OneDrive; versionar no GitHub. |

### Dependências do usuário (o que preciso de você)

1. **Agora:** criar um projeto no Supabase (free) e informar `URL` e `anon key` no `.env` do admin; aplicar as migrações (`npx supabase db push`).
2. **Etapa 3:** chave do Google Maps Platform (com faturamento ativo) e chave da Anthropic.
3. **Etapa 5:** conta Cloudflare e escolha/registro de um domínio neutro para os subdomínios de demonstração.
4. **Etapa 6:** decisão sobre a estratégia de WhatsApp (R1) e domínio de e-mail para o Resend.
5. **Etapa 7:** escolha do gateway (recomendado Asaas) e conta criada.
