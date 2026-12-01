import { clsx } from 'clsx'
import {
  ArrowRight,
  CalendarClock,
  Check,
  Clock,
  Mail,
  MessageCircle,
  NotebookPen,
  Phone,
  Users,
  X,
} from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Alert, Badge, Button, Card, CardHeader, Select, Spinner } from '@/components/ui'
import { toUserMessage } from '@/lib/errors'
import { useCurrentOrg, useOrg } from '@/providers/OrgProvider'
import {
  ACTIVITY_TYPE_LABELS,
  formatStageTransition,
  LEAD_STAGE_ORDER,
  LEAD_STAGES,
  MANUAL_ACTIVITY_TYPES,
  toDateTimeLocalValue,
  useCompanyProspectingHistory,
  useUpdateProspectingProgress,
  type ActivityType,
  type LeadActivityItem,
  type LeadStage,
  type ManualActivityType,
} from './prospecting'

const fmtDt = (s: string | null | undefined) =>
  s ? new Date(s).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '—'

function activityIcon(type: ActivityType) {
  switch (type) {
    case 'whatsapp':
      return <MessageCircle className="size-3.5 text-brand-strong" />
    case 'call':
      return <Phone className="size-3.5 text-info" />
    case 'meeting':
      return <Users className="size-3.5 text-warning" />
    case 'email':
      return <Mail className="size-3.5 text-ink-2" />
    case 'stage_change':
      return <ArrowRight className="size-3.5 text-ink-3" />
    default:
      return <NotebookPen className="size-3.5 text-brand-strong" />
  }
}

interface ProspectingEditorProps {
  companyId: string
  initialStage: LeadStage
  initialNextContactAt?: string | null
  compact?: boolean
  onSaved?: () => void
}

function ProspectingEditor({
  companyId,
  initialStage,
  initialNextContactAt,
  compact = false,
  onSaved,
}: ProspectingEditorProps) {
  const { organization } = useCurrentOrg()
  const { can } = useOrg()
  const canWrite = can('write')

  const history = useCompanyProspectingHistory(organization.id, companyId)
  const update = useUpdateProspectingProgress(organization.id)

  const currentStage = history.data?.lead?.stage ?? initialStage
  const currentNextContact = history.data?.lead?.next_contact_at ?? initialNextContactAt ?? null

  const [stage, setStage] = useState<LeadStage>(currentStage)
  const [activityType, setActivityType] = useState<ManualActivityType>('note')
  const [note, setNote] = useState('')
  const [nextContact, setNextContact] = useState(() => toDateTimeLocalValue(currentNextContact))
  const [syncedLeadId, setSyncedLeadId] = useState<string | null>(null)
  const [savedBanner, setSavedBanner] = useState(false)

  // Sincroniza quando o histórico carregar do servidor pela primeira vez
  useEffect(() => {
    const lead = history.data?.lead
    if (!lead) return
    const key = `${lead.id}:${lead.stage}:${lead.next_contact_at ?? ''}`
    if (key !== syncedLeadId) {
      setStage(lead.stage)
      setNextContact(toDateTimeLocalValue(lead.next_contact_at))
      setSyncedLeadId(key)
    }
  }, [history.data?.lead, syncedLeadId])

  const initialLocalNext = toDateTimeLocalValue(currentNextContact)
  const hasChanges = note.trim().length > 0 || stage !== currentStage || nextContact !== initialLocalNext

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!canWrite || !hasChanges) return
    try {
      await update.mutateAsync({
        companyId,
        stage,
        note,
        activityType,
        nextContactAt: nextContact || null,
      })
      setNote('')
      setSavedBanner(true)
      setTimeout(() => setSavedBanner(false), 2600)
      onSaved?.()
    } catch {
      // erro exibido em update.error
    }
  }

  const activities = history.data?.activities ?? []

  return (
    <div className="space-y-5">
      {canWrite && (
        <form onSubmit={onSubmit} className="space-y-4">
          {update.error && <Alert>{toUserMessage(update.error)}</Alert>}
          {savedBanner && !onSaved && (
            <Alert tone="success">Andamento da prospecção salvo no histórico.</Alert>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-ink-2">Etapa atual</label>
              <Select
                aria-label="Etapa atual da prospecção"
                value={stage}
                onChange={(e) => setStage(e.target.value as LeadStage)}
              >
                {LEAD_STAGE_ORDER.map((st) => (
                  <option key={st} value={st}>
                    {LEAD_STAGES[st].label}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="block text-xs font-medium text-ink-2">Próximo retorno (opcional)</label>
                {nextContact && (
                  <button
                    type="button"
                    onClick={() => setNextContact('')}
                    className="text-[11px] text-ink-3 hover:text-ink"
                  >
                    Limpar
                  </button>
                )}
              </div>
              <input
                type="datetime-local"
                aria-label="Próximo retorno"
                value={nextContact}
                onChange={(e) => setNextContact(e.target.value)}
                className="h-10 w-full rounded-lg border border-line-strong bg-surface-2 px-3 text-sm text-ink transition-colors hover:border-ink-3/50 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/25"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-medium text-ink-2">
                Em que pé está a prospecção?
              </label>
              <div className="flex flex-wrap gap-1">
                {MANUAL_ACTIVITY_TYPES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActivityType(t.id)}
                    className={clsx(
                      'rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors',
                      activityType === t.id
                        ? 'border-brand/40 bg-brand-soft text-brand-strong'
                        : 'border-line bg-surface-2 text-ink-3 hover:border-line-strong hover:text-ink-2',
                    )}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              rows={compact ? 3 : 4}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ex.: Mandei a prévia no WhatsApp, a recepcionista passou para o dono avaliar. Retornar quinta às 14h."
              className="w-full rounded-xl border border-line-strong bg-surface-2 p-3 text-sm text-ink placeholder:text-ink-3 transition-colors hover:border-ink-3/50 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/25"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-ink-3">
              Salva a etapa e adiciona sua descrição ao histórico da empresa.
            </p>
            <Button
              type="submit"
              size="md"
              loading={update.isPending}
              disabled={!hasChanges}
              icon={<Check className="size-4" />}
            >
              Salvar andamento
            </Button>
          </div>
        </form>
      )}

      <div className="space-y-2.5 border-t border-line pt-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-medium uppercase tracking-wider text-ink-3">
            Histórico da prospecção
          </h3>
          {currentNextContact && (
            <span className="inline-flex items-center gap-1 text-xs text-warning">
              <CalendarClock className="size-3.5" />
              Retorno: {fmtDt(currentNextContact)}
            </span>
          )}
        </div>

        {history.isLoading ? (
          <div className="flex justify-center py-6">
            <Spinner />
          </div>
        ) : history.error ? (
          <Alert>{toUserMessage(history.error)}</Alert>
        ) : activities.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line px-4 py-5 text-center text-xs text-ink-3">
            Nenhuma atualização registrada ainda. Descreva acima em que pé está o contato com esta empresa.
          </p>
        ) : (
          <ul className={clsx('space-y-2.5', compact && 'max-h-60 overflow-y-auto pr-1')}>
            {activities.map((item) => (
              <ActivityRow key={item.id} item={item} />
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

function ActivityRow({ item }: { item: LeadActivityItem }) {
  const stageText = item.type === 'stage_change' ? formatStageTransition(item.metadata) : null
  const text = item.body?.trim() || stageText
  if (!text) return null

  return (
    <li className="rounded-xl border border-line/80 bg-surface-2/60 px-3.5 py-2.5 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 font-medium text-ink">
          {activityIcon(item.type)}
          {ACTIVITY_TYPE_LABELS[item.type] ?? item.type}
          {item.author_name && <span className="font-normal text-ink-3">· {item.author_name}</span>}
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] text-ink-3">
          <Clock className="size-3" />
          {fmtDt(item.created_at)}
        </span>
      </div>
      <p className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed text-ink-2">{text}</p>
    </li>
  )
}

/* ------------------------------------------------------------------ Card na página da empresa */
export function ProspectingCard({
  companyId,
  stage,
  nextContactAt,
}: {
  companyId: string
  stage: LeadStage
  nextContactAt?: string | null
}) {
  const meta = LEAD_STAGES[stage]
  return (
    <Card>
      <CardHeader
        title={
          <span className="inline-flex flex-wrap items-center gap-2">
            <span>Andamento da prospecção</span>
            <Badge tone={meta.tone}>{meta.label}</Badge>
          </span>
        }
        description="Registre em que etapa está o contato, anotações das conversas e a data do próximo retorno."
      />
      <div className="p-5">
        <ProspectingEditor
          companyId={companyId}
          initialStage={stage}
          initialNextContactAt={nextContactAt}
        />
      </div>
    </Card>
  )
}

/* ------------------------------------------------------------------ Modal rápido na lista de empresas */
export interface ProspectingModalTarget {
  companyId: string
  companyName: string
  stage: LeadStage
  nextContactAt?: string | null
}

export function ProspectingModal({
  target,
  onClose,
}: {
  target: ProspectingModalTarget
  onClose: () => void
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="prospecting-modal-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-line-strong bg-surface shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-brand-strong">
              Andamento da prospecção
            </p>
            <h2 id="prospecting-modal-title" className="mt-0.5 truncate font-display text-lg font-semibold text-ink">
              {target.companyName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="rounded-lg p-1.5 text-ink-3 hover:bg-surface-2 hover:text-ink"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-5">
          <ProspectingEditor
            companyId={target.companyId}
            initialStage={target.stage}
            initialNextContactAt={target.nextContactAt}
            compact
            onSaved={onClose}
          />
        </div>
      </div>
    </div>
  )
}
