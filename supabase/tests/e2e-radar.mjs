// Teste de ponta a ponta da Edge Function "radar" contra o Supabase LOCAL,
// usando um servidor falso do Google Places (nenhuma chamada paga).
//
// Uso:
//   1. node supabase/tests/mock-places.mjs                 (servidor falso na porta 55399)
//   2. npx supabase functions serve --env-file supabase/tests/radar-test.env
//   3. npm run test:e2e:radar
import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'node:fs'

const env = Object.fromEntries(
  readFileSync(new URL('../../apps/admin/.env', import.meta.url), 'utf8')
    .split(/\r?\n/).filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]),
)
const URL_ = env.VITE_SUPABASE_URL
const KEY = env.VITE_SUPABASE_ANON_KEY
if (!/127\.0\.0\.1|localhost/.test(URL_)) throw new Error('Este teste só roda contra o Supabase local')

let failures = 0
const ok = (cond, label, extra) => {
  console.log(`${cond ? '✓' : '✗'} ${label}${!cond && extra !== undefined ? ` → ${JSON.stringify(extra)}` : ''}`)
  if (!cond) failures++
}
const run = Date.now()

async function user(name) {
  const c = createClient(URL_, KEY, { auth: { persistSession: false } })
  const { data, error } = await c.auth.signUp({ email: `${name}.${run}@e2e.test`, password: 'Senha1234', options: { data: { full_name: name } } })
  if (error) throw error
  return { c, id: data.user.id }
}

async function invoke(c, body) {
  const { data, error } = await c.functions.invoke('radar', { body })
  if (error) {
    const payload = await error.context?.json?.().catch(() => null)
    return { error: payload ?? { message: error.message }, status: error.context?.status }
  }
  return { data }
}

const ana = await user('AnaRadar')
const { data: org } = await ana.c.rpc('create_organization', { p_name: 'Radar E2E', p_slug: `radar-${run}` })
const { data: niche } = await ana.c.from('niches').select('id').eq('slug', 'barbearias').single()

// validação
{
  const r = await invoke(ana.c, { action: 'search', organization_id: org.id, city: 'Goiânia' })
  ok(r.status === 400 && /nicho/i.test(r.error.message), 'exige nicho ou termo', r)
}

// busca com 2 páginas
const r = await invoke(ana.c, { action: 'search', organization_id: org.id, niche_id: niche.id, city: 'Goiânia', state: 'GO', max_pages: 2 })
ok(!r.error, 'busca concluída', r.error)
ok(r.data?.text_query === 'barbearia em Goiânia, GO', 'termo montado a partir do nicho', r.data?.text_query)
ok(r.data?.api_calls === 2, 'duas páginas = duas chamadas', r.data)
ok(r.data?.results_count === 7 && r.data?.new_companies === 6, 'duplicada (mesmo nome/cidade/telefone) não vira empresa nova', r.data)
ok(Math.abs(r.data?.estimated_cost_usd - 0.07) < 1e-9, 'custo estimado registrado', r.data?.estimated_cost_usd)

const { data: rows } = await ana.c.from('companies').select('name, website_status, opportunity_score, city, state, neighborhood, instagram_url, website_url').eq('organization_id', org.id)
const by = Object.fromEntries(rows.map((x) => [x.name, x]))
ok(by['Barbearia do Teste']?.website_status === 'no_site_found', 'sem link → sem site localizado')
ok(by['Barbearia do Teste']?.opportunity_score === 100, 'nota 100 para a melhor oportunidade', by['Barbearia do Teste'])
ok(by['Barbearia do Teste']?.city === 'Goiânia' && by['Barbearia do Teste']?.state === 'GO' && by['Barbearia do Teste']?.neighborhood === 'Setor Bueno', 'endereço separado em cidade/UF/bairro')
ok(by['Barbearia Insta']?.website_status === 'limited_presence' && by['Barbearia Insta']?.instagram_url?.includes('instagram.com') && !by['Barbearia Insta']?.website_url, 'Instagram no lugar do site → só redes sociais')
ok(by['Barbearia Com Site']?.website_status === 'has_site', 'site que responde → com site ativo', by['Barbearia Com Site'])
ok(by['Barbearia Site Morto']?.website_status === 'site_offline', 'domínio inexistente → site fora do ar', by['Barbearia Site Morto'])
ok(by['Barbearia Fechada']?.opportunity_score === 0, 'empresa fechada → nota 0')

const { count: srcCount } = await ana.c.from('business_sources').select('id', { count: 'exact', head: true }).eq('organization_id', org.id)
ok(srcCount >= 9, 'fontes registradas (Google + verificações de site)', srcCount)

const { data: usage } = await ana.c.rpc('radar_month_usage', { p_org: org.id })
ok(Math.abs(Number(usage.spent_usd) - 0.07) < 1e-9 && Number(usage.searches) === 1, 'gasto do mês atualizado', usage)

// repetir a busca não duplica
const r2 = await invoke(ana.c, { action: 'search', organization_id: org.id, niche_id: niche.id, city: 'Goiânia', state: 'GO', max_pages: 1 })
ok(r2.data?.new_companies === 0 && r2.data?.updated_companies === 5, 'repetir a busca só atualiza', r2.data)

// nova verificação de site
{
  const { data: c } = await ana.c.from('companies').select('id').eq('organization_id', org.id).eq('name', 'Barbearia Com Site').single()
  const rc = await invoke(ana.c, { action: 'recheck_website', organization_id: org.id, company_id: c.id })
  ok(rc.data?.website_status === 'has_site' && rc.data?.http_status === 200, 'verificar site novamente', rc)
}

// erro do Google vira mensagem clara e a busca fica como "falhou"
{
  const re = await invoke(ana.c, { action: 'search', organization_id: org.id, term: 'erro', city: 'Goiânia' })
  ok(re.status === 502 && /Places API/.test(re.error.message), 'erro do Google repassado', re)
  const { data: last } = await ana.c.from('radar_searches').select('status, error').eq('organization_id', org.id).order('created_at', { ascending: false }).limit(1).single()
  ok(last.status === 'failed' && !!last.error, 'busca com erro registrada como falhou', last)
}

// limite mensal
{
  await ana.c.from('organizations').update({ settings: { radar: { monthly_limit_usd: 0.1 } } }).eq('id', org.id)
  const rl = await invoke(ana.c, { action: 'search', organization_id: org.id, niche_id: niche.id, city: 'Goiânia', max_pages: 3 })
  ok(rl.status === 402 && /Limite mensal/.test(rl.error.message), 'bloqueia busca acima do limite mensal', rl)
}

// outra pessoa não usa o Radar da organização
{
  const bruno = await user('BrunoRadar')
  const rb = await invoke(bruno.c, { action: 'search', organization_id: org.id, niche_id: niche.id, city: 'Goiânia' })
  ok(rb.status === 403, 'não membro é bloqueado', rb)
  const { data: c } = await ana.c.from('companies').select('id').eq('organization_id', org.id).limit(1).single()
  const rr = await invoke(bruno.c, { action: 'recheck_website', organization_id: org.id, company_id: c.id })
  ok(rr.status === 404, 'não membro não verifica empresa de outra organização', rr)
}

// sem sessão
{
  const anon = createClient(URL_, KEY, { auth: { persistSession: false } })
  const ra = await invoke(anon, { action: 'search', organization_id: org.id, term: 'x', city: 'Goiânia' })
  ok(ra.status === 401, 'sem login → 401', ra)
}

await ana.c.from('organizations').delete().eq('id', org.id)
console.log(failures ? `\n${failures} falha(s)` : '\n==== RADAR E2E: TUDO OK ====')
process.exit(failures ? 1 : 0)
