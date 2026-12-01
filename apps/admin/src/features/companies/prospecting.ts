import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getSupabase } from '@/lib/supabase'
import type { Database } from '@/types/database'

export type LeadStage = Database['public']['Enums']['lead_stage']
export type ActivityType = Database['public']['Enums']['activity_type']
export type ManualActivityType = 'note' | 'whatsapp' | 'call' | 'meeting' | 'email'

export type StageTone = 'brand' | 'warning' | 'danger' | 'info' | 'neutral'

export interface LeadStageMeta {
  label: string
  short: string
  tone: StageTone
}

export const LEAD_STAGES: Record<LeadStage, LeadStageMeta> = {
  found: { label: 'Não iniciada', short: 'Não iniciada', tone: 'neutral' },
  analyzed: { label: 'Analisada', short: 'Analisada', tone: 'neutral' },
  demo_created: { label: 'Prévia criada', short: 'Prévia criada', tone: 'info' },
  contact_prepared: { label: 'Contato preparado', short: 'Contato pronto', tone: 'info' },
  message_sent: { label: 'Mensagem enviada', short: 'Msg enviada', tone: 'info' },
  replied: { label: 'Respondeu', short: 'Respondeu', tone: 'warning' },
  interested: { label: 'Interessado', short: 'Interessado', tone: 'warning' },
  proposal_sent: { label: 'Proposta enviada', short: 'Proposta', tone: 'warning' },
  negotiation: { label: 'Em negociação', short: 'Negociação', tone: 'warning' },
  won: { label: 'Concluído / Fechado', short: 'Concluído', tone: 'brand' },
  lost: { label: 'Perdido / Sem interesse', short: 'Perdido', tone: 'danger' },
}

export const LEAD_STAGE_ORDER: LeadStage[] = [
  'found',
  'analyzed',
  'demo_created',
  'contact_prepared',
  'message_sent',
  'replied',
  'interested',
  'proposal_sent',
  'negotiation',
  'won',
  'lost',
]

export const MANUAL_ACTIVITY_TYPES: Array<{ id: ManualActivityType; label: string }> = [
  { id: 'note', label: 'Anotação' },
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'call', label: 'Ligação' },
  { id: 'meeting', label: 'Reunião' },
  { id: 'email', label: 'E-mail' },
]

export const ACTIVITY_TYPE_LABELS: Record<ActivityType, string> = {
  note: 'Anotação',
  whatsapp: 'WhatsApp',
  call: 'Ligação',
  meeting: 'Reunião',
  email: 'E-mail',
  stage_change: 'Mudança de etapa',
  system: 'Sistema',
}

export interface ActivityPreview {
  id: string
  type: ActivityType
  body: string | null
  created_at: string
}

/** Retorna a anotação mais recente com texto (ignora eventos automáticos sem descrição). */
export function getLatestProspectingNote(activities: ActivityPreview[] | null | undefined): ActivityPreview | null {
  if (!activities || activities.length === 0) return null
  let latest: ActivityPreview | null = null
  for (const act of activities) {
    if (!act.body?.trim()) continue
    if (!latest || act.created_at > latest.created_at) {
      latest = act
    }
  }
  return latest
}

/** Formata metadata `{ from, to }` gerado pelo trigger `track_lead_stage`. */
export function formatStageTransition(metadata: unknown): string | null {
  if (!metadata || typeof metadata !== 'object') return null
  const m = metadata as { from?: unknown; to?: unknown }
  const from = typeof m.from === 'string' && m.from in LEAD_STAGES ? LEAD_STAGES[m.from as LeadStage].label : null
  const to = typeof m.to === 'string' && m.to in LEAD_STAGES ? LEAD_STAGES[m.to as LeadStage].label : null
  if (from && to) return `Etapa alterada de "${from}" para "${to}".`
  if (to) return `Etapa definida como "${to}".`
  return null
}

/** Converte ISO UTC para o formato aceito por `<input type="datetime-local">`. */
export function toDateTimeLocalValue(iso: string | null | undefined): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export interface LeadActivityItem {
  id: string
  type: ActivityType
  body: string | null
  metadata: unknown
  created_at: string
  created_by: string | null
  author_name: string | null
}

export interface CompanyProspectingData {
  lead: {
    id: string
    stage: LeadStage
    next_contact_at: string | null
    lost_reason: string | null
    stage_changed_at: string
    won_at: string | null
  } | null
  activities: LeadActivityItem[]
}

export function useCompanyProspectingHistory(orgId: string, companyId: string, enabled = true) {
  return useQuery({
    queryKey: ['org', orgId, 'prospecting', companyId],
    enabled: enabled && Boolean(orgId && companyId),
    queryFn: async (): Promise<CompanyProspectingData> => {
      const sb = getSupabase()
      const { data: lead, error: leadErr } = await sb
        .from('leads')
        .select('id, stage, next_contact_at, lost_reason, stage_changed_at, won_at')
        .eq('organization_id', orgId)
        .eq('company_id', companyId)
        .maybeSingle()
      if (leadErr) throw leadErr
      if (!lead) return { lead: null, activities: [] }

      const { data: rows, error: actErr } = await sb
        .from('lead_activities')
        .select('id, type, body, metadata, created_at, created_by')
        .eq('organization_id', orgId)
        .eq('lead_id', lead.id)
        .order('created_at', { ascending: false })
        .limit(50)
      if (actErr) throw actErr

      const userIds = [...new Set((rows ?? []).map((r) => r.created_by).filter((x): x is string => Boolean(x)))]
      const authorMap = new Map<string, string>()
      if (userIds.length > 0) {
        const { data: profiles } = await sb.from('profiles').select('id, full_name').in('id', userIds)
        for (const p of profiles ?? []) {
          if (p.full_name) authorMap.set(p.id, p.full_name)
        }
      }

      return {
        lead,
        activities: (rows ?? []).map((r) => ({
          id: r.id,
          type: r.type,
          body: r.body,
          metadata: r.metadata,
          created_at: r.created_at,
          created_by: r.created_by,
          author_name: r.created_by ? (authorMap.get(r.created_by) ?? null) : null,
        })),
      }
    },
  })
}

export interface UpdateProspectingInput {
  companyId: string
  stage: LeadStage
  note?: string
  activityType?: ManualActivityType
  /** String de `<input type="datetime-local">` ou ISO; `""` ou `null` limpa o próximo retorno. */
  nextContactAt?: string | null
}

/** Atualiza a etapa/próximo contato do lead e registra a descrição no histórico da prospecção. */
export function useUpdateProspectingProgress(orgId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: UpdateProspectingInput) => {
      const sb = getSupabase()
      const { data: auth } = await sb.auth.getUser()
      const userId = auth.user?.id ?? null
      const now = new Date().toISOString()

      const nextContactIso =
        input.nextContactAt && input.nextContactAt.trim()
          ? new Date(input.nextContactAt).toISOString()
          : null

      const { data: existing, error: selErr } = await sb
        .from('leads')
        .select('id, stage, won_at')
        .eq('organization_id', orgId)
        .eq('company_id', input.companyId)
        .maybeSingle()
      if (selErr) throw selErr

      let leadId: string
      const nextWonAt =
        input.stage === 'won' ? (existing?.won_at ?? now) : null
      const trimmedNote = input.note?.trim() ?? ''

      if (existing) {
        const patch: Database['public']['Tables']['leads']['Update'] = {
          stage: input.stage,
          won_at: nextWonAt,
          ...(input.nextContactAt !== undefined ? { next_contact_at: nextContactIso } : {}),
          ...(input.stage === 'lost' && trimmedNote ? { lost_reason: trimmedNote } : {}),
          ...(input.stage !== 'lost' ? { lost_reason: null } : {}),
        }
        const { error: upErr } = await sb.from('leads').update(patch).eq('id', existing.id)
        if (upErr) throw upErr
        leadId = existing.id
      } else {
        const { data: created, error: insErr } = await sb
          .from('leads')
          .insert({
            organization_id: orgId,
            company_id: input.companyId,
            stage: input.stage,
            won_at: nextWonAt,
            next_contact_at: nextContactIso,
            lost_reason: input.stage === 'lost' && trimmedNote ? trimmedNote : null,
            owner_id: userId,
            created_by: userId,
          })
          .select('id')
          .single()
        if (insErr) throw insErr
        leadId = created.id
      }

      if (trimmedNote) {
        const { error: actErr } = await sb.from('lead_activities').insert({
          organization_id: orgId,
          lead_id: leadId,
          type: input.activityType ?? 'note',
          body: trimmedNote,
          metadata: { stage: input.stage },
          created_by: userId,
        })
        if (actErr) throw actErr
      }

      return { leadId }
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ['org', orgId] }),
  })
}
