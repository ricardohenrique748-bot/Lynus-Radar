import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'
import { envResult } from './env'

export type SupabaseSchema = 'public' | 'lynus'

/** Mesma estrutura de tabelas/RPCs disponível tanto em `public` quanto no schema isolado `lynus`. */
type SharedDatabase = Database & {
  lynus: Database['public']
}

export type TypedSupabaseClient = SupabaseClient<SharedDatabase, SupabaseSchema>

export const supabaseSchema: SupabaseSchema =
  envResult.ok && envResult.env.VITE_SUPABASE_SCHEMA === 'lynus' ? 'lynus' : 'public'

const REMEMBER_PREF_KEY = 'lynus.auth.remember'

export function getRememberPreference(): boolean {
  if (typeof window === 'undefined') return true
  return window.localStorage.getItem(REMEMBER_PREF_KEY) !== 'false'
}

export function setRememberPreference(remember: boolean): void {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(REMEMBER_PREF_KEY, remember ? 'true' : 'false')
}

/**
 * Armazenamento de sessão respeitando "Manter conectado":
 * - marcado: salva em localStorage (permanece logado ao reabrir o navegador)
 * - desmarcado: salva em sessionStorage (encerra ao fechar a aba/navegador)
 */
const authStorage = {
  getItem(key: string): string | null {
    if (typeof window === 'undefined') return null
    return window.localStorage.getItem(key) ?? window.sessionStorage.getItem(key)
  },
  setItem(key: string, value: string): void {
    if (typeof window === 'undefined') return
    if (getRememberPreference()) {
      window.localStorage.setItem(key, value)
      window.sessionStorage.removeItem(key)
    } else {
      window.sessionStorage.setItem(key, value)
      window.localStorage.removeItem(key)
    }
  },
  removeItem(key: string): void {
    if (typeof window === 'undefined') return
    window.localStorage.removeItem(key)
    window.sessionStorage.removeItem(key)
  },
}

/**
 * Cliente único do Supabase. Usa apenas a chave pública (anon/publishable);
 * toda autorização é feita por RLS no banco.
 * Quando `VITE_SUPABASE_SCHEMA=lynus`, opera 100% isolado no schema `lynus`
 * sem interferir em outros sistemas no schema `public`.
 */
export const supabase: TypedSupabaseClient | null = envResult.ok
  ? createClient<SharedDatabase, SupabaseSchema>(envResult.env.VITE_SUPABASE_URL, envResult.env.VITE_SUPABASE_ANON_KEY, {
      db: { schema: supabaseSchema },
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storage: authStorage,
      },
    })
  : null

export function getSupabase(): TypedSupabaseClient {
  if (!supabase) throw new Error('Supabase não configurado')
  return supabase
}
