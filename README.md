# Lynus Radar — plataforma de prospecção e criação de sites

Plataforma SaaS da Lynus Tech para encontrar empresas com presença digital deficiente, pesquisar dados reais com proveniência, gerar e publicar sites profissionais com IA, prospectar com aprovação humana e gerir clientes e receitas.

- Arquitetura, banco, integrações, custos, cronograma e riscos: [docs/ARQUITETURA.md](docs/ARQUITETURA.md)
- Como rodar: [docs/SETUP.md](docs/SETUP.md)
- Módulos entregues: [docs/modulos/](docs/modulos/)

## Status

| Etapa | Situação |
|---|---|
| 1. Arquitetura | ✅ |
| 2. Fundação (auth, organizações, membros, esquema + RLS, dashboard) | ✅ |
| 3. Radar + Inteligência empresarial | próximo |
| 4–8 | planejado |

## Stack
React 19 + Vite + TypeScript + Tailwind 4 · Supabase (Postgres, Auth, Storage, Edge Functions) · Cloudflare (R2, Workers, Custom Hostnames) · Claude / OpenAI.
