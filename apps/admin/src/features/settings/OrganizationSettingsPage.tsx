import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, Copy, Link2, Trash2, UserPlus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { z } from 'zod'
import { Alert, Badge, Button, Card, CardHeader, EmptyState, Field, Input, Select, Spinner } from '@/components/ui'
import { toUserMessage } from '@/lib/errors'
import { initials } from '@/lib/format'
import { getSupabase } from '@/lib/supabase'
import { useAuth } from '@/providers/AuthProvider'
import { ROLE_LABELS, useCurrentOrg, useOrg } from '@/providers/OrgProvider'
import type { OrganizationInvitationRow, OrgRole } from '@/types/database'

const ASSIGNABLE_ROLES: OrgRole[] = ['admin', 'manager', 'sales', 'designer', 'viewer']

export function OrganizationSettingsPage() {
  const { organization, role } = useCurrentOrg()
  const { can } = useOrg()
  return (
    <div className="animate-fade-up space-y-6">
      <header>
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-brand-strong">Configurações</p>
        <h1 className="mt-1 font-display text-2xl font-semibold text-ink">Organização</h1>
        <p className="mt-1 text-sm text-ink-3">Seu papel: {ROLE_LABELS[role]}</p>
      </header>
      <GeneralSection key={organization.id} />
      <RadarLimitSection key={`radar-${organization.id}`} />
      <MembersSection />
      {can('manage_members') && <InvitationsSection />}
      {can('delete_org') && <DangerZone />}
    </div>
  )
}

/* ------------------------------------------------------------------ Limite do Radar */
function RadarLimitSection() {
  const { organization } = useCurrentOrg()
  const { can, refresh } = useOrg()
  const settings = (organization.settings ?? {}) as { radar?: { monthly_limit_usd?: number } }
  const current = settings.radar?.monthly_limit_usd ?? 10
  const [value, setValue] = useState(String(current).replace('.', ','))
  const [msg, setMsg] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null)
  const editable = can('manage_org')

  const save = useMutation({
    mutationFn: async () => {
      const limit = Number(value.replace(',', '.'))
      if (!Number.isFinite(limit) || limit < 0 || limit > 1000) throw new Error('Informe um valor entre 0 e 1.000 dólares.')
      const next = { ...settings, radar: { ...settings.radar, monthly_limit_usd: Math.round(limit * 100) / 100 } }
      const { error } = await getSupabase().from('organizations').update({ settings: next }).eq('id', organization.id)
      if (error) throw error
    },
    onSuccess: async () => {
      await refresh()
      setMsg({ tone: 'success', text: 'Limite salvo.' })
    },
    onError: (e) => setMsg({ tone: 'danger', text: toUserMessage(e) }),
  })

  return (
    <Card>
      <CardHeader
        title="Limite mensal do Radar"
        description="Teto de gasto com a API do Google Maps por mês. Buscas que passariam do limite são bloqueadas."
      />
      <form
        className="flex flex-wrap items-end gap-3 p-5"
        onSubmit={(e) => {
          e.preventDefault()
          setMsg(null)
          save.mutate()
        }}
      >
        <div className="w-48">
          <Field label="Limite (US$)">
            {(id) => (
              <Input id={id} inputMode="decimal" value={value} disabled={!editable} onChange={(e) => setValue(e.target.value)} />
            )}
          </Field>
        </div>
        {editable && <Button type="submit" variant="secondary" loading={save.isPending}>Salvar</Button>}
        {!editable && <p className="text-xs text-ink-3">Somente proprietários e administradores alteram o limite.</p>}
        {msg && <div className="w-full"><Alert tone={msg.tone}>{msg.text}</Alert></div>}
      </form>
    </Card>
  )
}

/* ------------------------------------------------------------------ Dados gerais */
function GeneralSection() {
  const { organization } = useCurrentOrg()
  const { can, refresh } = useOrg()
  const [name, setName] = useState(organization.name)
  const [msg, setMsg] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null)
  const editable = can('manage_org')

  const save = useMutation({
    mutationFn: async () => {
      const trimmed = name.trim()
      if (trimmed.length < 2 || trimmed.length > 120) throw new Error('O nome deve ter entre 2 e 120 caracteres')
      const { error } = await getSupabase().from('organizations').update({ name: trimmed }).eq('id', organization.id)
      if (error) throw error
    },
    onSuccess: async () => {
      await refresh()
      setMsg({ tone: 'success', text: 'Dados salvos.' })
    },
    onError: (e) => setMsg({ tone: 'danger', text: toUserMessage(e) }),
  })

  return (
    <Card>
      <CardHeader title="Dados gerais" />
      <form
        className="grid gap-4 p-5 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault()
          setMsg(null)
          save.mutate()
        }}
      >
        <Field label="Nome">{(id) => <Input id={id} value={name} onChange={(e) => setName(e.target.value)} disabled={!editable} maxLength={120} />}</Field>
        <Field label="Identificador" hint="Não pode ser alterado.">{(id, d) => <Input id={id} aria-describedby={d} value={organization.slug} disabled />}</Field>
        {msg && <div className="sm:col-span-2"><Alert tone={msg.tone}>{msg.text}</Alert></div>}
        {editable && (
          <div className="sm:col-span-2">
            <Button type="submit" loading={save.isPending} disabled={name.trim() === organization.name}>Salvar</Button>
          </div>
        )}
      </form>
    </Card>
  )
}

/* ------------------------------------------------------------------ Membros */
interface MemberWithProfile {
  user_id: string
  role: OrgRole
  created_at: string
  full_name: string | null
}

function MembersSection() {
  const { organization, role: myRole } = useCurrentOrg()
  const { can, refresh } = useOrg()
  const { user } = useAuth()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [error, setError] = useState<string | null>(null)
  const key = ['org', organization.id, 'members']

  const members = useQuery({
    queryKey: key,
    queryFn: async (): Promise<MemberWithProfile[]> => {
      const sb = getSupabase()
      const { data, error } = await sb
        .from('organization_members')
        .select('user_id, role, created_at')
        .eq('organization_id', organization.id)
        .order('created_at')
      if (error) throw error
      const ids = (data ?? []).map((m) => m.user_id)
      const { data: profiles, error: pErr } = await sb.from('profiles').select('id, full_name').in('id', ids)
      if (pErr) throw pErr
      const names = new Map((profiles ?? []).map((p) => [p.id, p.full_name]))
      return (data ?? []).map((m) => ({ ...m, full_name: names.get(m.user_id) ?? null }))
    },
  })

  const changeRole = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: OrgRole }) => {
      const { error } = await getSupabase()
        .from('organization_members')
        .update({ role })
        .eq('organization_id', organization.id)
        .eq('user_id', userId)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
    onError: (e) => setError(toUserMessage(e)),
  })

  const remove = useMutation({
    mutationFn: async (userId: string) => {
      const { error } = await getSupabase()
        .from('organization_members')
        .delete()
        .eq('organization_id', organization.id)
        .eq('user_id', userId)
      if (error) throw error
      return userId
    },
    onSuccess: async (userId) => {
      if (userId === user?.id) {
        await refresh()
        navigate('/', { replace: true })
      } else {
        await qc.invalidateQueries({ queryKey: key })
      }
    },
    onError: (e) => setError(toUserMessage(e)),
  })

  const manage = can('manage_members')
  const roleOptions: OrgRole[] = myRole === 'owner' ? ['owner', ...ASSIGNABLE_ROLES] : ASSIGNABLE_ROLES

  return (
    <Card>
      <CardHeader title="Membros" description="Pessoas com acesso aos dados desta organização." />
      {error && <div className="px-5 pt-4"><Alert>{error}</Alert></div>}
      {members.isLoading ? (
        <div className="grid place-items-center py-10"><Spinner /></div>
      ) : members.error ? (
        <div className="p-5"><Alert>{toUserMessage(members.error)}</Alert></div>
      ) : (
        <ul className="divide-y divide-line">
          {members.data?.map((m) => {
            const isMe = m.user_id === user?.id
            // admin não pode alterar owners (o banco também bloqueia)
            const canEdit = manage && !isMe && (myRole === 'owner' || m.role !== 'owner')
            return (
              <li key={m.user_id} className="flex flex-wrap items-center gap-3 px-5 py-3.5">
                <span className="grid size-9 place-items-center rounded-full bg-surface-3 text-xs font-medium text-ink-2">
                  {initials(m.full_name)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-ink">
                    {m.full_name || 'Sem nome'} {isMe && <span className="text-ink-3">(você)</span>}
                  </p>
                  <p className="text-[11px] text-ink-3">Desde {new Date(m.created_at).toLocaleDateString('pt-BR')}</p>
                </div>
                {canEdit ? (
                  <Select
                    aria-label={`Papel de ${m.full_name ?? 'membro'}`}
                    className="h-8 w-44 text-xs"
                    value={m.role}
                    onChange={(e) => {
                      setError(null)
                      changeRole.mutate({ userId: m.user_id, role: e.target.value as OrgRole })
                    }}
                  >
                    {roleOptions.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                  </Select>
                ) : (
                  <Badge tone={m.role === 'owner' ? 'brand' : 'neutral'}>{ROLE_LABELS[m.role]}</Badge>
                )}
                {(canEdit || isMe) && (
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={isMe ? 'Sair da organização' : `Remover ${m.full_name ?? 'membro'}`}
                    onClick={() => {
                      const msg = isMe ? 'Deseja sair desta organização?' : `Remover ${m.full_name ?? 'este membro'} da organização?`
                      if (window.confirm(msg)) {
                        setError(null)
                        remove.mutate(m.user_id)
                      }
                    }}
                  >
                    {isMe ? 'Sair' : <Trash2 className="size-4" />}
                  </Button>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}

/* ------------------------------------------------------------------ Convites */
function InvitationsSection() {
  const { organization } = useCurrentOrg()
  const { user } = useAuth()
  const qc = useQueryClient()
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<OrgRole>('sales')
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState<string | null>(null)
  const key = ['org', organization.id, 'invitations']

  const invitations = useQuery({
    queryKey: key,
    queryFn: async (): Promise<OrganizationInvitationRow[]> => {
      const { data, error } = await getSupabase()
        .from('organization_invitations')
        .select('*')
        .eq('organization_id', organization.id)
        .is('accepted_at', null)
        .order('created_at', { ascending: false })
      if (error) throw error
      return data ?? []
    },
  })

  const create = useMutation({
    mutationFn: async () => {
      const parsed = z.email('Informe um e-mail válido').safeParse(email.trim().toLowerCase())
      if (!parsed.success) throw new Error(parsed.error.issues[0]?.message)
      const { error } = await getSupabase()
        .from('organization_invitations')
        .insert({ organization_id: organization.id, email: parsed.data, role, invited_by: user!.id })
      if (error) throw error
    },
    onSuccess: async () => {
      setEmail('')
      await qc.invalidateQueries({ queryKey: key })
    },
    onError: (e) => setError(toUserMessage(e)),
  })

  const revoke = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await getSupabase().from('organization_invitations').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
    onError: (e) => setError(toUserMessage(e)),
  })

  async function copyLink(inv: OrganizationInvitationRow) {
    await navigator.clipboard.writeText(`${window.location.origin}/convite/${inv.token}`)
    setCopied(inv.id)
    setTimeout(() => setCopied(null), 2000)
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    create.mutate()
  }

  return (
    <Card>
      <CardHeader
        title="Convites"
        description="Gere um link de convite e envie à pessoa. O link vale por 7 dias e só funciona para o e-mail convidado."
      />
      <form onSubmit={onSubmit} className="flex flex-wrap items-end gap-3 border-b border-line p-5">
        <div className="min-w-56 flex-1">
          <Field label="E-mail">{(id) => <Input id={id} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="pessoa@empresa.com.br" />}</Field>
        </div>
        <div className="w-44">
          <Field label="Papel">
            {(id) => (
              <Select id={id} value={role} onChange={(e) => setRole(e.target.value as OrgRole)}>
                {ASSIGNABLE_ROLES.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
              </Select>
            )}
          </Field>
        </div>
        <Button type="submit" icon={<UserPlus className="size-4" />} loading={create.isPending}>Criar convite</Button>
        {error && <div className="w-full"><Alert>{error}</Alert></div>}
      </form>
      {invitations.isLoading ? (
        <div className="grid place-items-center py-8"><Spinner /></div>
      ) : !invitations.data?.length ? (
        <EmptyState icon={<Link2 className="size-5" />} title="Nenhum convite pendente" />
      ) : (
        <ul className="divide-y divide-line">
          {invitations.data.map((inv) => {
            const expired = new Date(inv.expires_at) < new Date()
            return (
              <li key={inv.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-ink">{inv.email}</p>
                  <p className="text-[11px] text-ink-3">
                    {ROLE_LABELS[inv.role]} · {expired ? 'expirado' : `expira em ${new Date(inv.expires_at).toLocaleDateString('pt-BR')}`}
                  </p>
                </div>
                {expired ? <Badge tone="warning">Expirado</Badge> : (
                  <Button size="sm" variant="secondary" onClick={() => void copyLink(inv)}
                    icon={copied === inv.id ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}>
                    {copied === inv.id ? 'Copiado' : 'Copiar link'}
                  </Button>
                )}
                <Button size="sm" variant="ghost" aria-label={`Revogar convite de ${inv.email}`} onClick={() => revoke.mutate(inv.id)}>
                  <Trash2 className="size-4" />
                </Button>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}

/* ------------------------------------------------------------------ Exclusão */
function DangerZone() {
  const { organization } = useCurrentOrg()
  const { refresh } = useOrg()
  const navigate = useNavigate()
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)

  const del = useMutation({
    mutationFn: async () => {
      const { error } = await getSupabase().from('organizations').delete().eq('id', organization.id)
      if (error) throw error
    },
    onSuccess: async () => {
      localStorage.removeItem('lynus.currentOrg')
      await refresh()
      navigate('/', { replace: true })
    },
    onError: (e) => setError(toUserMessage(e)),
  })

  return (
    <Card className="border-danger/25">
      <CardHeader title="Excluir organização" description="Remove permanentemente todas as empresas, sites, leads, clientes e registros financeiros desta organização. Não pode ser desfeito." />
      <div className="flex flex-wrap items-end gap-3 p-5">
        <div className="min-w-56 flex-1">
          <Field label={`Digite "${organization.slug}" para confirmar`}>
            {(id) => <Input id={id} value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="off" />}
          </Field>
        </div>
        <Button variant="danger" disabled={confirm !== organization.slug} loading={del.isPending} onClick={() => del.mutate()}>
          Excluir definitivamente
        </Button>
        {error && <div className="w-full"><Alert>{error}</Alert></div>}
      </div>
    </Card>
  )
}
