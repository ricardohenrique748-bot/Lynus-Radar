import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { Alert, Button, Card, CardHeader, Field, Input, Spinner } from '@/components/ui'
import { toUserMessage } from '@/lib/errors'
import { getSupabase } from '@/lib/supabase'
import { useAuth } from '@/providers/AuthProvider'

export function ProfileSettingsPage() {
  const { user } = useAuth()
  const qc = useQueryClient()
  const [name, setName] = useState('')
  const [msg, setMsg] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null)

  const profile = useQuery({
    queryKey: ['profile', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await getSupabase().from('profiles').select('*').eq('id', user!.id).single()
      if (error) throw error
      return data
    },
  })

  useEffect(() => {
    if (profile.data) setName(profile.data.full_name ?? '')
  }, [profile.data])

  const save = useMutation({
    mutationFn: async () => {
      const trimmed = name.trim()
      if (trimmed.length < 2 || trimmed.length > 120) throw new Error('O nome deve ter entre 2 e 120 caracteres')
      const sb = getSupabase()
      const { error } = await sb.from('profiles').update({ full_name: trimmed }).eq('id', user!.id)
      if (error) throw error
      // mantém o nome exibido na sessão sincronizado
      const { error: authErr } = await sb.auth.updateUser({ data: { full_name: trimmed } })
      if (authErr) throw authErr
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['profile'] })
      await qc.invalidateQueries({ predicate: (q) => q.queryKey[2] === 'members' })
      setMsg({ tone: 'success', text: 'Perfil atualizado.' })
    },
    onError: (e) => setMsg({ tone: 'danger', text: toUserMessage(e) }),
  })

  return (
    <div className="animate-fade-up space-y-6">
      <header>
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-brand-strong">Configurações</p>
        <h1 className="mt-1 font-display text-2xl font-semibold text-ink">Meu perfil</h1>
      </header>
      <Card>
        <CardHeader title="Dados pessoais" />
        {profile.isLoading ? (
          <div className="grid place-items-center py-10"><Spinner /></div>
        ) : (
          <form
            className="grid gap-4 p-5 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault()
              setMsg(null)
              save.mutate()
            }}
          >
            <Field label="Nome completo">{(id) => <Input id={id} value={name} onChange={(e) => setName(e.target.value)} maxLength={120} />}</Field>
            <Field label="E-mail" hint="Para alterar o e-mail, contate um administrador.">
              {(id, d) => <Input id={id} aria-describedby={d} value={user?.email ?? ''} disabled />}
            </Field>
            {msg && <div className="sm:col-span-2"><Alert tone={msg.tone}>{msg.text}</Alert></div>}
            <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
              <Button type="submit" loading={save.isPending}>Salvar</Button>
            </div>
          </form>
        )}
      </Card>
      <ChangePasswordCard />
    </div>
  )
}

function ChangePasswordCard() {
  const { updatePassword } = useAuth()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [msg, setMsg] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null)

  const save = useMutation({
    mutationFn: async () => {
      if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
        throw new Error('A senha precisa ter ao menos 8 caracteres, com letras e números')
      }
      if (password !== confirm) throw new Error('As senhas não conferem')
      await updatePassword(password)
    },
    onSuccess: () => {
      setPassword('')
      setConfirm('')
      setMsg({ tone: 'success', text: 'Senha alterada.' })
    },
    onError: (e) => setMsg({ tone: 'danger', text: toUserMessage(e) }),
  })

  return (
    <Card>
      <CardHeader title="Alterar senha" />
      <form
        className="grid gap-4 p-5 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault()
          setMsg(null)
          save.mutate()
        }}
      >
        <Field label="Nova senha" hint="Mínimo de 8 caracteres, com letras e números.">
          {(id, d) => <Input id={id} aria-describedby={d} type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />}
        </Field>
        <Field label="Confirmar nova senha">
          {(id) => <Input id={id} type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />}
        </Field>
        {msg && <div className="sm:col-span-2"><Alert tone={msg.tone}>{msg.text}</Alert></div>}
        <div className="sm:col-span-2">
          <Button type="submit" variant="secondary" loading={save.isPending} disabled={!password}>Alterar senha</Button>
        </div>
      </form>
    </Card>
  )
}
