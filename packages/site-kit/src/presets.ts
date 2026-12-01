import type { Item, Palette, Theme } from './types'

/**
 * Modelos por nicho. Os textos são ponto de partida sob medida para negócios locais
 * e NÃO afirmam fatos desconhecidos (anos de mercado, prêmios, preços).
 * Marcadores suportados: {nome}, {local}, {cidade}.
 */
export interface NichePreset {
  slug: string
  label: string
  /** Layouts recomendados para o nicho (em ordem de afinidade). */
  layouts: string[]
  palettes: Array<{ name: string; palette: Palette }>
  fonts: Array<Theme['fonts']>
  radius: Theme['radius']
  eyebrows: string[]
  headlines: string[]
  subheadlines: string[]
  about: string[]
  servicesTitle: string
  servicesIntro: string
  services: Item[]
  differentials: Item[]
  ctaLabel: string
  contactText: string
}

const light = (primary: string, accent: string, bg = '#ffffff', surface = '#f6f7f8', text = '#16181a', muted = '#59616b'): Palette => ({
  primary,
  primaryText: '#ffffff',
  accent,
  bg,
  surface,
  text,
  muted,
})

const dark = (primary: string, accent: string, bg = '#121315', surface = '#1a1c1f', primaryText = '#ffffff'): Palette => ({
  primary,
  primaryText,
  accent,
  bg,
  surface,
  text: '#efede8',
  muted: '#9b9890',
})

export const PRESETS: NichePreset[] = [
  {
    slug: 'clinicas',
    label: 'Clínica e consultório',
    layouts: ['classico', 'editorial', 'suico', 'executivo', 'bento', 'galeria', 'fluido'],
    palettes: [
      { name: 'Azul clínico', palette: light('#1b4d7a', '#3a7ca5', '#ffffff', '#f4f7fa') },
      { name: 'Verde clínica', palette: light('#1d6352', '#3c8c78', '#ffffff', '#f3f8f6') },
      { name: 'Petróleo', palette: light('#1c4e5c', '#3c7a89', '#fcfdfd', '#f2f6f7') },
    ],
    fonts: [
      { heading: 'Plus Jakarta Sans', body: 'Inter' },
      { heading: 'Newsreader', body: 'Inter' },
    ],
    radius: 'soft',
    eyebrows: ['Atendimento clínico em {local}', 'Saúde e acompanhamento em {cidade}'],
    headlines: [
      'Cuidado clínico com escuta atenta e hora marcada',
      'Atendimento médico próximo para você e sua família',
      'Acompanhamento de saúde com clareza e acolhimento',
    ],
    subheadlines: [
      'Agende sua consulta sem burocracia e conte com atendimento organizado em {local}.',
      'Estrutura preparada e equipe dedicada para orientar cada etapa do seu cuidado.',
    ],
    about: [
      'A {nome} atua em {local} oferecendo consultas, acompanhamento e orientação de forma próxima e transparente. Nosso foco é receber cada paciente com tempo, clareza e respeito à sua rotina.',
    ],
    servicesTitle: 'Atendimentos',
    servicesIntro: 'Consulte disponibilidade de horários e orientações para agendamento.',
    services: [
      { title: 'Consultas agendadas', text: 'Avaliação individual com hora marcada, sem pressa e com escuta dedicada.' },
      { title: 'Retorno e acompanhamento', text: 'Seguimento contínuo para acompanhar exames e a evolução do cuidado.' },
      { title: 'Orientação ao paciente', text: 'Esclarecimento de dúvidas sobre preparo, procedimentos e próximos passos.' },
    ],
    differentials: [
      { title: 'Atendimento sem pressa', text: 'Explicações diretas e espaço real para tirar todas as dúvidas.' },
      { title: 'Agendamento prático', text: 'Confirmação rápida pelo WhatsApp ou telefone, no melhor horário.' },
      { title: 'Acesso facilitado', text: 'Localização conveniente em {local} para você e sua família.' },
    ],
    ctaLabel: 'Agendar consulta',
    contactText: 'Entre em contato pelo WhatsApp ou telefone para consultar horários disponíveis.',
  },
  {
    slug: 'barbearias',
    label: 'Barbearia',
    layouts: ['noturno', 'editorial', 'suico', 'atelier', 'manchete', 'terminal', 'galeria'],
    palettes: [
      { name: 'Bronze', palette: dark('#9e6b3b', '#c69a6b', '#131211', '#1c1a18') },
      { name: 'Grafite', palette: light('#232a32', '#8f653b', '#faf8f4', '#f0ece4', '#181818') },
      { name: 'Oliva escuro', palette: dark('#7c6a43', '#bfa97a', '#121311', '#1b1d19') },
    ],
    fonts: [
      { heading: 'Newsreader', body: 'Inter' },
      { heading: 'DM Sans', body: 'Inter' },
    ],
    radius: 'sharp',
    eyebrows: ['Barbearia em {local}', 'Corte e barba em {cidade}'],
    headlines: [
      'Corte, barba e acabamento com hora marcada',
      'Tradição e cuidado no seu visual em {cidade}',
      'Barbearia pensada para quem valoriza o detalhe',
    ],
    subheadlines: [
      'Reserve seu horário com praticidade e seja atendido sem espera em {local}.',
      'Do corte clássico ao alinhamento de barba, com atenção a cada acabamento.',
    ],
    about: [
      'A {nome} é uma barbearia em {local} focada em cortes masculinos, cuidados com a barba e atendimento pontual. Um ambiente tranquilo para cuidar do visual sem perder tempo.',
    ],
    servicesTitle: 'Serviços',
    servicesIntro: 'Escolha o atendimento e reserve seu horário pelo WhatsApp.',
    services: [
      { title: 'Corte masculino', text: 'Corte clássico ou contemporâneo, ajustado ao seu formato de rosto e rotina.' },
      { title: 'Barba completa', text: 'Modelagem, alinhamento e finalização com toalha quente.' },
      { title: 'Corte e barba', text: 'Atendimento completo em um único horário marcado.' },
      { title: 'Acabamento', text: 'Manutenção de contornos e pezinho entre um corte e outro.' },
    ],
    differentials: [
      { title: 'Horário marcado', text: 'Atendimento pontual para respeitar a sua agenda.' },
      { title: 'Ambiente reservado', text: 'Espaço confortável e bem cuidado do início ao fim.' },
      { title: 'Precisão no acabamento', text: 'Cuidado técnico em cada detalhe do corte e da barba.' },
    ],
    ctaLabel: 'Agendar horário',
    contactText: 'Reserve seu horário pelo WhatsApp ou ligue para verificar a agenda do dia.',
  },
  {
    slug: 'saloes',
    label: 'Salão de beleza',
    layouts: ['atelier', 'editorial', 'classico', 'galeria', 'fluido', 'bento'],
    palettes: [
      { name: 'Terracota suave', palette: light('#8c4a50', '#b87a80', '#fcfaf8', '#f5efec', '#221b1c') },
      { name: 'Nude quente', palette: light('#7c5840', '#b28c70', '#fbf9f6', '#f2ece4', '#241e19') },
      { name: 'Ameixa sóbrio', palette: light('#5e384b', '#96687f', '#fcfafc', '#f4eef2', '#21191d') },
    ],
    fonts: [
      { heading: 'Cormorant Garamond', body: 'DM Sans' },
      { heading: 'Lora', body: 'Inter' },
    ],
    radius: 'soft',
    eyebrows: ['Salão de beleza em {local}', 'Cuidados e beleza em {cidade}'],
    headlines: [
      'Cuidado, técnica e leveza em cada atendimento',
      'Seu momento de cuidado em {local}',
      'Cabelo, unhas e beleza com atendimento dedicado',
    ],
    subheadlines: [
      'Atendimento com hora marcada em ambiente acolhedor, respeitando o seu estilo.',
      'Converse com a equipe pelo WhatsApp para agendar seu horário.',
    ],
    about: [
      'A {nome} recebe clientes em {local} com foco em atendimento individual, técnica e conforto. Trabalhamos com horário marcado para que cada visita seja tranquila.',
    ],
    servicesTitle: 'Serviços',
    servicesIntro: 'Consulte horários disponíveis e opções de atendimento pelo WhatsApp.',
    services: [
      { title: 'Corte e finalização', text: 'Cortes personalizados e escova com acabamento natural.' },
      { title: 'Coloração e mechas', text: 'Cuidados com cor, retoque de raiz e iluminação dos fios.' },
      { title: 'Tratamentos capilares', text: 'Hidratação e recuperação para manter a saúde e o brilho.' },
      { title: 'Manicure e pedicure', text: 'Cutilagem cuidadosa e esmaltação com atenção aos detalhes.' },
    ],
    differentials: [
      { title: 'Escuta e personalização', text: 'Entendemos o resultado desejado antes de começar.' },
      { title: 'Agenda organizada', text: 'Horários planejados para evitar esperas desnecessárias.' },
      { title: 'Ambiente tranquilo', text: 'Espaço acolhedor em {local} para você relaxar.' },
    ],
    ctaLabel: 'Agendar horário',
    contactText: 'Envie uma mensagem pelo WhatsApp para consultar agenda e valores.',
  },
  {
    slug: 'restaurantes',
    label: 'Restaurante',
    layouts: ['editorial', 'atelier', 'noturno', 'classico', 'galeria', 'manchete', 'bento'],
    palettes: [
      { name: 'Terracota', palette: light('#963b24', '#c27438', '#fcfaf5', '#f3ede3', '#231b16') },
      { name: 'Oliva', palette: light('#47572c', '#9c7838', '#faf9f4', '#efede2', '#1f2218') },
      { name: 'Brasa', palette: dark('#b85d32', '#d69755', '#151210', '#1f1a17') },
    ],
    fonts: [
      { heading: 'Newsreader', body: 'Inter' },
      { heading: 'Lora', body: 'Source Sans 3' },
    ],
    radius: 'soft',
    eyebrows: ['Cozinha em {local}', 'Restaurante em {cidade}'],
    headlines: [
      'Cozinha bem feita e mesa acolhedora em {cidade}',
      'Sabor caseiro e preparo cuidadoso todos os dias',
      'Um bom lugar para comer bem em {local}',
    ],
    subheadlines: [
      'Venha nos visitar ou consulte o cardápio do dia pelo WhatsApp.',
      'Pratos preparados com cuidado para almoços, encontros e pedidos para viagem.',
    ],
    about: [
      'A {nome} fica em {local} e prepara refeições com atenção aos ingredientes e ao ponto certo de cada prato. Seja no salão ou para retirada, nosso compromisso é servir bem.',
    ],
    servicesTitle: 'Como atendemos',
    servicesIntro: 'Consulte o cardápio do dia, reservas e opções para retirada pelo WhatsApp.',
    services: [
      { title: 'Refeições no local', text: 'Ambiente agradável para o almoço do dia a dia ou encontros em família.' },
      { title: 'Pedidos para viagem', text: 'Peça com antecedência pelo WhatsApp e retire no balcão sem demora.' },
      { title: 'Encomendas e grupos', text: 'Consulte disponibilidade para reservas de mesa e pedidos maiores.' },
    ],
    differentials: [
      { title: 'Preparo cuidadoso', text: 'Cozinha atenta à qualidade e ao sabor em cada prato.' },
      { title: 'Atendimento cordial', text: 'Recepção acolhedora para você se sentir à vontade.' },
      { title: 'Pedido descomplicado', text: 'Tire dúvidas sobre o cardápio do dia direto no WhatsApp.' },
    ],
    ctaLabel: 'Fazer pedido',
    contactText: 'Fale com a gente pelo WhatsApp para cardápio do dia, pedidos ou reservas.',
  },
  {
    slug: 'oficinas',
    label: 'Oficina mecânica',
    layouts: ['suico', 'executivo', 'noturno', 'classico', 'terminal', 'manchete', 'rota', 'bento'],
    palettes: [
      { name: 'Azul técnico', palette: light('#1e3f6e', '#c97a16', '#ffffff', '#f4f6f9') },
      { name: 'Grafite e cobre', palette: dark('#c8641e', '#e39a54', '#121417', '#1b1e23') },
      { name: 'Aço escuro', palette: light('#25303b', '#b8422b', '#fafafa', '#f1f3f5') },
    ],
    fonts: [
      { heading: 'Plus Jakarta Sans', body: 'Inter' },
      { heading: 'DM Sans', body: 'Inter' },
    ],
    radius: 'sharp',
    eyebrows: ['Manutenção automotiva em {local}', 'Oficina mecânica em {cidade}'],
    headlines: [
      'Manutenção automotiva com diagnóstico claro',
      'Cuidado técnico e transparência para o seu veículo',
      'Revisão e mecânica de confiança em {cidade}',
    ],
    subheadlines: [
      'Explicamos o serviço antes de executar. Peça seu orçamento pelo WhatsApp.',
      'Atendimento direto com quem entende do seu veículo em {local}.',
    ],
    about: [
      'A {nome} atende em {local} com foco em diagnóstico preciso, manutenção preventiva e reparos bem feitos. Antes de qualquer serviço, apresentamos o que realmente precisa ser feito.',
    ],
    servicesTitle: 'Serviços',
    servicesIntro: 'Envie o modelo do veículo e o que precisa pelo WhatsApp para orçamento.',
    services: [
      { title: 'Revisão preventiva', text: 'Checagem completa de itens essenciais para rodar com segurança.' },
      { title: 'Freios e suspensão', text: 'Inspeção e substituição de componentes ligados à estabilidade.' },
      { title: 'Troca de óleo e filtros', text: 'Manutenção periódica conforme especificação do fabricante.' },
      { title: 'Diagnóstico mecânico', text: 'Avaliação criteriosa para identificar a causa antes do reparo.' },
    ],
    differentials: [
      { title: 'Orçamento transparente', text: 'Você aprova cada etapa antes de o serviço ser executado.' },
      { title: 'Comunicação direta', text: 'Explicação clara sobre o estado do veículo, sem termos confusos.' },
      { title: 'Fácil acesso', text: 'Localização prática em {local} para deixar e retirar o carro.' },
    ],
    ctaLabel: 'Pedir orçamento',
    contactText: 'Mande uma mensagem com o modelo do carro e o serviço desejado.',
  },
  {
    slug: 'academias',
    label: 'Academia',
    layouts: ['noturno', 'suico', 'executivo', 'manchete', 'terminal', 'fluido', 'bento'],
    palettes: [
      { name: 'Chumbo e verde', palette: dark('#2c8c5b', '#6bbf8e', '#111413', '#191e1c') },
      { name: 'Carvão e terracota', palette: dark('#c94a2b', '#e6886c', '#121213', '#1c1c1e') },
      { name: 'Marinho', palette: light('#1a365d', '#2b6cb0', '#ffffff', '#f4f6f9') },
    ],
    fonts: [
      { heading: 'Outfit', body: 'Inter' },
      { heading: 'Plus Jakarta Sans', body: 'Inter' },
    ],
    radius: 'sharp',
    eyebrows: ['Treinamento em {local}', 'Academia em {cidade}'],
    headlines: [
      'Estrutura e constância para a sua rotina de treino',
      'Espaço preparado para treinar bem em {cidade}',
      'Saúde, força e acompanhamento em {local}',
    ],
    subheadlines: [
      'Conheça a estrutura, os horários e os planos disponíveis pelo WhatsApp.',
      'Um ambiente organizado para quem está começando ou já mantém ritmo de treino.',
    ],
    about: [
      'A {nome} oferece estrutura para treinamento físico em {local}, atendendo desde iniciantes até alunos experientes. Entre em contato para agendar uma visita e conhecer o espaço.',
    ],
    servicesTitle: 'Modalidades',
    servicesIntro: 'Consulte horários de funcionamento e planos pelo WhatsApp.',
    services: [
      { title: 'Musculação', text: 'Equipamentos organizados para treinos de força, resistência e saúde.' },
      { title: 'Treino funcional', text: 'Movimentos voltados para condicionamento, mobilidade e equilíbrio.' },
      { title: 'Condicionamento aeróbico', text: 'Área dedicada para melhorar fôlego e disposição no dia a dia.' },
    ],
    differentials: [
      { title: 'Para todos os níveis', text: 'Rotinas adaptáveis a iniciantes e praticantes experientes.' },
      { title: 'Ambiente organizado', text: 'Espaço limpo e bem distribuído para treinar com conforto.' },
      { title: 'Perto da sua rotina', text: 'Localização acessível em {local}.' },
    ],
    ctaLabel: 'Agendar visita',
    contactText: 'Fale pelo WhatsApp para saber horários, planos e agendar uma visita.',
  },
  {
    slug: 'logistica',
    label: 'Transporte e logística',
    layouts: ['rota', 'executivo', 'suico', 'noturno', 'bento', 'manchete', 'terminal', 'classico'],
    palettes: [
      { name: 'Azul rodovia', palette: light('#163d6b', '#e08a1e', '#ffffff', '#f3f6f9') },
      { name: 'Grafite e âmbar', palette: dark('#e0952a', '#f2b65c', '#111317', '#1a1d22', '#14161a') },
      { name: 'Verde frota', palette: light('#1f5a46', '#d9822b', '#ffffff', '#f3f7f5') },
    ],
    fonts: [
      { heading: 'Plus Jakarta Sans', body: 'Inter' },
      { heading: 'Manrope', body: 'Inter' },
    ],
    radius: 'sharp',
    eyebrows: ['Transporte e logística em {local}', 'Fretes e entregas a partir de {cidade}'],
    headlines: [
      'Sua carga no destino, no prazo combinado',
      'Transporte e logística com acompanhamento de ponta a ponta',
      'Fretes e entregas com segurança a partir de {cidade}',
    ],
    subheadlines: [
      'Informe origem, destino e tipo de carga pelo WhatsApp e receba sua cotação.',
      'Atendimento direto para empresas e pessoas que precisam transportar com segurança.',
    ],
    about: [
      'A {nome} atua com transporte e logística a partir de {local}, cuidando da coleta à entrega com comunicação clara em cada etapa. Fale com a equipe para cotar seu frete.',
    ],
    servicesTitle: 'Serviços',
    servicesIntro: 'Envie origem, destino, volume e prazo desejado pelo WhatsApp para cotação.',
    services: [
      { title: 'Fretes e cargas', text: 'Transporte de mercadorias com planejamento de rota e prazo.' },
      { title: 'Coleta e entrega', text: 'Retirada no endereço de origem e entrega no destino combinado.' },
      { title: 'Entregas programadas', text: 'Rotinas de entrega recorrentes para o dia a dia da sua empresa.' },
      { title: 'Cotação personalizada', text: 'Valor calculado conforme volume, distância e urgência da carga.' },
    ],
    differentials: [
      { title: 'Prazo combinado', text: 'Planejamento para cumprir a data acordada com você.' },
      { title: 'Acompanhamento', text: 'Informações sobre o andamento da entrega pelo WhatsApp.' },
      { title: 'Base em {cidade}', text: 'Atendimento próximo a partir de {local}.' },
    ],
    ctaLabel: 'Cotar frete',
    contactText: 'Mande origem, destino e tipo de carga pelo WhatsApp para receber sua cotação.',
  },
  {
    slug: 'generico',
    label: 'Negócio local',
    layouts: ['classico', 'suico', 'executivo', 'editorial', 'atelier', 'noturno', 'bento', 'fluido', 'manchete', 'rota', 'terminal', 'galeria'],
    palettes: [
      { name: 'Verde sóbrio', palette: light('#1e5b41', '#4b8f71', '#ffffff', '#f4f7f5') },
      { name: 'Azul marinho', palette: light('#1d3e6e', '#4b74ab', '#ffffff', '#f4f6f9') },
      { name: 'Grafite', palette: light('#252930', '#5b6472', '#ffffff', '#f5f6f7') },
    ],
    fonts: [
      { heading: 'Plus Jakarta Sans', body: 'Inter' },
      { heading: 'DM Sans', body: 'Inter' },
    ],
    radius: 'soft',
    eyebrows: ['Atendimento em {local}', 'Serviços em {cidade}'],
    headlines: [
      'Atendimento sério e próximo em {cidade}',
      'Soluções sob medida com atendimento direto',
      'Qualidade e compromisso em cada atendimento',
    ],
    subheadlines: [
      'Fale com a equipe da {nome} para tirar dúvidas ou solicitar um orçamento.',
      'Atendimento transparente e resposta rápida em {local}.',
    ],
    about: [
      'A {nome} atende clientes em {local} com foco em clareza, pontualidade e bom atendimento. Entre em contato pelo WhatsApp ou telefone para conversar sobre o que você precisa.',
    ],
    servicesTitle: 'O que oferecemos',
    servicesIntro: 'Fale com a nossa equipe para mais informações e condições.',
    services: [
      { title: 'Atendimento consultivo', text: 'Ouvimos sua necessidade para indicar a solução mais adequada.' },
      { title: 'Orçamento sem compromisso', text: 'Informações claras para você avaliar e decidir com tranquilidade.' },
      { title: 'Acompanhamento direto', text: 'Contato próximo do primeiro atendimento até a entrega.' },
    ],
    differentials: [
      { title: 'Resposta ágil', text: 'Atendimento direto pelo WhatsApp e telefone em horário comercial.' },
      { title: 'Presença local', text: 'Atendimento próximo em {local}.' },
      { title: 'Compromisso com o combinado', text: 'Transparência em prazos, escopo e entrega.' },
    ],
    ctaLabel: 'Falar conosco',
    contactText: 'Envie uma mensagem pelo WhatsApp ou ligue para conversar com a equipe.',
  },
]

/** Nichos do banco sem modelo próprio usam o mais parecido. */
const ALIASES: Record<string, string> = {
  imobiliarias: 'generico',
  transportadoras: 'logistica',
  construtoras: 'generico',
  contabilidades: 'generico',
  lojas: 'generico',
  servicos: 'generico',
}

export function presetFor(nicheSlug: string | null | undefined): NichePreset {
  const slug = nicheSlug ? (ALIASES[nicheSlug] ?? nicheSlug) : 'generico'
  return PRESETS.find((p) => p.slug === slug) ?? PRESETS.find((p) => p.slug === 'generico')!
}

/** "Pet shop" → "pet shop", mas preserva siglas ("TI", "RH"). */
const lowerFirst = (s: string) => (s.length > 1 && s[1] === s[1]!.toLowerCase() ? s[0]!.toLowerCase() + s.slice(1) : s)

/** Slug do modelo que será usado para o nicho (resolve apelidos). */
export const presetSlugFor = (nicheSlug: string | null | undefined): string => presetFor(nicheSlug).slug

/**
 * Modelo para um segmento escrito à mão (sem modelo próprio): textos neutros
 * do modelo genérico, citando o segmento informado. Não inventa serviços.
 */
export function customPreset(segment: string): NichePreset {
  const base = presetFor('generico')
  const seg = segment.trim()
  return {
    ...base,
    slug: 'generico',
    label: seg,
    eyebrows: [`${seg} em {local}`, `${seg} em {cidade}`],
    headlines: [
      `${seg} com atendimento próximo em {cidade}`,
      `${seg}: qualidade e compromisso em cada atendimento`,
      ...base.headlines.slice(1, 2),
    ],
    about: [
      `A {nome} atua com ${lowerFirst(seg)} em {local}, com foco em clareza, pontualidade e bom atendimento. Entre em contato pelo WhatsApp ou telefone para conversar sobre o que você precisa.`,
    ],
  }
}

export const FONT_CHOICES = [
  'Inter',
  'Plus Jakarta Sans',
  'DM Sans',
  'Source Sans 3',
  'Outfit',
  'Manrope',
  'Lato',
  'Source Serif 4',
  'Newsreader',
  'Lora',
  'Libre Baskerville',
  'Cormorant Garamond',
  'Playfair Display',
  'Fraunces',
  'DM Serif Display',
  'Montserrat',
  'Space Grotesk',
  'Bricolage Grotesque',
  'Syne',
  'Unbounded',
  'Archivo',
  'Sora',
]
