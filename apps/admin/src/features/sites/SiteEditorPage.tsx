import { copyOfDoc, type SiteDoc, dnaLabel, isDna, normalizeLayoutId, pickDna, renderSite, styleById, templateLabel } from '@lynus/site-kit'
import { clsx } from 'clsx'
import { ArrowLeft, Check, Download, ExternalLink, LayoutGrid, Link2, MessageCircle, Monitor, PenLine, Shuffle, Smartphone, Sparkles, Tag, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Alert, Badge, Button, EmptyState, Spinner } from '@/components/ui'
import { WhatsappModal } from '@/features/outreach/WhatsappModal'
import { publicPreviewUrl } from '@/lib/env'
import { toUserMessage } from '@/lib/errors'
import { useCurrentOrg, useOrg } from '@/providers/OrgProvider'
import {
  buildDoc,
  fetchAiCopy,
  orgDnas,
  segmentLabel,
  segmentOfDoc,
  templateDoc,
  SITE_STATUS,
  useDeleteSite,
  useOrgDnas,
  useSaveVersion,
  useSite,
  useSiteStatus,
  type SegmentChoice,
} from './api'
import { AiSiteChat } from './AiSiteChat'
import { SegmentModal } from './SegmentModal'
import { TemplateGallery, type TemplatePick } from './TemplateGallery'

/** Página do site: prévia em tela cheia + ações e escolha de layout. */
export function SiteEditorPage() {
  const { id = '' } = useParams()
  const { organization } = useCurrentOrg()
  const { can } = useOrg()
  const navigate = useNavigate()
  const { data, isLoading, error } = useSite(organization.id, id)
  const save = useSaveVersion(organization.id, id)
  const usedDnas = useOrgDnas(organization.id)
  const status = useSiteStatus(organization.id, id)
  const del = useDeleteSite(organization.id)
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [whatsappOpen, setWhatsappOpen] = useState(false)
  const [segmentOpen, setSegmentOpen] = useState(false)
  const [galleryOpen, setGalleryOpen] = useState(false)
  const [rewriting, setRewriting] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const [applying, setApplying] = useState<string | null>(null)
  const [copiedLink, setCopiedLink] = useState(false)
  const [msg, setMsg] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null)
  const html = useMemo(() => (data?.doc ? renderSite(data.doc) : ''), [data?.doc])

  if (isLoading) return <div className="grid place-items-center py-24"><Spinner className="size-6" /></div>
  if (error) return <div className="p-6"><Alert>{toUserMessage(error)}</Alert></div>
  if (!data) {
    return (
      <EmptyState title="Site não encontrado">
        <Link to="/sites" className="text-brand-strong hover:underline">Voltar para Sites</Link>
      </EmptyState>
    )
  }
  if (!data.doc) return <div className="p-6"><Alert>Este site não tem uma versão válida para exibir.</Alert></div>

  const { site, company } = data
  const st = SITE_STATUS[site.status]
  const editable = can('write') && site.status !== 'archived'
  const currentLayoutId = normalizeLayoutId(data.doc.theme.layout)
  const currentStyle = styleById(data.doc.theme.style)?.id ?? null
  const currentDna = isDna(data.doc.theme.dna) ? data.doc.theme.dna : null
  const currentCopy = copyOfDoc(data.doc)
  const currentTemplate = templateLabel(currentLayoutId, currentStyle, currentDna, data.doc.theme.html)
  const previewLink = publicPreviewUrl(site.slug)
  const segment = segmentOfDoc(data.doc)
  const currentSegmentLabel = segmentLabel(segment, data.doc.theme.preset)

  async function copyPreviewLink() {
    try {
      await navigator.clipboard.writeText(previewLink)
      setCopiedLink(true)
      setTimeout(() => setCopiedLink(false), 1800)
    } catch {
      setMsg({ tone: 'danger', text: 'Não foi possível copiar o link automaticamente.' })
    }
  }

  async function applyTemplate(t: TemplatePick) {
    if (!company) return
    setMsg(null)
    setApplying(t.dna ? `dna:${dnaLabel(t.dna)}` : `${t.layout}:${t.style ?? ''}`)
    const label = `${templateLabel(t.layout, t.style, t.dna)} (${segmentLabel(t.segment)})`
    try {
      await save.mutateAsync({
        // mesma semente da miniatura: o site aplicado é igual ao que foi visto na galeria
        doc: await (async () => {
          // outro segmento: a IA escreve textos novos para ele (sem IA, ficam os textos padrão do segmento)
          const copy = t.copy !== undefined ? t.copy : await fetchAiCopy(organization.id, company.id, segmentLabel(t.segment))
          return t.style || t.dna
            ? templateDoc(company, { ...t, copy })
            : buildDoc(company, { seed: String(Date.now()), layout: t.layout, segment: t.segment, copy })
        })(),
        note: `Modelo aplicado: ${label}`,
      })
      setGalleryOpen(false)
      setMsg({ tone: 'success', text: `Modelo aplicado: ${label}.` })
    } catch (e) {
      setGalleryOpen(false)
      setMsg({ tone: 'danger', text: toUserMessage(e) })
    } finally {
      setApplying(null)
    }
  }

  async function newVariation() {
    if (!company) return
    setMsg(null)
    try {
      const presetSlug = segment && 'preset' in segment ? segment.preset : data!.doc!.theme.preset
      // site único novo: o mais diferente possível deste e de todos os outros sites da organização
      const used = await orgDnas(organization.id)
      const dna = pickDna(Math.random, currentDna ? [...used, currentDna] : used, presetSlug)
      const label = dnaLabel(dna)
      await save.mutateAsync({
        doc: await buildDoc(company, { seed: String(Date.now()), dna, segment, copy: currentCopy }),
        note: `Nova variação: ${label}`,
      })
      setMsg({ tone: 'success', text: `Novo site único aplicado: ${label}.` })
    } catch (e) {
      setMsg({ tone: 'danger', text: toUserMessage(e) })
    }
  }

  async function applySegment(next: SegmentChoice) {
    if (!company) return
    setMsg(null)
    try {
      const label = segmentLabel(next)
      await save.mutateAsync({
        doc: await buildDoc(company, {
          seed: String(Date.now()), layout: currentLayoutId, style: currentStyle, dna: currentDna, segment: next,
          copy: await fetchAiCopy(organization.id, company.id, segmentLabel(next)),
        }),
        note: `Segmento alterado para ${label}`,
      })
      setSegmentOpen(false)
      setMsg({ tone: 'success', text: `Segmento aplicado: ${label}. Textos, serviços, ícones e fotos foram refeitos.` })
    } catch (e) {
      setSegmentOpen(false)
      setMsg({ tone: 'danger', text: toUserMessage(e) })
    }
  }

  async function acceptAiHtml(html: string) {
    setMsg(null)
    try {
      const doc = data!.doc as SiteDoc
      await save.mutateAsync({ doc: { ...doc, theme: { ...doc.theme, html } }, note: 'Site ajustado no chat da IA' })
      setChatOpen(false)
      setMsg({ tone: 'success', text: 'Site da IA aplicado. A versão anterior ficou no histórico.' })
    } catch (e) {
      setMsg({ tone: 'danger', text: toUserMessage(e) })
    }
  }

  async function rewriteCopy() {
    if (!company) return
    setMsg(null)
    setRewriting(true)
    try {
      const copy = await fetchAiCopy(organization.id, company.id, currentSegmentLabel)
      if (!copy) {
        setMsg({ tone: 'danger', text: 'A IA não respondeu agora (pode estar sobrecarregada). Tente de novo em instantes.' })
        return
      }
      await save.mutateAsync({
        doc: await buildDoc(company, { seed: String(Date.now()), layout: currentLayoutId, style: currentStyle, dna: currentDna, segment, copy }),
        note: 'Textos reescritos pela IA',
      })
      setMsg({ tone: 'success', text: 'Textos reescritos pela IA. A versão anterior ficou no histórico.' })
    } catch (e) {
      setMsg({ tone: 'danger', text: toUserMessage(e) })
    } finally {
      setRewriting(false)
    }
  }

  function download() {
    const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `${site.slug}.html`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="animate-fade-up flex min-h-[calc(100dvh-3.5rem)] flex-col lg:min-h-dvh">
      <div className="flex flex-wrap items-center gap-3 border-b border-line bg-surface px-4 py-3 sm:px-6">
        <Link to="/sites" className="text-ink-3 hover:text-ink" aria-label="Voltar para Sites"><ArrowLeft className="size-4" /></Link>
        <div className="min-w-0">
          <p className="truncate font-display font-semibold text-ink">{site.name}</p>
          <p className="text-[11px] text-ink-3">{site.slug} · versão {site.current?.version_number} · {currentTemplate} · {currentSegmentLabel}</p>
        </div>
        <Badge tone={st.tone}>{st.label}</Badge>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border border-line-strong p-0.5">
            {(['desktop', 'mobile'] as const).map((d) => (
              <button key={d} onClick={() => setDevice(d)} aria-label={d === 'desktop' ? 'Computador' : 'Celular'} aria-pressed={device === d}
                className={clsx('rounded-md px-2.5 py-1.5', device === d ? 'bg-surface-3 text-ink' : 'text-ink-3 hover:text-ink-2')}>
                {d === 'desktop' ? <Monitor className="size-4" /> : <Smartphone className="size-4" />}
              </button>
            ))}
          </div>
          {editable && company && (
            <Button size="sm" variant="secondary" icon={<LayoutGrid className="size-4 text-brand-strong" />} disabled={save.isPending}
              onClick={() => setGalleryOpen(true)} title="Escolher um modelo: sites únicos ou layouts animados">
              Modelos
            </Button>
          )}
          {editable && company && (
            <Button size="sm" variant="secondary" icon={<Sparkles className="size-4 text-brand-strong" />} disabled={save.isPending}
              onClick={() => setChatOpen(true)} title="Conversar com a IA para criar ou ajustar este site">
              {data.doc.theme.html ? 'Ajustar com IA' : 'Refazer com IA'}
            </Button>
          )}
          {editable && company && !data.doc.theme.html && (
            <Button size="sm" variant="ghost" icon={<PenLine className="size-4" />} loading={rewriting} disabled={save.isPending}
              onClick={() => void rewriteCopy()} title="A IA escreve títulos, serviços e textos próprios desta empresa">
              Reescrever textos (IA)
            </Button>
          )}
          {editable && company && (
            <Button size="sm" variant="ghost" icon={<Tag className="size-4" />} disabled={save.isPending} onClick={() => setSegmentOpen(true)}
              title="Trocar o segmento: refaz textos, serviços, ícones e fotos">
              Segmento
            </Button>
          )}
          {company && (
            <Button size="sm" variant="secondary" icon={<MessageCircle className="size-4 text-brand-strong" />} onClick={() => setWhatsappOpen(true)}>
              WhatsApp
            </Button>
          )}
          <Button size="sm" variant="ghost" icon={copiedLink ? <Check className="size-4 text-brand-strong" /> : <Link2 className="size-4" />} onClick={() => void copyPreviewLink()} title={previewLink}>
            {copiedLink ? 'Link copiado' : 'Copiar link'}
          </Button>
          <a
            href={`/p/${encodeURIComponent(site.slug)}`}
            target="_blank"
            rel="noopener noreferrer"
            title="Abrir link público da prévia em nova aba"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-ink-2 hover:bg-surface-2 hover:text-ink"
          >
            <ExternalLink className="size-3.5" /> Prévia
          </a>
          <Button size="sm" variant="ghost" icon={<Download className="size-4" />} onClick={download}>Baixar HTML</Button>
          {editable && (
            <Button size="sm" variant="ghost" icon={<Shuffle className="size-4" />} loading={save.isPending} disabled={!company}
              onClick={() => void newVariation()} title="Gera um site único novo, diferente de todos os seus outros sites">
              Outra variação
            </Button>
          )}
          {editable && site.status === 'review' && (
            <Button size="sm" icon={<Check className="size-4" />} loading={status.isPending} onClick={() => status.mutate('approve')}>
              Aprovar
            </Button>
          )}
          {can('manage_org') && site.status !== 'published' && (
            <Button size="sm" variant="danger" icon={<Trash2 className="size-4" />} onClick={() => setConfirmDelete(true)}>
              Excluir
            </Button>
          )}
        </div>
        {confirmDelete && (
          <div className="flex w-full flex-wrap items-center gap-2 rounded-lg border border-danger/25 bg-danger-soft px-3 py-2 text-xs text-ink-2">
            <span className="flex-1">Excluir este site e todas as versões? Não pode ser desfeito.</span>
            <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(false)}>Cancelar</Button>
            <Button size="sm" variant="danger" loading={del.isPending}
              onClick={() => del.mutate(site.id, { onSuccess: () => navigate('/sites'), onError: () => setConfirmDelete(false) })}>
              Excluir
            </Button>
          </div>
        )}
        {(msg || status.error || del.error) && (
          <div className="w-full">
            <Alert tone={msg?.tone ?? 'danger'}>{msg?.text ?? toUserMessage(status.error ?? del.error)}</Alert>
          </div>
        )}
      </div>

      <div className="flex flex-1 justify-center bg-canvas p-4 lg:p-6">
        <div className={clsx('overflow-hidden rounded-xl border border-line-strong bg-white shadow-2xl transition-all', device === 'mobile' ? 'w-[390px]' : 'w-full')}>
          {/* scripts só para o mapa do Google e revelação suave; sem allow-same-origin a prévia fica isolada do painel */}
          <iframe
            key={`${site.current?.version_number ?? 0}-${currentLayoutId}-${currentStyle ?? ""}-${data.doc.theme.html ? 'ai' : 'tpl'}`}
            title="Prévia do site"
            srcDoc={html}
            sandbox={
              data.doc.theme.html
                ? 'allow-popups allow-popups-to-escape-sandbox'
                : 'allow-scripts allow-popups allow-popups-to-escape-sandbox'
            }
            className="h-[calc(100dvh-120px)] min-h-[560px] w-full border-0"
          />
        </div>
      </div>

      {chatOpen && company && (
        <AiSiteChat
          companyId={company.id}
          companyName={company.name}
          initialHtml={data.doc.theme.html}
          acceptLabel="Aplicar no site"
          accepting={save.isPending}
          onAccept={(html) => void acceptAiHtml(html)}
          onClose={() => setChatOpen(false)}
        />
      )}
      {galleryOpen && company && (
        <TemplateGallery
          company={company}
          siteSegment={segment ?? { preset: data.doc.theme.preset }}
          siteCopy={currentCopy}
          usedDnas={usedDnas.data ?? []}
          currentDna={currentDna}
          currentLayout={currentLayoutId}
          currentStyle={currentStyle}
          applying={applying}
          onApply={(t) => void applyTemplate(t)}
          onClose={() => setGalleryOpen(false)}
        />
      )}
      {segmentOpen && company && (
        <SegmentModal
          title="Segmento do site"
          subtitle={`${site.name} · atual: ${currentSegmentLabel}`}
          initial={segment ?? { preset: data.doc.theme.preset }}
          confirmLabel="Aplicar segmento"
          loading={save.isPending}
          onConfirm={(next) => void applySegment(next)}
          onClose={() => setSegmentOpen(false)}
        />
      )}
      {whatsappOpen && company && (
        <WhatsappModal
          target={{
            companyId: company.id,
            companyName: company.name,
            city: company.city,
            neighborhood: company.neighborhood,
            phone: company.phone,
            whatsapp: company.whatsapp,
            googleRating: company.google_rating === null ? null : Number(company.google_rating),
            googleReviewsCount: company.google_reviews_count,
            siteSlug: site.slug,
          }}
          onDownloadHtml={download}
          onClose={() => setWhatsappOpen(false)}
        />
      )}
    </div>
  )
}
