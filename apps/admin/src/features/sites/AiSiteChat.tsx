import { renderSite, sanitizeSiteHtml } from '@lynus/site-kit'
import { clsx } from 'clsx'
import { Check, Monitor, Send, Smartphone, Sparkles, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Alert, Button, Spinner } from '@/components/ui'
import { useCurrentOrg } from '@/providers/OrgProvider'
import { aiSiteTurn, useAiSiteContext, type AiChatMessage } from './api'

const SUGGESTIONS = [
  'Quero um site no estilo deste exemplo: https://',
  'Visual escuro e moderno, com fotos grandes e botões arredondados',
  'Bem limpo e elegante, fundo claro, títulos grandes, poucas cores',
]

interface AiSiteChatProps {
  companyId: string
  companyName: string
  /** Site atual escrito pela IA (editor): a conversa continua ajustando ele. */
  initialHtml?: string | null
  acceptLabel: string
  accepting?: boolean
  onAccept: (html: string) => void
  onClose: () => void
}

/** Chat "Criar site com IA": descreva o site (ou cole um link de exemplo) e a IA escreve o site inteiro. */
export function AiSiteChat({ companyId, companyName, initialHtml, acceptLabel, accepting, onAccept, onClose }: AiSiteChatProps) {
  const { organization } = useCurrentOrg()
  const ctx = useAiSiteContext(organization.id, companyId)
  const [messages, setMessages] = useState<AiChatMessage[]>([])
  const [html, setHtml] = useState<string | null>(initialHtml ?? null)
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop')
  const endRef = useRef<HTMLDivElement>(null)

  // chaves: scrollIntoView devolve uma Promise no Chrome recente e o React a trataria como função de limpeza
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, busy])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !busy && !accepting && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [busy, accepting, onClose])

  const preview = useMemo(() => {
    if (html) return sanitizeSiteHtml(html)
    return ctx.data ? renderSite(ctx.data.base) : ''
  }, [html, ctx.data])

  async function send(e?: FormEvent) {
    e?.preventDefault()
    const text = input.trim()
    if (!text || busy || !ctx.data) return
    const next: AiChatMessage[] = [...messages, { role: 'user', text }]
    setMessages(next)
    setInput('')
    setError(null)
    setBusy(true)
    try {
      const r = await aiSiteTurn({
        orgId: organization.id,
        companyId,
        messages: next,
        currentHtml: html,
        photos: ctx.data.photos,
        segment: ctx.data.segment,
      })
      const note = /https?:\/\//.test(text) && !r.referenceUsed ? '\n\n(Não consegui abrir o link de exemplo; segui a sua descrição.)' : ''
      setMessages([...next, { role: 'model', text: (r.reply || (r.html ? 'Pronto, veja ao lado.' : 'Não consegui gerar o site desta vez.')) + note }])
      if (r.html) setHtml(r.html)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
      setMessages(messages)
      setInput(text)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-2 backdrop-blur-xs sm:p-4" role="dialog" aria-modal="true" aria-labelledby="ai-chat-title">
      <div className="flex h-[94dvh] w-full max-w-[1500px] flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <Sparkles className="size-4 shrink-0 text-brand-strong" />
            <h2 id="ai-chat-title" className="truncate font-display font-semibold text-ink">Criar site com IA · {companyName}</h2>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" icon={<Check className="size-4" />} disabled={!html || busy} loading={accepting} onClick={() => html && onAccept(html)}>
              {acceptLabel}
            </Button>
            <button onClick={onClose} disabled={busy || accepting} aria-label="Fechar" className="rounded-md p-1.5 text-ink-3 hover:bg-surface-2 hover:text-ink">
              <X className="size-4" />
            </button>
          </div>
        </div>

        <div className="grid min-h-0 flex-1 lg:grid-cols-[380px_1fr]">
          {/* conversa */}
          <div className="flex min-h-0 flex-col border-b border-line lg:border-b-0 lg:border-r">
            <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
              <div className="rounded-xl bg-surface-2 p-3 text-ink-2">
                Descreva como quer o site ou <strong className="text-ink">cole o link de um site de exemplo</strong> — a IA copia o estilo
                (cores, fontes, jeito das seções) e escreve tudo com os dados reais da empresa. Depois é só pedir ajustes.
              </div>
              {messages.length === 0 && (
                <div className="space-y-2">
                  {SUGGESTIONS.map((s) => (
                    <button key={s} onClick={() => setInput(s)} className="block w-full rounded-lg border border-line-strong px-3 py-2 text-left text-xs text-ink-2 hover:border-brand hover:text-ink">
                      {s}
                    </button>
                  ))}
                </div>
              )}
              {messages.map((m, i) => (
                <div key={i} className={clsx('max-w-[90%] whitespace-pre-wrap rounded-xl px-3 py-2', m.role === 'user' ? 'ml-auto bg-brand-soft text-ink' : 'bg-surface-2 text-ink-2')}>
                  {m.text}
                </div>
              ))}
              {busy && (
                <div className="flex items-center gap-2 text-xs text-ink-3">
                  <Spinner className="size-3.5" /> A IA está escrevendo o site… (leva de 10 a 60 segundos)
                </div>
              )}
              {error && <Alert>{error}</Alert>}
              <div ref={endRef} />
            </div>
            <form onSubmit={(e) => void send(e)} className="border-t border-line p-3">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    void send()
                  }
                }}
                rows={3}
                maxLength={4000}
                disabled={busy || !ctx.data}
                placeholder={html ? 'Peça um ajuste: "troca o verde por azul", "tira a seção de avaliações"…' : 'Ex.: quero no estilo de https://… com fundo escuro'}
                aria-label="Mensagem para a IA"
                className="w-full resize-none rounded-lg border border-line-strong bg-surface-2 px-3 py-2 text-sm text-ink placeholder:text-ink-3 focus:border-brand focus:outline-none"
              />
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="text-[11px] text-ink-3">Enter envia · Shift+Enter quebra linha</span>
                <Button type="submit" size="sm" icon={<Send className="size-4" />} loading={busy} disabled={!input.trim() || !ctx.data}>Enviar</Button>
              </div>
              {ctx.error && <p className="mt-2 text-xs text-danger">Não foi possível carregar a empresa.</p>}
            </form>
          </div>

          {/* prévia */}
          <div className="flex min-h-0 flex-col bg-canvas">
            <div className="flex items-center justify-between gap-2 px-4 py-2 text-xs text-ink-3">
              <span>{html ? 'Prévia do site criado pela IA' : 'Prévia atual (antes da IA)'}</span>
              <div className="flex rounded-lg border border-line-strong p-0.5">
                {(['desktop', 'mobile'] as const).map((d) => (
                  <button key={d} onClick={() => setDevice(d)} aria-label={d === 'desktop' ? 'Computador' : 'Celular'} aria-pressed={device === d}
                    className={clsx('rounded-md px-2 py-1', device === d ? 'bg-surface-3 text-ink' : 'text-ink-3 hover:text-ink-2')}>
                    {d === 'desktop' ? <Monitor className="size-3.5" /> : <Smartphone className="size-3.5" />}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex min-h-0 flex-1 justify-center px-4 pb-4">
              <div className={clsx('relative overflow-hidden rounded-xl border border-line-strong bg-white', device === 'mobile' ? 'w-[390px]' : 'w-full')}>
                {preview ? (
                  // sem allow-same-origin: o HTML da IA fica isolado do painel
                  <iframe title="Prévia do site" srcDoc={preview} sandbox="allow-popups allow-popups-to-escape-sandbox" className="h-full w-full border-0" />
                ) : (
                  <div className="grid h-full place-items-center"><Spinner /></div>
                )}
                {busy && <div className="absolute inset-0 grid place-items-center bg-white/60"><Spinner className="size-6" /></div>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
