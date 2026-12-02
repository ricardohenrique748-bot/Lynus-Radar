import type { Session, User } from '@supabase/supabase-js'
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { getSupabase } from '@/lib/supabase'

interface AuthContextValue {
  session: Session | null
  user: User | null
  loading: boolean
  /** true quando o usuário chegou pelo link de redefinição de senha */
  recoveryMode: boolean
  /** true quando a conta foi criada com senha temporária e precisa ser alterada no 1º acesso */
  mustChangePassword: boolean
  signIn(email: string, password: string): Promise<{ mustChangePassword: boolean }>
  signInWithGoogle(redirectPath?: string): Promise<void>
  signUp(email: string, password: string, fullName: string, redirectPath?: string): Promise<{ needsConfirmation: boolean; alreadyRegistered: boolean }>
  sendPasswordReset(email: string): Promise<void>
  updatePassword(password: string): Promise<void>
  signOut(): Promise<void>
}

export function userMustChangePassword(user: User | null | undefined): boolean {
  return user?.user_metadata?.must_change_password === true
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const supabase = getSupabase()
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [recoveryMode, setRecoveryMode] = useState(false)

  useEffect(() => {
    let active = true
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      setSession(data.session)
      setLoading(false)
    })
    const { data } = supabase.auth.onAuthStateChange((event, next) => {
      if (event === 'PASSWORD_RECOVERY') setRecoveryMode(true)
      if (event === 'SIGNED_OUT') setRecoveryMode(false)
      setSession(next)
      setLoading(false)
    })
    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [supabase])

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      loading,
      recoveryMode,
      mustChangePassword: userMustChangePassword(session?.user),
      async signIn(email, password) {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        return { mustChangePassword: userMustChangePassword(data.user) }
      },
      async signInWithGoogle(redirectPath = '/') {
        const { error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: { redirectTo: `${window.location.origin}${redirectPath}` },
        })
        if (error) throw error
      },
      async signUp(email, password, fullName, redirectPath = '/') {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName },
            emailRedirectTo: `${window.location.origin}${redirectPath}`,
          },
        })
        if (error) throw error
        // e-mail já cadastrado: o Supabase devolve um usuário sem identidades e não envia nada
        return { needsConfirmation: !data.session, alreadyRegistered: data.user?.identities?.length === 0 }
      },
      async sendPasswordReset(email) {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/redefinir-senha`,
        })
        if (error) throw error
      },
      async updatePassword(password) {
        const { data, error } = await supabase.auth.updateUser({
          password,
          data: { must_change_password: false },
        })
        if (error) throw error
        setRecoveryMode(false)
        if (data.user) {
          setSession((prev) => (prev ? { ...prev, user: data.user } : prev))
        }
      },
      async signOut() {
        await supabase.auth.signOut()
      },
    }),
    [supabase, session, loading, recoveryMode],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth deve ser usado dentro de <AuthProvider>')
  return ctx
}
