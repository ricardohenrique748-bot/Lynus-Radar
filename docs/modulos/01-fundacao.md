# Módulo — Fundação (Etapa 2) e Dashboard (Módulo 1)

## Entregue

### Autenticação (Supabase Auth)
- Cadastro, login, logout, recuperação e redefinição de senha, troca de senha no perfil.
- Senha: mínimo 8 caracteres com letras e números (validado na UI e na configuração do Auth).
- Redirecionamento pós-login apenas para caminhos internos (`safeNext`, protege contra open redirect).
- Perfil (`profiles`) criado automaticamente por trigger no cadastro.

### Organizações (multi-tenant)
- Criação via RPC `create_organization` (o criador vira `owner`; limite de 10 por usuário).
- Troca de organização no menu lateral; a seleção fica no `localStorage` e o cache da organização anterior é descartado.
- Edição do nome (owner/admin); exclusão com confirmação digitada (owner) — remove todos os dados em cascata.

### Membros e convites
- Papéis: `owner`, `admin`, `manager`, `sales`, `designer`, `viewer`.
- Convite por link (token aleatório de 192 bits, validade de 7 dias, vinculado ao e-mail convidado). Nesta etapa o link é copiado e enviado manualmente; o envio por e-mail entra com a integração Resend (Etapa 6).
- Página pública `/convite/:token` → cadastro/login → aceite.
- Alteração de papel e remoção (owner/admin); só owners concedem ou retiram `owner`; a organização nunca fica sem owner.

### Dashboard
- Uma chamada RPC (`dashboard_metrics`) calcula tudo no banco, com RLS e verificação explícita de membro.
- Indicadores: empresas encontradas, sem site localizado, sites gerados/publicados, mensagens enviadas, leads em negociação, clientes conquistados, MRR, faturamento do mês, custos do mês, custo de IA (USD), inadimplência.
- Gráficos: receita × custos (12 meses, com alternativa em tabela) e funil comercial (11 etapas).
- Atualização automática a cada 60 s. Sem dados fictícios: com o banco vazio, mostra zeros e estados vazios explicativos. Os números passam a refletir dados reais à medida que os módulos de Radar, Sites, CRM e Financeiro forem gravando.

### Banco de dados
- Esquema completo das 10 áreas (ver `docs/ARQUITETURA.md` §4), já com RLS, índices, chaves estrangeiras, auditoria e regras de integridade:
  - registros filhos não podem apontar para registros de outra organização (`assert_same_org`);
  - site só pode ficar `published` com `approved_by`;
  - mensagem de saída só sai de rascunho/pendente com `approved_by`;
  - contatos com opt-out bloqueiam mensagens aprovadas/enfileiradas/enviadas;
  - imagem `ai_generated` nunca pode ser marcada como foto real da empresa;
  - fato `confirmed` exige fonte ou verificação humana;
  - deduplicação de empresas por `google_place_id` e `dedupe_key`.
- Dados de referência: plano **Site Essencial** (R$ 697 + R$ 79/mês) e 12 nichos com tipos do Google Places, diretrizes visuais e hipóteses de sistemas.

## Testes
- `npm run test:db`: 40 verificações de RLS e regras (isolamento entre organizações, papéis, auditoria, opt-out, aprovação, cascata).
- `npm test`: utilitários, proteção de redirecionamento, validação de ambiente e do contrato do dashboard.

## Pendências conhecidas
- Envio automático do convite por e-mail (Etapa 6, Resend).
- Tipos do banco escritos à mão para as tabelas usadas; gerar com `supabase gen types` ao avançar.
- Rate limiting de login é o padrão do Supabase Auth; limites próprios para Edge Functions entram com elas (Etapa 3).
