# Setup e execução

## Requisitos
- Node.js 20+ (testado com 26) e npm
- Docker (para o Supabase local e os testes de banco)

## 1. Instalar dependências
```bash
npm install
```

## 2a. Desenvolvimento com Supabase local (recomendado)
```bash
npx supabase start          # sobe Postgres, Auth, Storage, Studio em Docker e aplica supabase/migrations
npx supabase status         # mostra API URL e a chave pública (anon/publishable)
```
Crie `apps/admin/.env` a partir de `apps/admin/.env.example` com:
```
VITE_SUPABASE_URL=http://127.0.0.1:55321
VITE_SUPABASE_ANON_KEY=<chave pública mostrada pelo status>
```
- Studio (banco visual): http://127.0.0.1:55323
- E-mails de autenticação (confirmação, redefinição de senha): http://127.0.0.1:55324 (Mailpit)

As portas locais usam a faixa 553xx para não conflitar com outros projetos Supabase na máquina.

Para recriar o banco do zero: `npx supabase db reset`.

## 2b. Projeto Supabase na nuvem
1. Crie o projeto em https://supabase.com (região São Paulo — `sa-east-1`).
2. `npx supabase login` e `npx supabase link --project-ref <ref>`
3. `npx supabase db push` (aplica as migrações)
4. Em *Authentication → URL Configuration*: Site URL = URL do painel; adicione `https://<painel>/**` em Redirect URLs.
5. Em *Authentication → Providers → Email*: mantenha "Confirm email" ligado; senha mínima 8 com letras e números.
6. Preencha `apps/admin/.env` com a URL e a chave **pública** do projeto.

Nunca coloque a `service_role`/`secret` key no frontend.

## 3. Rodar o painel
```bash
npm run dev          # http://localhost:5173
```

## 4. Testes
```bash
npm test             # testes unitários do painel (Vitest)
npm run typecheck    # TypeScript
npm run test:db      # migrações + 40 testes de RLS/regras num Postgres descartável (Docker)
npm run build        # build de produção
```

## 5. Tipos do banco
Após alterar migrações:
```bash
npx supabase gen types typescript --local > apps/admin/src/types/database.ts
```

## 6. Radar (Google Maps)
A busca roda na Edge Function `supabase/functions/radar`. A chave do Google **nunca** vai para o navegador.

1. Google Cloud Console → crie um projeto → ative o faturamento.
2. Ative a **Places API (New)** → *Credenciais* → crie uma chave de API e restrinja-a à Places API (New).
3. Cadastre a chave como segredo:
   - **Local:** crie `supabase/functions/.env` com `GOOGLE_MAPS_API_KEY=...` e rode `npx supabase functions serve --env-file supabase/functions/.env`
   - **Nuvem:** `npx supabase secrets set GOOGLE_MAPS_API_KEY=...` e `npx supabase functions deploy radar`
4. Ajuste o limite mensal em *Organização → Limite mensal do Radar* (padrão US$ 10).

Custo estimado: ~US$ 0,035 por chamada (até 20 empresas). O Google dá uma cota grátis mensal por SKU — confira os valores atuais na página de preços da Google Maps Platform antes de usar em volume.

Sem a chave, a tela do Radar mostra o passo a passo e nenhuma chamada é feita.

### Testar o Radar sem gastar
Um servidor falso imita o Google Places:
```bash
node supabase/tests/mock-places.mjs                                         # terminal 1
npx supabase functions serve --env-file supabase/tests/radar-test.env       # terminal 2
npm run test:e2e:radar                                                      # terminal 3
```

## 7. Login com Google (opcional)
1. Google Cloud Console → *APIs e serviços → Credenciais* → **ID do cliente OAuth** (aplicativo da Web).
   - URI de redirecionamento autorizado: `https://<projeto>.supabase.co/auth/v1/callback`
2. Supabase → *Authentication → Providers → Google*: cole o Client ID e o Client Secret e ative.
3. No `apps/admin/.env`: `VITE_AUTH_GOOGLE=true` (o botão "Continuar com Google" só aparece com isso ligado).
