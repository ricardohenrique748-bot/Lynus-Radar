import type { SiteDna } from './dna'

/** Documento de um site gerado: tema + seções. É o que fica salvo em site_versions.snapshot. */

export interface Palette {
  primary: string
  primaryText: string
  accent: string
  bg: string
  surface: string
  text: string
  muted: string
}

export interface Theme {
  preset: string
  paletteName: string
  palette: Palette
  fonts: { heading: string; body: string }
  radius: 'sharp' | 'soft' | 'round'
  /** Segmento escrito à mão quando nenhum modelo pronto serve (ex.: "Pet shop"). */
  segment?: string
  /** O modelo (`preset`) foi escolhido pelo usuário: regenerações mantêm o mesmo segmento. */
  presetLocked?: boolean
  /** Estilo do catálogo de templates (paleta + fonte de título), ex.: "oceano". */
  style?: string
  /** DNA do site composto (peças escolhidas uma a uma): presente = site único montado pelo compositor. */
  dna?: SiteDna
  /** Site escrito do zero pela IA (chat). Presente = é exibido no lugar do layout (sempre higienizado). */
  html?: string
  /** Reservado por compatibilidade com versões antigas. */
  motif?: string
  /** Layout visual (classico, editorial, suico, atelier, noturno, executivo). */
  layout?: string
  /** Assinatura de animação exclusiva por empresa (curtain, parallax, spotlight, cascade, zoom, kinetic). */
  animation?: string
}

export interface Item {
  title: string
  text: string
}

export type Section =
  | { id: string; type: 'header'; variant: 'simple'; visible: boolean; props: { name: string; cta_label: string } }
  | {
      id: string
      type: 'hero'
      variant: 'centered' | 'split'
      visible: boolean
      props: { eyebrow: string; headline: string; subheadline: string; cta_label: string }
    }
  | { id: string; type: 'about'; variant: 'default'; visible: boolean; props: { title: string; text: string } }
  | { id: string; type: 'services'; variant: 'grid' | 'list'; visible: boolean; props: { title: string; intro: string; items: Item[] } }
  | { id: string; type: 'differentials'; variant: 'default'; visible: boolean; props: { title: string; items: Item[] } }
  | {
      id: string
      type: 'reviews'
      variant: 'default'
      visible: boolean
      props: { title: string; rating: number; count: number; text: string; maps_url: string | null }
    }
  | { id: string; type: 'location'; variant: 'map' | 'simple'; visible: boolean; props: { title: string; address: string; hours_note: string } }
  | {
      id: string
      type: 'contact'
      variant: 'default'
      visible: boolean
      props: {
        title: string
        text: string
        phone: string | null
        whatsapp: string | null
        instagram: string | null
        facebook: string | null
        cta_label: string
      }
    }
  | { id: string; type: 'footer'; variant: 'default'; visible: boolean; props: { name: string; text: string } }

export type SectionType = Section['type']

export interface SiteDoc {
  schema: 1
  theme: Theme
  seo: { title: string; description: string; lang: 'pt-BR' }
  sections: Section[]
}

/** Dados reais da empresa usados na geração (vêm do banco). */
export interface CompanyInput {
  name: string
  neighborhood: string | null
  city: string | null
  state: string | null
  street: string | null
  number: string | null
  postal_code: string | null
  phone: string | null
  whatsapp: string | null
  instagram_url: string | null
  facebook_url: string | null
  google_rating: number | null
  google_reviews_count: number | null
  google_maps_url: string | null
  google_primary_type?: string | null
}
