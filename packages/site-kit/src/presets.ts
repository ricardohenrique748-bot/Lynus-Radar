import type { Item, Palette, Theme } from './types'

/**
 * Modelos por nicho. Os textos são ponto de partida e NÃO afirmam fatos que
 * não conhecemos (anos de mercado, prêmios, preços). Marcadores:
 *   {nome} {local} {cidade}
 * Serviços e diferenciais são sugestões do nicho: revisar com o cliente antes de publicar.
 */
export interface NichePreset {
  slug: string
  label: string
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

const dark = (primary: string, accent: string, bg = '#0f1113', surface = '#181b1f'): Palette => ({
  primary, primaryText: '#0b0b0b', accent, bg, surface, text: '#f4f2ee', muted: '#a7a39b',
})
const light = (primary: string, accent: string, bg = '#ffffff', surface = '#f4f6f8', text = '#14171c'): Palette => ({
  primary, primaryText: '#ffffff', accent, bg, surface, text, muted: '#5d6672',
})

export const PRESETS: NichePreset[] = [
  {
    slug: 'barbearias',
    label: 'Barbearia',
    palettes: [
      { name: 'Cobre', palette: dark('#c8894b', '#e7c08f') },
      { name: 'Ouro velho', palette: dark('#d4a64a', '#f0d58c', '#121110', '#1c1a17') },
      { name: 'Clássico', palette: light('#1f2a36', '#b5793d', '#faf7f2', '#efe8dd') },
    ],
    fonts: [{ heading: 'Oswald', body: 'Inter' }, { heading: 'Bebas Neue', body: 'Inter' }],
    radius: 'sharp',
    eyebrows: ['Barbearia em {local}', 'Cortes e barba em {cidade}'],
    headlines: ['Seu estilo em boas mãos na {nome}', 'Corte, barba e atendimento caprichado', '{nome}: tradição e estilo em {cidade}'],
    subheadlines: ['Agende seu horário e saia pronto para qualquer ocasião.', 'Um espaço pensado para quem cuida do visual sem perder tempo.'],
    about: [
      'A {nome} é uma barbearia em {local} dedicada a cortes masculinos, barba e acabamento com atenção aos detalhes. Fale com a gente e reserve seu horário.',
    ],
    servicesTitle: 'Serviços',
    servicesIntro: 'Escolha o serviço e agende pelo WhatsApp.',
    services: [
      { title: 'Corte masculino', text: 'Do clássico ao moderno, ajustado ao seu estilo.' },
      { title: 'Barba', text: 'Desenho, aparo e toalha quente.' },
      { title: 'Corte + barba', text: 'O combo completo para sair renovado.' },
      { title: 'Acabamento', text: 'Pezinho e contornos alinhados entre um corte e outro.' },
    ],
    differentials: [
      { title: 'Horário marcado', text: 'Agende e seja atendido sem espera.' },
      { title: 'Ambiente confortável', text: 'Um lugar para relaxar enquanto cuida do visual.' },
      { title: 'Atenção aos detalhes', text: 'Acabamento cuidadoso em cada atendimento.' },
    ],
    ctaLabel: 'Agendar horário',
    contactText: 'Chame no WhatsApp ou ligue para reservar seu horário.',
  },
  {
    slug: 'saloes',
    label: 'Salão de beleza',
    palettes: [
      { name: 'Rosé', palette: light('#b4566f', '#e3a7b4', '#fffafa', '#fbeff1', '#2a1a1f') },
      { name: 'Nude', palette: light('#9a6b4f', '#d9b79c', '#fdf9f5', '#f4ebe2', '#2b211b') },
      { name: 'Noite', palette: dark('#e2a3b5', '#f3cfd9', '#141014', '#1e181d') },
    ],
    fonts: [{ heading: 'Playfair Display', body: 'Inter' }, { heading: 'Cormorant Garamond', body: 'Inter' }],
    radius: 'round',
    eyebrows: ['Beleza em {local}', 'Salão de beleza em {cidade}'],
    headlines: ['Realce sua beleza na {nome}', 'Cuidado, técnica e carinho em cada atendimento', 'Seu momento de cuidado em {cidade}'],
    subheadlines: ['Cabelo, unhas e beleza com atendimento acolhedor.', 'Agende seu horário e venha se cuidar.'],
    about: ['A {nome} é um salão de beleza em {local} para quem quer se cuidar com tranquilidade. Entre em contato e agende seu horário.'],
    servicesTitle: 'Serviços',
    servicesIntro: 'Consulte valores e horários disponíveis pelo WhatsApp.',
    services: [
      { title: 'Corte e escova', text: 'Cortes e finalizações para o seu estilo.' },
      { title: 'Coloração', text: 'Cor, mechas e retoques.' },
      { title: 'Tratamentos', text: 'Hidratação e cuidados para os fios.' },
      { title: 'Manicure e pedicure', text: 'Unhas bem cuidadas e esmaltação.' },
    ],
    differentials: [
      { title: 'Atendimento acolhedor', text: 'Você se sente em casa do início ao fim.' },
      { title: 'Horário agendado', text: 'Organize sua agenda sem esperas.' },
      { title: 'Cuidado com cada detalhe', text: 'Atenção ao resultado que você quer.' },
    ],
    ctaLabel: 'Agendar horário',
    contactText: 'Fale com a gente pelo WhatsApp para agendar.',
  },
  {
    slug: 'clinicas',
    label: 'Clínica / consultório',
    palettes: [
      { name: 'Azul clínico', palette: light('#1d6fb8', '#4fb3a9', '#ffffff', '#f1f6fa') },
      { name: 'Verde saúde', palette: light('#1f8a70', '#7cc5b0', '#ffffff', '#eef7f4') },
      { name: 'Petróleo', palette: light('#155e75', '#38bdf8', '#fbfdfe', '#ecf5f8') },
    ],
    fonts: [{ heading: 'Manrope', body: 'Inter' }, { heading: 'DM Sans', body: 'DM Sans' }],
    radius: 'round',
    eyebrows: ['Saúde em {local}', 'Atendimento em {cidade}'],
    headlines: ['Cuidado com a sua saúde na {nome}', 'Atendimento humano e próximo de você', '{nome}: cuidado de verdade em {cidade}'],
    subheadlines: ['Agende sua consulta com praticidade.', 'Estrutura e atenção para cuidar de você e da sua família.'],
    about: ['A {nome} atende em {local} com foco em um atendimento atencioso e de confiança. Entre em contato para tirar dúvidas e agendar.'],
    servicesTitle: 'Atendimentos',
    servicesIntro: 'Consulte as especialidades e horários disponíveis.',
    services: [
      { title: 'Consultas', text: 'Avaliação e acompanhamento com hora marcada.' },
      { title: 'Retornos', text: 'Acompanhamento da evolução do tratamento.' },
      { title: 'Orientação', text: 'Tire dúvidas e entenda as opções de cuidado.' },
    ],
    differentials: [
      { title: 'Atendimento humanizado', text: 'Escuta atenta e explicações claras.' },
      { title: 'Agendamento fácil', text: 'Marque pelo telefone ou WhatsApp.' },
      { title: 'Localização acessível', text: 'Fácil de chegar em {cidade}.' },
    ],
    ctaLabel: 'Agendar consulta',
    contactText: 'Ligue ou envie uma mensagem para agendar sua consulta.',
  },
  {
    slug: 'restaurantes',
    label: 'Restaurante',
    palettes: [
      { name: 'Brasa', palette: dark('#e0703a', '#f2b45c', '#151110', '#211a17') },
      { name: 'Tomate', palette: light('#c0392b', '#e9a23b', '#fffaf3', '#f8eee0', '#2a1d17') },
      { name: 'Oliva', palette: light('#5a6b2f', '#d29b3c', '#fbf9f2', '#f0ecdc', '#23251b') },
    ],
    fonts: [{ heading: 'Fraunces', body: 'Inter' }, { heading: 'Playfair Display', body: 'Lato' }],
    radius: 'soft',
    eyebrows: ['Restaurante em {local}', 'Sabor em {cidade}'],
    headlines: ['Comida boa e lugar para voltar sempre', 'Venha saborear a {nome}', '{nome}: sabor de verdade em {cidade}'],
    subheadlines: ['Faça seu pedido ou venha nos visitar.', 'Pratos preparados com cuidado para você e sua família.'],
    about: ['A {nome} fica em {local} e prepara refeições com carinho para quem gosta de comer bem. Chame no WhatsApp para pedidos e reservas.'],
    servicesTitle: 'O que servimos',
    servicesIntro: 'Consulte o cardápio do dia pelo WhatsApp.',
    services: [
      { title: 'Almoço', text: 'Refeições para o dia a dia.' },
      { title: 'Pedidos para viagem', text: 'Peça e retire no balcão.' },
      { title: 'Encomendas', text: 'Consulte opções para eventos e grupos.' },
    ],
    differentials: [
      { title: 'Feito com cuidado', text: 'Preparo caprichado em cada prato.' },
      { title: 'Ambiente acolhedor', text: 'Um bom lugar para reunir quem você gosta.' },
      { title: 'Pedido fácil', text: 'Chame no WhatsApp e faça seu pedido.' },
    ],
    ctaLabel: 'Fazer pedido',
    contactText: 'Pedidos, reservas e dúvidas pelo WhatsApp ou telefone.',
  },
  {
    slug: 'oficinas',
    label: 'Oficina mecânica',
    palettes: [
      { name: 'Grafite e laranja', palette: dark('#f07a1a', '#ffb36b', '#111315', '#1b1e21') },
      { name: 'Vermelho pista', palette: dark('#e23b2e', '#ff8a7a', '#121212', '#1c1c1c') },
      { name: 'Azul técnico', palette: light('#1d4ed8', '#f59e0b', '#ffffff', '#f1f4f8') },
    ],
    fonts: [{ heading: 'Barlow Condensed', body: 'Barlow' }, { heading: 'Oswald', body: 'Inter' }],
    radius: 'sharp',
    eyebrows: ['Oficina em {local}', 'Manutenção automotiva em {cidade}'],
    headlines: ['Seu carro em boas mãos na {nome}', 'Manutenção com transparência e confiança', '{nome}: serviço automotivo em {cidade}'],
    subheadlines: ['Peça seu orçamento sem compromisso.', 'Diagnóstico claro e serviço bem feito.'],
    about: ['A {nome} é uma oficina em {local} que cuida do seu veículo com seriedade. Entre em contato e peça um orçamento.'],
    servicesTitle: 'Serviços',
    servicesIntro: 'Peça um orçamento pelo WhatsApp.',
    services: [
      { title: 'Revisão', text: 'Verificação geral e itens de manutenção.' },
      { title: 'Freios e suspensão', text: 'Segurança e conforto ao dirigir.' },
      { title: 'Troca de óleo', text: 'Óleo e filtros no prazo certo.' },
      { title: 'Diagnóstico', text: 'Identificação do problema antes do conserto.' },
    ],
    differentials: [
      { title: 'Orçamento claro', text: 'Você sabe o que será feito antes de aprovar.' },
      { title: 'Atendimento direto', text: 'Fale com quem cuida do seu carro.' },
      { title: 'Fácil de chegar', text: 'Atendemos em {local}.' },
    ],
    ctaLabel: 'Pedir orçamento',
    contactText: 'Mande uma mensagem com o modelo do carro e o que precisa.',
  },
  {
    slug: 'academias',
    label: 'Academia',
    palettes: [
      { name: 'Neon', palette: dark('#b6f23a', '#e9ff9e', '#0d0f0c', '#171a15') },
      { name: 'Energia', palette: dark('#ff4d2e', '#ffb199', '#0f0f10', '#19191b') },
    ],
    fonts: [{ heading: 'Barlow Condensed', body: 'Inter' }, { heading: 'Anton', body: 'Inter' }],
    radius: 'soft',
    eyebrows: ['Academia em {local}', 'Treine em {cidade}'],
    headlines: ['Comece hoje a sua evolução', 'Treine na {nome}', '{nome}: seu treino em {cidade}'],
    subheadlines: ['Venha conhecer a estrutura e as modalidades.', 'Fale com a gente e agende uma visita.'],
    about: ['A {nome} é uma academia em {local} para quem quer cuidar do corpo e da saúde. Entre em contato para conhecer planos e horários.'],
    servicesTitle: 'Modalidades',
    servicesIntro: 'Consulte horários e planos pelo WhatsApp.',
    services: [
      { title: 'Musculação', text: 'Treino de força para todos os níveis.' },
      { title: 'Treino funcional', text: 'Condicionamento e mobilidade.' },
      { title: 'Aeróbico', text: 'Equipamentos para o seu cardio.' },
    ],
    differentials: [
      { title: 'Para todos os níveis', text: 'Do iniciante ao avançado.' },
      { title: 'Ambiente motivador', text: 'Energia para manter a rotina.' },
      { title: 'Perto de você', text: 'Em {local}.' },
    ],
    ctaLabel: 'Quero conhecer',
    contactText: 'Chame no WhatsApp para saber planos e horários.',
  },
  {
    slug: 'generico',
    label: 'Negócio local',
    palettes: [
      { name: 'Verde', palette: light('#15803d', '#86efac', '#ffffff', '#f2f7f3') },
      { name: 'Azul', palette: light('#1d4ed8', '#93c5fd', '#ffffff', '#f1f5fb') },
      { name: 'Escuro', palette: dark('#22c55e', '#86efac') },
    ],
    fonts: [{ heading: 'Manrope', body: 'Inter' }, { heading: 'DM Sans', body: 'DM Sans' }],
    radius: 'soft',
    eyebrows: ['Em {local}', 'Atendimento em {cidade}'],
    headlines: ['Bem-vindo à {nome}', '{nome}: atendimento de confiança em {cidade}', 'Qualidade e atenção perto de você'],
    subheadlines: ['Entre em contato e saiba como podemos ajudar.', 'Atendimento próximo e resposta rápida.'],
    about: ['A {nome} atende em {local}. Fale com a gente para tirar dúvidas, pedir informações ou fazer um orçamento.'],
    servicesTitle: 'O que fazemos',
    servicesIntro: 'Fale com a gente para saber mais.',
    services: [
      { title: 'Atendimento personalizado', text: 'Entendemos o que você precisa.' },
      { title: 'Orçamento sem compromisso', text: 'Peça e decida com calma.' },
      { title: 'Suporte próximo', text: 'Fale direto com quem resolve.' },
    ],
    differentials: [
      { title: 'Resposta rápida', text: 'Atendimento pelo WhatsApp e telefone.' },
      { title: 'Perto de você', text: 'Em {local}.' },
      { title: 'Compromisso', text: 'Atenção do primeiro contato ao fim do serviço.' },
    ],
    ctaLabel: 'Falar conosco',
    contactText: 'Envie uma mensagem ou ligue.',
  },
]

/** Nichos do banco sem modelo próprio usam o mais parecido. */
const ALIASES: Record<string, string> = {
  imobiliarias: 'generico',
  transportadoras: 'oficinas',
  construtoras: 'generico',
  contabilidades: 'generico',
  lojas: 'generico',
  servicos: 'oficinas',
}

export function presetFor(nicheSlug: string | null | undefined): NichePreset {
  const slug = nicheSlug ? (ALIASES[nicheSlug] ?? nicheSlug) : 'generico'
  return PRESETS.find((p) => p.slug === slug) ?? PRESETS.find((p) => p.slug === 'generico')!
}

export const FONT_CHOICES = [
  'Inter', 'Manrope', 'DM Sans', 'Lato', 'Barlow', 'Oswald', 'Bebas Neue', 'Anton', 'Barlow Condensed',
  'Playfair Display', 'Cormorant Garamond', 'Fraunces',
  'DM Serif Display', 'Archivo Black', 'Space Grotesk', 'Fredoka', 'Nunito', 'Montserrat', 'Sora', 'Syne',
]
