import { z } from 'zod'

const envSchema = z.object({
  VITE_SUPABASE_URL: z.url({ message: 'VITE_SUPABASE_URL deve ser uma URL válida' }),
  VITE_SUPABASE_ANON_KEY: z.string().min(20, 'VITE_SUPABASE_ANON_KEY ausente ou inválida'),
  /** "true" quando o provedor Google está configurado no Supabase Auth. */
  VITE_AUTH_GOOGLE: z.enum(['true', 'false']).optional(),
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
