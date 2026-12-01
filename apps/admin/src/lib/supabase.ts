import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'
import { envResult } from './env'

export type TypedSupabaseClient = SupabaseClient<Database>

/**
 * Cliente único do Supabase. Usa apenas a chave pública (anon/publishable);
 * toda autorização é feita por RLS no banco.
 * É `null` quando o .env não está configurado (a UI mostra a tela de configuração).
 */
export const supabase: TypedSupabaseClient | null = envResult.ok
  ? createClient<Database>(envResult.env.VITE_SUPABASE_URL, envResult.env.VITE_SUPABASE_ANON_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    })
  : null

export function getSupabase(): TypedSupabaseClient {
  if (!supabase) throw new Error('Supabase não configurado')
  return supabase
}
