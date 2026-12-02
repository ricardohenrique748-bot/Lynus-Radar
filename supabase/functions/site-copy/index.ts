// Edge Function "site-copy": escreve os textos do site de UMA empresa com o Gemini.
//
// POST JSON: { organization_id, company_id, segment?: string }
// Resposta:  { copy: {...} }  (o painel valida com normalizeCopy do site-kit)
//
// Segredo necessário: GEMINI_API_KEY (npx supabase secrets set GEMINI_API_KEY=...)
// A empresa é lida com o token do usuário: o RLS garante que ele só acessa a própria organização.

import { createClient } from 'npm:@supabase/supabase-js@2'

// Tenta o modelo principal e, se estiver sobrecarregado (comum no nível gratuito), cai no seguinte.
const GEMINI_MODELS = (Deno.env.get('GEMINI_MODELS') ?? 'gemini-flash-latest,gemini-flash-lite-latest,gemini-3.5-flash-lite').split(',').map((m) => m.trim()).filter(Boolean)
const DB_SCHEMA = Deno.env.get('LYNUS_DB_SCHEMA') ?? Deno.env.get('SUPABASE_DB_SCHEMA') ?? 'public'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } })
const fail = (status: number, code: string, message: string) => json({ error: code, message }, status)

const ITEM = {
  type: 'OBJECT',
  properties: { title: { type: 'STRING' }, text: { type: 'STRING' } },
  required: ['title', 'text'],
}
const SCHEMA = {
  type: 'OBJECT',
  properties: {
    eyebrow: { type: 'STRING' },
    headline: { type: 'STRING' },
    subheadline: { type: 'STRING' },
    about: { type: 'STRING' },
    servicesTitle: { type: 'STRING' },
    servicesIntro: { type: 'STRING' },
    services: { type: 'ARRAY', items: ITEM },
    differentials: { type: 'ARRAY', items: ITEM },
    ctaLabel: { type: 'STRING' },
    contactText: { type: 'STRING' },
    seoDescription: { type: 'STRING' },
  },
  required: ['eyebrow', 'headline', 'subheadline', 'about', 'servicesTitle', 'servicesIntro', 'services', 'differentials', 'ctaLabel', 'contactText', 'seoDescription'],
}

const SYSTEM = `Você é redator de sites para pequenos negócios locais no Brasil. Escreve em português do Brasil, com tom humano, direto e específico do ramo — como um dono que conhece o próprio trabalho, não como uma agência.
Regras:
- NUNCA invente fatos: anos de mercado, prêmios, certificações, preços, marcas atendidas, número de clientes, garantias, horários. Use só o que foi informado; o resto fica genérico mas verdadeiro.
- Fale do serviço concreto do ramo (o que o cliente leva, como funciona), não de "soluções", "excelência", "compromisso com a qualidade", "transformar", "jornada", "elevar", "experiência única" — evite esses clichês.
- Cite o bairro/cidade com naturalidade no máximo duas vezes.
- Se houver nota do Google, pode citá-la uma vez no texto "sobre" (sem inventar números).
- headline: até 9 palavras, sem ponto final. eyebrow: até 6 palavras. subheadline: 1 frase. about: 2 a 3 frases.
- services: 4 itens (título de 2 a 4 palavras + 1 frase). differentials: 3 itens (título curto + 1 frase).
- ctaLabel: 2 ou 3 palavras de ação (ex.: "Pedir orçamento", "Agendar horário"). contactText: 1 frase convidando a chamar no WhatsApp.
- seoDescription: até 155 caracteres.`

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  if (req.method !== 'POST') return fail(405, 'method_not_allowed', 'Use POST.')

  const authHeader = req.headers.get('Authorization')
  const jwt = authHeader?.replace(/^Bearer\s+/i, '').trim()
  if (!authHeader || !jwt) return fail(401, 'unauthorized', 'Sessão ausente. Entre novamente.')

  const apiKey = Deno.env.get('GEMINI_API_KEY')
  if (!apiKey) return fail(503, 'ai_not_configured', 'IA de textos não configurada (GEMINI_API_KEY).')

  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
    db: { schema: DB_SCHEMA as 'public' },
    global: { headers: { Authorization: authHeader } },
    auth: { persistSession: false },
  })
  const { data: userData, error: userError } = await supabase.auth.getUser(jwt)
  if (userError || !userData.user) return fail(401, 'unauthorized', 'Sessão expirada. Entre novamente.')

  let body: { organization_id?: unknown; company_id?: unknown; segment?: unknown }
  try {
    body = await req.json()
  } catch {
    return fail(400, 'bad_request', 'JSON inválido.')
  }
  if (typeof body.organization_id !== 'string' || typeof body.company_id !== 'string') {
    return fail(400, 'bad_request', 'Informe organization_id e company_id.')
  }
  const segment = typeof body.segment === 'string' ? body.segment.trim().slice(0, 60) : ''

  const { data: c, error } = await supabase
    .from('companies')
    .select('name, neighborhood, city, state, google_rating, google_reviews_count, google_primary_type, niche:niches(name)')
    .eq('organization_id', body.organization_id)
    .eq('id', body.company_id)
    .maybeSingle()
  if (error) return fail(500, 'internal', error.message)
  if (!c) return fail(404, 'not_found', 'Empresa não encontrada.')

  const niche = (c.niche as { name?: string } | null)?.name
  const facts = [
    `Nome: ${c.name}`,
    `Ramo: ${segment || niche || c.google_primary_type || 'negócio local'}`,
    c.neighborhood ? `Bairro: ${c.neighborhood}` : null,
    c.city ? `Cidade: ${c.city}${c.state ? ` - ${c.state}` : ''}` : null,
    c.google_rating !== null && (c.google_reviews_count ?? 0) > 0
      ? `Nota no Google: ${Number(c.google_rating).toFixed(1).replace('.', ',')} com ${c.google_reviews_count} avaliações`
      : null,
  ].filter(Boolean).join('\n')

  const payload = JSON.stringify({
    systemInstruction: { parts: [{ text: SYSTEM }] },
    contents: [{ role: 'user', parts: [{ text: `Escreva os textos do site desta empresa:
${facts}` }] }],
    generationConfig: { responseMimeType: 'application/json', responseSchema: SCHEMA, temperature: 0.9 },
  })
  let res: Response | null = null
  for (const model of GEMINI_MODELS) {
    try {
      res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: payload,
        signal: AbortSignal.timeout(20_000),
      })
    } catch (e) {
      console.error('gemini', model, e instanceof Error ? e.message : e)
      res = null
      continue
    }
    if (res.ok) break
    console.error('gemini', model, res.status, (await res.text()).slice(0, 300))
    if (![404, 429, 500, 503].includes(res.status)) break
  }
  if (!res?.ok) {
    const limited = res?.status === 429
    return fail(limited ? 429 : 502, limited ? 'ai_rate_limited' : 'ai_failed', 'A IA não respondeu agora. Tente de novo em instantes.')
  }
  const out = await res.json()
  const parts = (out?.candidates?.[0]?.content?.parts ?? []) as Array<{ text?: string; thought?: boolean }>
  const text = parts.filter((p) => !p.thought && typeof p.text === 'string').map((p) => p.text!).join('')
  try {
    return json({ copy: JSON.parse(text) })
  } catch {
    return fail(502, 'ai_failed', 'A IA devolveu um texto inválido. Tente de novo.')
  }
})
