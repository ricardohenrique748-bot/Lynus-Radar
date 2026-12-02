import { layoutById, LAYOUTS } from './layouts'
import { detectMotif } from './motifs'
import { customPreset, presetFor } from './presets'
import { DNA_FONTS } from './compose'
import type { SiteCopy } from './copy'
import type { SiteDna } from './dna'
import { styleById, stylePalette } from './styles'
import type { CompanyInput, Section, SiteDoc } from './types'

/** Gerador determinístico: mesma empresa + mesma semente = mesmo site. */
function rng(seed: string) {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619)
  return () => {
    h += 0x6d2b79f5
    let t = h
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const pick = <T>(r: () => number, list: T[]): T => list[Math.floor(r() * list.length)]!

/** Celular brasileiro → número para wa.me (55 + DDD + 9 dígitos). Fixo → null. */
export function whatsappNumber(phone: string | null | undefined): string | null {
  let d = (phone ?? '').replace(/\D/g, '')
  if (d.startsWith('55') && d.length >= 12) d = d.slice(2)
  if (d.startsWith('0')) d = d.slice(1)
  if (d.length === 11 && d[2] === '9') return `55${d}`
  return null
}

export function formatAddress(c: CompanyInput): string {
  const line1 = [c.street, c.number].filter(Boolean).join(', ')
  const cityUf = [c.city, c.state].filter(Boolean).join(' - ')
  return [line1, c.neighborhood, cityUf, c.postal_code].filter(Boolean).join(' · ')
}

export function fill(template: string, c: CompanyInput): string {
  const cidade = c.city ?? 'sua cidade'
  const local = c.neighborhood && c.city ? `${c.neighborhood}, ${c.city}` : cidade
  return template.replaceAll('{nome}', c.name).replaceAll('{local}', local).replaceAll('{cidade}', cidade)
}

export interface GenerateOptions {
  nicheSlug: string | null
  seed?: string
  /** Layout desejado (cada layout traz sua própria cena viva em Motion 14). */
  layout?: string
  /** Layouts a evitar no sorteio (ex.: o atual, em "Outra variação"). */
  avoidLayouts?: string[]
  /** Segmento escrito à mão: usa textos neutros citando o segmento (ignora `nicheSlug`). */
  segment?: string | null
  /** `nicheSlug` foi escolhido pelo usuário (não detectado): o tipo do Google não decide o tema visual. */
  nicheChosen?: boolean
  /** Estilo visual do catálogo (paleta + fonte de título); sem ele, usa as paletas do nicho. */
  style?: string | null
  /** DNA de site composto (único): define estrutura, cores e fontes peça por peça. */
  dna?: SiteDna | null
  /** Textos próprios da empresa (IA ou do site atual); sem eles, usa os textos do segmento. */
  copy?: SiteCopy | null
}

export function generateSite(company: CompanyInput, opts: GenerateOptions): SiteDoc {
  const segment = opts.segment?.trim() || null
  const preset = segment ? customPreset(segment) : presetFor(opts.nicheSlug)
  const r = rng(`${company.name}|${opts.seed ?? ''}`)
  const f = (t: string) => fill(t, company)
  const paletteChoice = pick(r, preset.palettes)
  const dna = opts.dna ?? null
  const style = styleById(dna ? dna.style : opts.style)
  const cp = opts.copy ?? null

  const preferredPool = LAYOUTS.filter((l) => preset.layouts.includes(l.id))
  const pool = (preferredPool.length ? preferredPool : LAYOUTS).filter((l) => !opts.avoidLayouts?.includes(l.id))
  const fallbackPool = LAYOUTS.filter((l) => !opts.avoidLayouts?.includes(l.id))
  const layout = opts.layout
    ? layoutById(opts.layout)
    : pick(r, pool.length ? pool : fallbackPool.length ? fallbackPool : LAYOUTS)

  const whatsapp = whatsappNumber(company.whatsapp) ?? whatsappNumber(company.phone)
  const address = formatAddress(company)
  const hasRating = company.google_rating !== null && (company.google_reviews_count ?? 0) > 0

  let n = 0
  const id = () => `s${++n}`

  const sections: Section[] = [
    { id: id(), type: 'header', variant: 'simple', visible: true, props: { name: company.name, cta_label: cp?.ctaLabel || preset.ctaLabel } },
    {
      id: id(),
      type: 'hero',
      variant: 'split',
      visible: true,
      props: {
        eyebrow: cp?.eyebrow || f(pick(r, preset.eyebrows)),
        headline: cp?.headline || f(pick(r, preset.headlines)),
        subheadline: cp?.subheadline || f(pick(r, preset.subheadlines)),
        cta_label: cp?.ctaLabel || preset.ctaLabel,
      },
    },
    { id: id(), type: 'about', variant: 'default', visible: true, props: { title: 'Sobre', text: cp?.about || f(pick(r, preset.about)) } },
    {
      id: id(),
      type: 'services',
      variant: pick(r, ['grid', 'list'] as const),
      visible: true,
      props: {
        title: cp?.servicesTitle || preset.servicesTitle,
        intro: cp?.servicesIntro || f(preset.servicesIntro),
        items: cp ? cp.services.map((s) => ({ ...s })) : preset.services.map((s) => ({ title: f(s.title), text: f(s.text) })),
      },
    },
    {
      id: id(),
      type: 'differentials',
      variant: 'default',
      visible: true,
      props: { title: 'Como trabalhamos', items: cp ? cp.differentials.map((s) => ({ ...s })) : preset.differentials.map((s) => ({ title: f(s.title), text: f(s.text) })) },
    },
  ]

  if (hasRating) {
    sections.push({
      id: id(),
      type: 'reviews',
      variant: 'default',
      visible: true,
      props: {
        title: 'Avaliação dos clientes',
        rating: Number(company.google_rating),
        count: company.google_reviews_count ?? 0,
        text: 'Avaliações registradas diretamente no perfil do Google.',
        maps_url: company.google_maps_url,
      },
    })
  }

  if (address) {
    sections.push({
      id: id(),
      type: 'location',
      variant: company.street ? 'map' : 'simple',
      visible: true,
      props: { title: 'Endereço e acesso', address, hours_note: 'Confirme os horários de atendimento pelo telefone ou WhatsApp.' },
    })
  }

  sections.push(
    {
      id: id(),
      type: 'contact',
      variant: 'default',
      visible: true,
      props: {
        title: 'Entre em contato',
        text: cp?.contactText || f(preset.contactText),
        phone: company.phone,
        whatsapp,
        instagram: company.instagram_url,
        facebook: company.facebook_url,
        cta_label: whatsapp ? 'Conversar pelo WhatsApp' : 'Ligar agora',
      },
    },
    { id: id(), type: 'footer', variant: 'default', visible: true, props: { name: company.name, text: address } },
  )

  const cidade = company.city ? ` em ${company.city}` : ''
  const baseFonts = { ...pick(r, layout.fonts) }
  return {
    schema: 1,
    theme: {
      preset: preset.slug,
      paletteName: style ? style.label : paletteChoice.name,
      palette: style ? stylePalette(style) : { ...paletteChoice.palette },
      fonts: dna ? { ...DNA_FONTS[dna.font] } : style?.heading ? { ...baseFonts, heading: style.heading } : baseFonts,
      ...(style ? { style: style.id } : {}),
      ...(dna ? { dna: { ...dna } } : {}),
      radius: preset.radius,
      layout: dna ? 'composto' : layout.id,
      // segmento escolhido manda: o tipo do Google só vale quando o modelo veio da detecção automática
      motif: segment
        ? detectMotif(`${segment} ${company.name}`, null, preset.slug)
        : opts.nicheChosen && preset.slug !== 'generico'
          ? detectMotif(null, null, preset.slug) // segmento escolhido manda nas fotos e ícones, não o nome
          : detectMotif(company.name, opts.nicheChosen ? null : company.google_primary_type, preset.slug),
      ...(segment ? { segment } : {}),
      ...(segment || opts.nicheChosen ? { presetLocked: true } : {}),
    },
    seo: {
      title: `${company.name} | ${preset.label}${cidade}`.slice(0, 70),
      description: (cp?.seoDescription || f(pick(r, preset.about))).slice(0, 160),
      lang: 'pt-BR',
    },
    sections,
  }
}
