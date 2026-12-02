import { renderSite, validateDoc } from '@lynus/site-kit'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useMemo } from 'react'
import { useParams } from 'react-router'
import { Spinner } from '@/components/ui'
import { getSupabase } from '@/lib/supabase'

/**
 * Página pública de prévia (/p/:slug): abre sem login no celular e no computador,
 * consumindo apenas a RPC `get_public_site_preview` (somente leitura, sem dados privados).
 */
export function PublicPreviewPage() {
  const { slug = '' } = useParams()

  const { data, isLoading, error } = useQuery({
    queryKey: ['public-preview', slug],
    enabled: Boolean(slug.trim()),
    retry: 1,
    staleTime: 60_000,
    queryFn: async () => {
      const { data: rows, error: rpcErr } = await getSupabase().rpc('get_public_site_preview', {
        p_slug: slug,
      })
      if (rpcErr) throw rpcErr
      const row = rows?.[0]
      if (!row || !validateDoc(row.snapshot)) return null
      return { name: row.name, slug: row.slug, status: row.status, doc: row.snapshot }
    },
  })

  const html = useMemo(() => (data?.doc ? renderSite(data.doc) : ''), [data?.doc])

  useEffect(() => {
    if (data?.doc?.seo?.title) {
      document.title = data.doc.seo.title
    }
  }, [data?.doc?.seo?.title])

  if (isLoading) {
    return (
      <div className="grid min-h-dvh place-items-center bg-canvas text-ink-3">
        <div className="flex flex-col items-center gap-3 text-xs">
          <Spinner className="size-6" />
          <span>Carregando prévia...</span>
        </div>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="grid min-h-dvh place-items-center bg-canvas px-6 text-center text-ink">
        <div className="max-w-sm space-y-2 rounded-2xl border border-line bg-surface p-6">
          <p className="font-display text-lg font-semibold">Prévia indisponível</p>
          <p className="text-sm text-ink-3">
            Este link de demonstração não foi encontrado ou não está mais ativo. Peça um novo link para quem te enviou.
          </p>
        </div>
      </div>
    )
  }

  const isAiHtml = Boolean(data.doc.theme.html?.trim())

  return (
    <iframe
      title={data.name}
      srcDoc={html}
      sandbox={
        isAiHtml
          ? 'allow-popups allow-popups-to-escape-sandbox'
          : 'allow-scripts allow-popups allow-popups-to-escape-sandbox'
      }
      className="fixed inset-0 h-dvh w-screen border-0 bg-white"
    />
  )
}
