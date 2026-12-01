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
