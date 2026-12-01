import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { Alert, Button, FullPageSpinner } from '@/components/ui'
import { toUserMessage } from '@/lib/errors'
import { getSupabase } from '@/lib/supabase'
import { useAuth } from '@/providers/AuthProvider'
import { ROLE_LABELS } from '@/providers/OrgProvider'

/** Página pública: mostra o convite e permite aceitá-lo após login/cadastro. */
export function AcceptInvitationPage() {
  const { token = '' } = useParams()
  const { user, loading: authLoading, signOut } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const preview = useQuery({
    queryKey: ['invitation', token],
    enabled: /^[a-f0-9]{48}$/.test(token),
    queryFn: async () => {
      const { data, error } = await getSupabase().rpc('get_invitation_preview', { p_token: token })
      if (error) throw error
      return data?.[0] ?? null
    },
  })

  if (authLoading || preview.isLoading) return <FullPageSpinner />

  const inv = preview.data
  if (!inv || inv.expired || inv.accepted) {
    return (
      <AuthLayout title="Convite indisponível">
        <Alert>
          {inv?.accepted ? 'Este convite já foi aceito.' : 'Este convite é inválido ou expirou. Peça um novo convite ao administrador.'}
        </Alert>
        <p className="mt-6 text-sm"><Link to="/" className="text-brand-strong hover:underline">Ir para o painel</Link></p>
      </AuthLayout>
    )
  }

  const here = `/convite/${token}`
  const wrongAccount = user && user.email?.toLowerCase() !== inv.email.toLowerCase()

  async function accept() {
    setBusy(true)
    setError(null)
    try {
      const { data: orgId, error: rpcError } = await getSupabase().rpc('accept_invitation', { p_token: token })
      if (rpcError) throw rpcError
      if (orgId) localStorage.setItem('lynus.currentOrg', orgId)
      await queryClient.invalidateQueries({ queryKey: ['memberships'] })
      navigate('/', { replace: true })
    } catch (err) {
      setError(toUserMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout
      title={`Convite para ${inv.organization_name}`}
      subtitle={<>Você foi convidado como <strong className="text-ink">{ROLE_LABELS[inv.role]}</strong> ({inv.email}).</>}
    >
      <div className="space-y-4">
        {error && <Alert>{error}</Alert>}
        {!user && (
          <>
            <Button size="lg" className="w-full" onClick={() => navigate(`/cadastro?next=${encodeURIComponent(here)}`)}>
              Criar conta com {inv.email}
            </Button>
            <Button size="lg" variant="secondary" className="w-full" onClick={() => navigate(`/entrar?next=${encodeURIComponent(here)}`)}>
              Já tenho conta
            </Button>
          </>
        )}
        {user && wrongAccount && (
          <>
            <Alert>
              Você está conectado como {user.email}. Este convite é para {inv.email}.
            </Alert>
            <Button size="lg" variant="secondary" className="w-full" onClick={() => void signOut()}>
              Sair e entrar com outra conta
            </Button>
          </>
        )}
        {user && !wrongAccount && (
          <Button size="lg" className="w-full" loading={busy} onClick={() => void accept()}>
            Aceitar convite
          </Button>
        )}
      </div>
    </AuthLayout>
  )
}
