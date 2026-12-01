import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { Alert, Button, Field, Input } from '@/components/ui'
import { toUserMessage } from '@/lib/errors'
import { ORG_SLUG_RE, slugify } from '@/lib/format'
import { getSupabase } from '@/lib/supabase'
import { useAuth } from '@/providers/AuthProvider'
import { useOrg } from '@/providers/OrgProvider'

export function CreateOrganizationPage() {
  const { memberships, refresh, switchOrg } = useOrg()
  const { signOut } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const effectiveSlug = slugTouched ? slug : slugify(name)
  const slugValid = ORG_SLUG_RE.test(effectiveSlug)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (name.trim().length < 2) return setError('Informe o nome da organização')
    if (!slugValid) return setError('Identificador inválido: use de 3 a 48 letras minúsculas, números ou hífens')
    setError(null)
    setBusy(true)
    try {
      const { data, error: rpcError } = await getSupabase().rpc('create_organization', {
        p_name: name.trim(),
        p_slug: effectiveSlug,
      })
      if (rpcError) throw rpcError
      await refresh()
      if (data) switchOrg(data.id)
      navigate('/', { replace: true })
    } catch (err) {
      setError(toUserMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout
      title={memberships.length ? 'Nova organização' : 'Crie sua organização'}
      subtitle="A organização reúne sua equipe, empresas prospectadas, sites e clientes. Os dados ficam isolados de outras organizações."
    >
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {error && <Alert>{error}</Alert>}
        <Field label="Nome da organização">
          {(id) => <Input id={id} value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Lynus Tech" maxLength={120} autoFocus />}
        </Field>
        <Field
          label="Identificador"
          hint="Usado internamente em URLs. Letras minúsculas, números e hífens."
          error={effectiveSlug && !slugValid ? 'Identificador inválido' : undefined}
        >
          {(id, d) => (
            <Input
              id={id}
              aria-describedby={d}
              value={effectiveSlug}
              onChange={(e) => {
                setSlugTouched(true)
                setSlug(e.target.value.toLowerCase())
              }}
              maxLength={48}
            />
          )}
        </Field>
        <Button type="submit" size="lg" className="w-full" loading={busy}>Criar organização</Button>
        <div className="flex justify-between text-sm">
          {memberships.length > 0 ? (
            <button type="button" onClick={() => navigate(-1)} className="text-ink-3 hover:text-ink">Cancelar</button>
          ) : (
            <span className="text-xs text-ink-3">Recebeu um convite? Abra o link enviado a você.</span>
          )}
          <button type="button" onClick={() => void signOut()} className="text-ink-3 hover:text-ink">Sair</button>
        </div>
      </form>
    </AuthLayout>
  )
}
