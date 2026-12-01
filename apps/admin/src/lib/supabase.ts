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

/**
 * Cliente único do Supabase. Usa apenas a chave pública (anon/publishable);
 * toda autorização é feita por RLS no banco.
 * Quando `VITE_SUPABASE_SCHEMA=lynus`, opera 100% isolado no schema `lynus`
 * sem interferir em outros sistemas no schema `public`.
 */
export const supabase: TypedSupabaseClient | null = envResult.ok
  ? createClient<SharedDatabase, SupabaseSchema>(envResult.env.VITE_SUPABASE_URL, envResult.env.VITE_SUPABASE_ANON_KEY, {
      db: { schema: supabaseSchema },
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    })
  : null

export function getSupabase(): TypedSupabaseClient {
  if (!supabase) throw new Error('Supabase não configurado')
  return supabase
}
