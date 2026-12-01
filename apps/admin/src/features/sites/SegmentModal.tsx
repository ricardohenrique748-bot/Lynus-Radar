import { PRESETS } from '@lynus/site-kit'
import { clsx } from 'clsx'
import { PenLine, Sparkles, X } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Button, Input, Spinner } from '@/components/ui'
import type { SegmentChoice } from './api'

const AUTO = '__auto'
const CUSTOM = '__custom'
const MAX_SEGMENT = 60

interface SegmentModalProps {
  title: string
  /** Texto de apoio sob o título (ex.: nome da empresa ou "3 empresas"). */
  subtitle?: string
  /** Modelo detectado para a empresa; vem pré-selecionado e marcado como sugestão. */
  suggested?: string | null
  suggestedLoading?: boolean
  /** Oferece "detectar por empresa" (geração em lote). */
  allowAuto?: boolean
  /** Escolha atual (editor). */
  initial?: SegmentChoice
  confirmLabel: string
  loading?: boolean
  onConfirm: (choice: SegmentChoice) => void
  onClose: () => void
}

function initialKey(initial: SegmentChoice | undefined, allowAuto: boolean): string {
  if (initial && 'custom' in initial) return CUSTOM
  if (initial) return initial.preset
  return allowAuto ? AUTO : ''
}

/** Escolha do segmento antes de gerar o site: modelo pronto ou segmento escrito à mão. */
export function SegmentModal({
  title,
  subtitle,
  suggested,
  suggestedLoading,
  allowAuto = false,
  initial,
  confirmLabel,
  loading,
  onConfirm,
  onClose,
}: SegmentModalProps) {
  const [key, setKey] = useState(() => initialKey(initial, allowAuto))
  const [custom, setCustom] = useState(initial && 'custom' in initial ? initial.custom : '')
  const [touched, setTouched] = useState(false)

  // a sugestão chega depois (consulta): pré-seleciona se nada foi escolhido ainda
  useEffect(() => {
    if (!key && suggested) setKey(suggested)
  }, [key, suggested])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !loading && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [loading, onClose])

  const customTrim = custom.trim()
  const customError = key === CUSTOM && touched && !customTrim ? 'Escreva o segmento da empresa.' : undefined
  const canConfirm = key === AUTO || (key === CUSTOM ? customTrim.length > 0 : Boolean(key))

  function confirm() {
    setTouched(true)
    if (!canConfirm || loading) return
    if (key === AUTO) onConfirm(null)
    else if (key === CUSTOM) onConfirm({ custom: customTrim.slice(0, MAX_SEGMENT) })
    else onConfirm({ preset: key })
  }

  const option = (k: string, label: string, extra?: ReactNode) => (
    <label
      key={k}
      className={clsx(
        'flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2.5 text-sm transition-colors',
        key === k ? 'border-brand bg-brand-soft text-ink' : 'border-line-strong text-ink-2 hover:border-ink-3/50 hover:text-ink',
      )}
    >
      <input type="radio" name="segment" value={k} checked={key === k} onChange={() => setKey(k)} className="size-4 accent-brand" />
      <span className="flex-1">{label}</span>
      {extra}
    </label>
  )

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="segment-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onClose()
      }}
    >
      <form
        className="max-h-[90dvh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl border border-line bg-surface p-5 shadow-2xl"
        onSubmit={(e) => {
          e.preventDefault()
          confirm()
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="segment-modal-title" className="font-display text-lg font-semibold text-ink">{title}</h2>
            <p className="mt-0.5 text-xs text-ink-3">
              {subtitle ? `${subtitle} · ` : ''}O segmento define os textos, serviços, ícones e fotos do site.
            </p>
          </div>
          <button type="button" onClick={onClose} disabled={loading} aria-label="Fechar" className="rounded-md p-1 text-ink-3 hover:bg-surface-2 hover:text-ink">
            <X className="size-4" />
          </button>
        </div>

        <fieldset className="space-y-2">
          <legend className="sr-only">Segmento</legend>
          {allowAuto && option(AUTO, 'Detectar automaticamente para cada empresa')}
          <div className="grid gap-2 sm:grid-cols-2">
            {PRESETS.map((p) =>
              option(
                p.slug,
                p.slug === 'generico' ? 'Negócio local (genérico)' : p.label,
                suggested === p.slug && !allowAuto ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-surface-3 px-2 py-0.5 text-[10px] font-medium text-brand-strong">
                    <Sparkles className="size-3" /> sugerido
                  </span>
                ) : null,
              ),
            )}
          </div>
          {option(CUSTOM, 'Outro segmento — escrever', <PenLine className="size-4 text-ink-3" />)}
          {key === CUSTOM && (
            <div className="space-y-1.5 pl-1">
              <Input
                autoFocus
                value={custom}
                maxLength={MAX_SEGMENT}
                placeholder="Ex.: Pet shop, Escola de idiomas, Contabilidade"
                aria-label="Segmento da empresa"
                aria-invalid={Boolean(customError)}
                onChange={(e) => setCustom(e.target.value)}
                onBlur={() => setTouched(true)}
              />
              <p className={clsx('text-xs', customError ? 'text-danger' : 'text-ink-3')}>
                {customError ?? 'Sem modelo pronto: o site usa textos neutros citando o segmento. Revise os serviços no editor.'}
              </p>
            </div>
          )}
          {suggestedLoading && !allowAuto && (
            <p className="flex items-center gap-2 text-xs text-ink-3"><Spinner className="size-3" /> Detectando o segmento da empresa…</p>
          )}
        </fieldset>

        <div className="flex justify-end gap-2 border-t border-line pt-4">
          <Button type="button" variant="ghost" onClick={onClose} disabled={loading}>Cancelar</Button>
          <Button type="submit" loading={loading} disabled={!canConfirm}>{confirmLabel}</Button>
        </div>
      </form>
    </div>
  )
}
