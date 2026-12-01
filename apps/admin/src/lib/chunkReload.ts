const RELOAD_KEY = 'lynus.chunk_reload_at'
const RELOAD_COOLDOWN_MS = 15_000

/** Identifica falhas de import dinâmico que ocorrem quando há um novo deploy na Vercel com aba aberta. */
export function isChunkLoadError(error: unknown): boolean {
  const msg =
    typeof error === 'object' && error !== null && 'message' in error
      ? String((error as { message: unknown }).message)
      : String(error ?? '')
  return /failed to fetch dynamically imported module|importing a module script failed|error loading dynamically imported module|unable to preload css|chunkloaderror/i.test(
    msg,
  )
}

/**
 * Recarrega a página uma única vez (com cooldown de 15s para evitar loop infinito)
 * quando um chunk antigo deixa de existir após um novo deploy.
 */
export function reloadOnceForChunkError(): boolean {
  if (typeof window === 'undefined') return false
  try {
    const last = Number(window.sessionStorage.getItem(RELOAD_KEY) ?? 0)
    const now = Date.now()
    if (last && now - last < RELOAD_COOLDOWN_MS) return false
    window.sessionStorage.setItem(RELOAD_KEY, String(now))
  } catch {
    // sessionStorage indisponível — segue com reload simples
  }
  window.location.reload()
  return true
}

/** Envolve `lazy` do React Router para recarregar automaticamente caso o chunk tenha sido substituído num deploy. */
export function lazyRoute<T>(loader: () => Promise<T>): () => Promise<T> {
  return () =>
    loader().catch((err) => {
      if (isChunkLoadError(err) && reloadOnceForChunkError()) {
        // Mantém pendente enquanto o navegador conclui o reload
        return new Promise<T>(() => {})
      }
      throw err
    })
}
