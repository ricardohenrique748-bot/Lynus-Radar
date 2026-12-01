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

## Visual e animações (01/12/2026)
- Visual moderno: topo escuro com manchas de cor, grade, faixa de serviços correndo, cartões com borda em degradê, seção de diferenciais escura, faixa de avaliações.
- **Animações com Motion** (motion.dev, versão fixa 14.14.0 via CDN): título palavra a palavra, cartões em sequência ao rolar, nota do Google contando até o valor real, efeito de profundidade no topo e barra de progresso de leitura. Se o Motion não carregar em 2,5 s, o site aparece normalmente; respeita "reduzir movimento".
- **Ilustrações do ramo** (`motifs.ts`): animais para veterinária e pet shop, livros para escola, dentes para odontologia, tesoura e pente para barbearia, comida, peças de carro, academia, saúde. O tema é detectado pelo nome e pelo tipo do Google e salvo em `theme.motif`; sites antigos deduzem pelo nome.

## Layouts (01/12/2026)
Seis layouts com estrutura, tipografia e estilo próprios (`packages/site-kit/src/layouts/`): **Aurora** (escuro, gradientes, vidro), **Editorial** (claro, revista, serifas), **Brutal** (bordas grossas, sombras duras), **Suave** (pastel, ondas, bolhas), **Luxo** (preto e dourado, linhas finas) e **Bloco** (faixas de cor, tipografia gigante, carrossel).
- Ao gerar, o painel usa o **layout menos usado** na organização; no lote, cada site sai num layout diferente.
- **Outra variação** troca para outro layout (nunca o atual).
- O layout fica em `theme.layout` e em `generated_sites.layout_variant` (migração `20261201000003`). Sites antigos, sem layout salvo, continuam no Aurora.
- Partes comuns (segurança, ícones, Motion, ilustrações, estrutura da página) ficam em `shared.ts`.

## Testes
- `npm run test:db`: 17 testes de sites.
- `npm test`: 10 testes do site-kit (determinismo, dados reais, XSS, links e cores perigosos, documentos inválidos).

## Próximos passos
- Textos personalizados com IA (Claude), quando houver `ANTHROPIC_API_KEY`.
- Fotos com licença registrada (`media_assets`).
- Novos tipos: link na bio e página de vendas.
- Publicação com subdomínio e domínio próprio: Etapa 5.
