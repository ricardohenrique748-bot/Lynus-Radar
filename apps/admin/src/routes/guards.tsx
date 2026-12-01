import { Navigate, Outlet, useLocation } from 'react-router'
import { FullPageSpinner, Alert } from '@/components/ui'
import { toUserMessage } from '@/lib/errors'
import { useAuth } from '@/providers/AuthProvider'
import { OrgProvider, useOrg } from '@/providers/OrgProvider'

/** Exige sessão. Redireciona para /entrar preservando o destino. */
export function RequireAuth() {
  const { user, loading, recoveryMode, mustChangePassword } = useAuth()
  const location = useLocation()
  if (loading) return <FullPageSpinner />
  if (!user) {
    const next = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`/entrar?next=${next}`} replace />
  }
  if (recoveryMode || mustChangePassword) {
    const dest = safeNext(location.pathname + location.search)
    const to = dest !== '/' ? `/redefinir-senha?next=${encodeURIComponent(dest)}` : '/redefinir-senha'
    return <Navigate to={to} replace />
  }
  return (
    <OrgProvider>
      <Outlet />
    </OrgProvider>
  )
}

/** Exige ao menos uma organização; senão leva ao onboarding. */
export function RequireOrg() {
  const { current, loading, error } = useOrg()
  if (loading) return <FullPageSpinner />
  if (error) {
    return (
      <div className="mx-auto max-w-md p-10">
        <Alert>{toUserMessage(error)}</Alert>
      </div>
    )
  }
  if (!current) return <Navigate to="/organizacao/nova" replace />
  return <Outlet />
}

/** Páginas públicas de autenticação: quem já está logado vai para o destino. */
export function GuestOnly() {
  const { user, loading, recoveryMode, mustChangePassword } = useAuth()
  const location = useLocation()
  if (loading) return <FullPageSpinner />
  if (user) {
    const next = safeNext(new URLSearchParams(location.search).get('next'))
    if (recoveryMode || mustChangePassword) {
      const to = next !== '/' ? `/redefinir-senha?next=${encodeURIComponent(next)}` : '/redefinir-senha'
      return <Navigate to={to} replace />
    }
    return <Navigate to={next} replace />
  }
  return <Outlet />
}

/** Aceita apenas caminhos internos (evita open redirect). */
export function safeNext(next: string | null): string {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) return '/'
  return next
}
