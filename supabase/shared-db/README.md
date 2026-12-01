# Compartilhando o Supabase com outro sistema (schema isolado `lynus`)

Para rodar o **Lynus Radar** no mesmo projeto Supabase de outro sistema (ex.: Localiza no schema `public`) **sem risco de conflito de tabelas, triggers ou histórico de migrações**:

## 1. Criar o schema isolado `lynus`
1. Abra o **SQL Editor** do projeto `fehnfwifgxgcndncqohf` no Supabase Dashboard.
2. Cole e execute todo o conteúdo de `supabase/shared-db/lynus_schema.sql`.
   - Ele cria apenas o schema `lynus` e nunca altera nem apaga nada no schema `public`.
   - O trigger de novos usuários usa nome próprio (`lynus_on_auth_user_created`) e não bloqueia cadastros do outro sistema.
   - **Não rode `supabase db push` nem `supabase db reset`** neste projeto compartilhado para não conflitar com as migrações do outro sistema.

## 2. Expor o schema `lynus` na API
1. No Supabase Dashboard, vá em **Project Settings → Data API (API) → Exposed schemas**.
2. Adicione `lynus` à lista (ficando: `public, graphql_public, lynus`) e salve.

## 3. URLs de autenticação
1. Vá em **Authentication → URL Configuration → Redirect URLs**.
2. Adicione (sem remover as URLs do sistema da Localiza):
   - `http://localhost:5173/**`
   - `https://<url-do-seu-painel-na-vercel-ou-netlify>/**`

## 4. Variáveis do painel (`apps/admin/.env` e na Vercel/Netlify)
```env
VITE_SUPABASE_URL=https://fehnfwifgxgcndncqohf.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_v7UvK1A-gXXS8Ybomt6pMQ_d77YvoyV
VITE_SUPABASE_SCHEMA=lynus
```

## 5. Edge Function `radar` (quando quiser buscar empresas no Google Places pela nuvem)
```bash
npx supabase login
npx supabase secrets set --project-ref fehnfwifgxgcndncqohf LYNUS_DB_SCHEMA=lynus GOOGLE_MAPS_API_KEY=<sua-chave-google>
npx supabase functions deploy radar --project-ref fehnfwifgxgcndncqohf --no-verify-jwt
```
