# Módulo — Gerador de sites (Etapa 4, versão 1: modelos sem IA)

## Entregue
- **`packages/site-kit`** (TypeScript puro, sem dependências): tipos do documento do site, modelos por nicho (barbearia, salão, clínica, restaurante, oficina, academia e genérico; os demais nichos usam o mais parecido), gerador determinístico (empresa + semente → site) e renderizador para um HTML único, responsivo, sem JavaScript.
  - Dados factuais (nome, endereço, telefone, WhatsApp, nota e nº de avaliações do Google) vêm sempre do banco. Sem avaliação ou endereço, a seção não é criada.
  - WhatsApp só quando o telefone é celular.
  - Todo texto é escapado; links só http(s); cores só hex; fontes só da lista permitida.
- **Banco** (`20261201000002_sites.sql`): `create_generated_site` (slug único com sufixo) e `save_site_version` (valida o documento, grava a versão, substitui página/componentes e volta o site para revisão se estava aprovado). Tudo atômico, com checagem explícita de permissão.
- **Telas**
  - Empresa → **Gerar site** (e lista dos sites daquela empresa).
  - Empresas → marcar até **10** e **Gerar N sites** de uma vez.
  - **Sites** (`/sites`): cartões com miniatura real.
  - **Página do site** (`/sites/:id`): prévia em tela cheia (computador/celular), **Outra variação**, **Aprovar**, **Baixar HTML** e **Excluir** (owner/admin). O painel de edição manual foi removido a pedido do usuário (01/12/2026); as versões continuam sendo gravadas no banco.
  - **Excluir** também na lista de sites (com confirmação; site publicado não pode ser excluído).

## Testes
- `npm run test:db`: 17 testes de sites.
- `npm test`: 10 testes do site-kit (determinismo, dados reais, XSS, links e cores perigosos, documentos inválidos).

## Próximos passos
- Textos personalizados com IA (Claude), quando houver `ANTHROPIC_API_KEY`.
- Fotos com licença registrada (`media_assets`).
- Novos tipos: link na bio e página de vendas.
- Publicação com subdomínio e domínio próprio: Etapa 5.
