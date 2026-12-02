import type { Item, SiteDoc } from './types'

/** Textos de um site escritos por IA (ou extraídos de um site existente para não perdê-los). */
export interface SiteCopy {
  eyebrow: string
  headline: string
  subheadline: string
  about: string
  servicesTitle: string
  servicesIntro: string
  services: Item[]
  differentials: Item[]
  ctaLabel: string
  contactText: string
  seoDescription: string
}

const str = (v: unknown, max: number): string =>
  typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : ''

function items(v: unknown, min: number, max: number): Item[] | null {
  if (!Array.isArray(v)) return null
  const out = v
    .map((i) => ({ title: str((i as Item)?.title, 60), text: str((i as Item)?.text, 220) }))
    .filter((i) => i.title && i.text)
    .slice(0, max)
  return out.length >= min ? out : null
}

/**
 * Valida e limpa textos vindos de fora (resposta da IA): corta tamanhos, remove vazios.
 * Devolve null se faltar algo essencial — aí o site usa os textos padrão do segmento.
 */
export function normalizeCopy(raw: unknown): SiteCopy | null {
  if (typeof raw !== 'object' || raw === null) return null
  const r = raw as Record<string, unknown>
  const services = items(r.services, 2, 6)
  const differentials = items(r.differentials, 2, 4)
  const c: SiteCopy = {
    eyebrow: str(r.eyebrow, 70),
    headline: str(r.headline, 90),
    subheadline: str(r.subheadline, 200),
    about: str(r.about, 600),
    servicesTitle: str(r.servicesTitle, 40),
    servicesIntro: str(r.servicesIntro, 200),
    services: services ?? [],
    differentials: differentials ?? [],
    ctaLabel: str(r.ctaLabel, 28),
    contactText: str(r.contactText, 200),
    seoDescription: str(r.seoDescription, 160),
  }
  if (!c.headline || !c.subheadline || !c.about || !services || !differentials || !c.ctaLabel) return null
  return c
}

/** Textos atuais de um site (para trocar layout/modelo sem perder textos editados ou da IA). */
export function copyOfDoc(doc: SiteDoc): SiteCopy | null {
  const get = <T extends SiteDoc['sections'][number]['type']>(t: T) =>
    doc.sections.find((s) => s.type === t) as Extract<SiteDoc['sections'][number], { type: T }> | undefined
  const hero = get('hero')
  const about = get('about')
  const services = get('services')
  const diffs = get('differentials')
  const contact = get('contact')
  return normalizeCopy({
    eyebrow: hero?.props.eyebrow,
    headline: hero?.props.headline,
    subheadline: hero?.props.subheadline,
    about: about?.props.text,
    servicesTitle: services?.props.title,
    servicesIntro: services?.props.intro,
    services: services?.props.items,
    differentials: diffs?.props.items,
    ctaLabel: hero?.props.cta_label,
    contactText: contact?.props.text,
    seoDescription: doc.seo.description,
  })
}
