import { z } from 'zod'

const envSchema = z.object({
  VITE_SUPABASE_URL: z.url({ message: 'VITE_SUPABASE_URL deve ser uma URL válida' }),
  VITE_SUPABASE_ANON_KEY: z.string().min(20, 'VITE_SUPABASE_ANON_KEY ausente ou inválida'),
  /** "true" quando o provedor Google está configurado no Supabase Auth. */
  VITE_AUTH_GOOGLE: z.enum(['true', 'false']).optional(),
  /** Schema Postgres usado pelo app ("public" por padrão; "lynus" em bancos compartilhados). */
  VITE_SUPABASE_SCHEMA: z.enum(['public', 'lynus']).optional(),
  /** Domínio público opcional onde as prévias /p/:slug ficam acessíveis (ex.: https://app.seudominio.com.br). */
  VITE_PUBLIC_PREVIEW_URL: z.url({ message: 'VITE_PUBLIC_PREVIEW_URL deve ser uma URL válida' }).optional().or(z.literal('')),
})

export type Env = z.infer<typeof envSchema>

export function parseEnv(raw: Record<string, unknown>):
  | { ok: true; env: Env }
  | { ok: false; issues: string[] } {
  const parsed = envSchema.safeParse(raw)
  if (parsed.success) {
    if (parsed.data.VITE_SUPABASE_URL.includes('SEU-PROJETO')) {
      return { ok: false, issues: ['VITE_SUPABASE_URL ainda contém o valor de exemplo'] }
    }
    return { ok: true, env: parsed.data }
  }
  return { ok: false, issues: parsed.error.issues.map((i) => i.message) }
}

export const envResult = parseEnv(import.meta.env)

/** Login com Google só aparece quando o provedor foi configurado (sem botões que não funcionam). */
export const googleAuthEnabled = envResult.ok && envResult.env.VITE_AUTH_GOOGLE === 'true'

/** Monta a URL pública da prévia `/p/:slug`, usando VITE_PUBLIC_PREVIEW_URL ou a origem atual. */
export function publicPreviewUrl(slug: string, fallbackOrigin?: string): string {
  const configured = envResult.ok ? envResult.env.VITE_PUBLIC_PREVIEW_URL?.trim() : ''
  const origin = configured || fallbackOrigin || (typeof window !== 'undefined' ? window.location.origin : '')
  const base = origin.replace(/\/+$/, '')
  return `${base}/p/${encodeURIComponent(slug)}`
}

/** Detecta se a URL aponta para localhost/127.0.0.1 (inacessível no celular do cliente). */
export function isLocalPreviewUrl(url: string): boolean {
  try {
    const host = new URL(url).hostname.toLowerCase()
    return host === 'localhost' || host === '127.0.0.1' || host === '::1' || host.endsWith('.local')
  } catch {
    return false
  }
}
