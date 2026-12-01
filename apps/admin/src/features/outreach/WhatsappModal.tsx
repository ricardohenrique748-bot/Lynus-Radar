import { clsx } from 'clsx'
import { Check, Copy, Download, ExternalLink, History, MessageCircle, Send, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Alert, Badge, Button } from '@/components/ui'
import { isLocalPreviewUrl, publicPreviewUrl } from '@/lib/env'
import { toUserMessage } from '@/lib/errors'
import { useAuth } from '@/providers/AuthProvider'
import { useCurrentOrg, useOrg } from '@/providers/OrgProvider'
import {
  buildWaMeUrl,
  buildWhatsappMessage,
  formatBrPhone,
  parseWhatsappPhone,
  useCompanyWhatsappHistory,
  useRecordWhatsappSend,
  WHATSAPP_TEMPLATES,
  type WhatsappSender,
  type WhatsappTarget,
  type WhatsappTemplateId,
} from './whatsapp'

interface WhatsappModalProps {
  target: WhatsappTarget
  onClose: () => void
  onDownloadHtml?: () => void
}

export function WhatsappModal({ target, onClose, onDownloadHtml }: WhatsappModalProps) {
  const { user } = useAuth()
  const { organization, role } = useCurrentOrg()
  const { can } = useOrg()
  const canWrite = can('write')

  const sender = useMemo<WhatsappSender>(
    () => ({
      name: typeof user?.user_metadata?.full_name === 'string' ? user.user_metadata.full_name : null,
      companyName: organization.name,
      isOwner: role === 'owner',
    }),
    [user?.user_metadata?.full_name, organization.name, role],
  )

  const initialPhone = formatBrPhone(target.whatsapp || target.phone || '')
  const initialPreview = target.siteSlug ? publicPreviewUrl(target.siteSlug) : ''
  const [phoneInput, setPhoneInput] = useState(initialPhone)
  const [previewUrl, setPreviewUrl] = useState(initialPreview)
  const [template, setTemplate] = useState<WhatsappTemplateId>('preview')
  const [body, setBody] = useState(() => buildWhatsappMessage(target, 'preview', initialPreview, sender))
  const [dirtyBody, setDirtyBody] = useState(false)
  const [saveOnCompany, setSaveOnCompany] = useState(!target.whatsapp)
  const [copied, setCopied] = useState(false)
  const [sentUrl, setSentUrl] = useState<string | null>(null)
  const localUrlWarning = useMemo(() => (previewUrl.trim() ? isLocalPreviewUrl(previewUrl.trim()) : false), [previewUrl])

  const parsed = useMemo(() => parseWhatsappPhone(phoneInput), [phoneInput])
  const waUrl = useMemo(() => (parsed ? buildWaMeUrl(parsed.digits, body) : null), [parsed, body])

  const history = useCompanyWhatsappHistory(organization.id, target.companyId)
  const record = useRecordWhatsappSend(organization.id)

  // Fecha com Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  // Atualiza mensagem automaticamente quando o usuário muda o link de prévia e ainda não editou manualmente
  useEffect(() => {
    if (!dirtyBody) {
      setBody(buildWhatsappMessage(target, template, previewUrl, sender))
    }
  }, [previewUrl, template, target, sender, dirtyBody])

  function selectTemplate(id: WhatsappTemplateId) {
    setTemplate(id)
    setDirtyBody(false)
    setBody(buildWhatsappMessage(target, id, previewUrl, sender))
  }

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(body)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // fallback silencioso
    }
  }

  async function handleSendAndRecord() {
    if (!parsed || !body.trim()) return
    try {
      const res = await record.mutateAsync({
        companyId: target.companyId,
        phone: parsed,
        body,
        savePhoneOnCompany: saveOnCompany && canWrite,
      })
      setSentUrl(res.url)
      window.open(res.url, '_blank', 'noopener,noreferrer')
    } catch {
      // erro exibido pelo record.error
    }
  }

  const lastSent = history.data?.[0]

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wa-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="animate-fade-up flex max-h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-line-strong bg-surface shadow-2xl">
        {/* Cabeçalho */}
        <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand-strong">
              <MessageCircle className="size-4.5" />
            </span>
            <div className="min-w-0">
              <h2 id="wa-modal-title" className="truncate font-display text-base font-semibold text-ink">
                Enviar no WhatsApp
              </h2>
              <p className="truncate text-xs text-ink-3">{target.companyName}</p>
            </div>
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

        {/* Conteúdo */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {lastSent && (
            <div className="flex items-start gap-2.5 rounded-xl border border-warning/25 bg-warning-soft px-3.5 py-2.5 text-xs text-ink-2">
              <History className="mt-0.5 size-4 shrink-0 text-warning" />
              <div className="min-w-0">
                <p className="font-medium text-ink">
                  Já existe {history.data!.length === 1 ? '1 abordagem registrada' : `${history.data!.length} abordagens registradas`} para esta empresa.
                </p>
                <p className="mt-0.5 text-ink-3">
                  Último envio em {new Date(lastSent.sent_at ?? lastSent.created_at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })} para {lastSent.contact_value}.
                </p>
              </div>
            </div>
          )}

          {/* Número */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="wa-phone" className="text-xs font-medium text-ink-2">
                WhatsApp do cliente
              </label>
              {parsed ? (
                <Badge tone={parsed.kind === 'mobile' ? 'brand' : 'warning'}>
                  {parsed.kind === 'mobile'
                    ? 'Celular válido'
                    : parsed.kind === 'landline'
                      ? 'Fixo (WhatsApp Business)'
                      : 'Internacional'}
                </Badge>
              ) : (
                <span className="text-[11px] text-ink-3">Informe DDD + número</span>
              )}
            </div>
            <input
              id="wa-phone"
              type="tel"
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              placeholder="(17) 99999-9999"
              className="mt-1.5 h-10 w-full rounded-lg border border-line-strong bg-surface-2 px-3 text-sm text-ink placeholder:text-ink-3 focus:border-brand focus:outline-none"
            />
            {canWrite && (
              <label className="mt-2 inline-flex cursor-pointer items-center gap-2 text-xs text-ink-3">
                <input
                  type="checkbox"
                  checked={saveOnCompany}
                  onChange={(e) => setSaveOnCompany(e.target.checked)}
                  className="size-3.5 rounded border-line-strong accent-brand"
                />
                Salvar este número como WhatsApp oficial da empresa
              </label>
            )}
          </div>

          {/* Link da prévia */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="wa-preview-url" className="text-xs font-medium text-ink-2">
                Link público da prévia <span className="font-normal text-ink-3">(celular e computador)</span>
              </label>
              <div className="flex items-center gap-3">
                {previewUrl.trim() && (
                  <a
                    href={previewUrl.trim()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-ink-2 hover:text-ink"
                  >
                    Testar link <ExternalLink className="size-3" />
                  </a>
                )}
                {onDownloadHtml && (
                  <button
                    type="button"
                    onClick={onDownloadHtml}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-brand-strong hover:underline"
                  >
                    <Download className="size-3" /> Baixar HTML
                  </button>
                )}
              </div>
            </div>
            <input
              id="wa-preview-url"
              type="url"
              value={previewUrl}
              onChange={(e) => setPreviewUrl(e.target.value)}
              placeholder="https://seu-painel.vercel.app/p/empresa"
              className="mt-1.5 h-10 w-full rounded-lg border border-line-strong bg-surface-2 px-3 text-sm text-ink placeholder:text-ink-3 focus:border-brand focus:outline-none"
            />
            {localUrlWarning && (
              <p className="mt-1.5 text-[11px] leading-relaxed text-warning">
                Você está em <code className="rounded bg-surface-3 px-1 py-0.5">localhost</code> — este link só abre neste computador. Para o cliente abrir no celular, publique o painel (Vercel/Netlify/Cloudflare Pages) ou configure <code className="rounded bg-surface-3 px-1 py-0.5">VITE_PUBLIC_PREVIEW_URL</code>.
              </p>
            )}
          </div>

          {/* Modelos */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-ink-2">Mensagem</span>
              <div className="flex flex-wrap gap-1.5">
                {WHATSAPP_TEMPLATES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => selectTemplate(t.id)}
                    className={clsx(
                      'rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors',
                      template === t.id && !dirtyBody
                        ? 'border-brand/50 bg-brand-soft text-brand-strong'
                        : 'border-line-strong bg-surface-2 text-ink-2 hover:text-ink',
                    )}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
            <textarea
              rows={7}
              value={body}
              onChange={(e) => {
                setBody(e.target.value)
                setDirtyBody(true)
              }}
              className="mt-2 w-full resize-y rounded-lg border border-line-strong bg-surface-2 p-3 text-sm leading-relaxed text-ink placeholder:text-ink-3 focus:border-brand focus:outline-none"
            />
            <div className="mt-1.5 flex items-center justify-between text-[11px] text-ink-3">
              <span>Envio assistido: abre no seu WhatsApp pronto para confirmar o envio.</span>
              <span className="tabular-nums">{body.length} caracteres</span>
            </div>
          </div>

          {record.error && <Alert>{toUserMessage(record.error)}</Alert>}

          {sentUrl && (
            <Alert tone="success">
              Envio registrado no histórico e no painel.{' '}
              <a href={sentUrl} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
                Abrir conversa no WhatsApp novamente
              </a>
            </Alert>
          )}
        </div>

        {/* Rodapé de ações */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-surface-2/60 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Button size="sm" variant="ghost" icon={copied ? <Check className="size-4 text-brand-strong" /> : <Copy className="size-4" />} onClick={() => void copyMessage()}>
              {copied ? 'Copiado' : 'Copiar texto'}
            </Button>
            {waUrl && (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-ink-2 hover:bg-surface-3 hover:text-ink"
                title="Abre o WhatsApp sem registrar no histórico"
              >
                Só abrir <ExternalLink className="size-3.5" />
              </a>
            )}
          </div>
          {canWrite ? (
            <Button
              size="sm"
              icon={<Send className="size-4" />}
              loading={record.isPending}
              disabled={!parsed || !body.trim()}
              onClick={() => void handleSendAndRecord()}
            >
              Abrir WhatsApp e registrar
            </Button>
          ) : (
            waUrl && (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 items-center gap-2 rounded-lg bg-brand px-3.5 text-xs font-medium text-canvas hover:bg-brand-strong"
              >
                <Send className="size-3.5" /> Abrir no WhatsApp
              </a>
            )
          )}
        </div>
      </div>
    </div>
  )
}
