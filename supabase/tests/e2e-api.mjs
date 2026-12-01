// Teste de ponta a ponta contra o Supabase LOCAL (Auth + PostgREST + RLS reais),
// usando o mesmo cliente do painel. Uso: npm run test:e2e  (requer `npx supabase start`)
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
const ok = (cond, label) => {
  console.log(`${cond ? '✓' : '✗'} ${label}`)
  if (!cond) failures++
}
const client = () => createClient(URL_, KEY, { auth: { persistSession: false } })
const run = Date.now()

async function signUp(name) {
  const c = client()
  const email = `${name}.${run}@e2e.test`
  const { data, error } = await c.auth.signUp({ email, password: 'Senha1234', options: { data: { full_name: name } } })
  if (error) throw error
  return { c, email, id: data.user.id, hasSession: !!data.session }
}

// senha fraca rejeitada pela política do Auth
{
  const { error } = await client().auth.signUp({ email: `fraca.${run}@e2e.test`, password: 'abc' })
  ok(!!error, 'Auth rejeita senha fraca')
}

const ana = await signUp('Ana')
ok(ana.hasSession, 'cadastro cria sessão (confirmação de e-mail desligada no ambiente local)')

const { data: prof } = await ana.c.from('profiles').select('full_name').eq('id', ana.id).single()
ok(prof?.full_name === 'Ana', 'perfil criado com o nome informado')

const slug = `lynus-${run}`
const { data: org, error: orgErr } = await ana.c.rpc('create_organization', { p_name: 'Lynus Tech', p_slug: slug })
ok(!orgErr && org?.slug === slug, 'create_organization via API')

const { data: mems } = await ana.c.from('organization_members').select('role, organization:organizations(*)').eq('user_id', ana.id)
ok(mems?.length === 1 && mems[0].role === 'owner' && mems[0].organization?.id === org.id, 'consulta de membros com organização (usada pelo OrgProvider)')

const { data: m, error: mErr } = await ana.c.rpc('dashboard_metrics', { p_org: org.id, p_months: 12 })
ok(!mErr && m?.monthly?.length === 12 && Number(m.companies.total) === 0, 'dashboard_metrics responde com banco vazio (zeros reais)')

const { data: niches } = await ana.c.from('niches').select('slug')
ok(niches?.length === 12, 'nichos de referência visíveis para usuários autenticados')
const { data: plans } = await ana.c.from('plans').select('code, setup_price_cents, monthly_price_cents')
ok(plans?.[0]?.setup_price_cents === 69700 && plans?.[0]?.monthly_price_cents === 7900, 'plano Site Essencial R$ 697 + R$ 79')

const bruno = await signUp('Bruno')
const { error: invErr } = await ana.c.from('organization_invitations').insert({ organization_id: org.id, email: bruno.email, role: 'sales', invited_by: ana.id })
ok(!invErr, 'owner cria convite')
const { data: inv } = await ana.c.from('organization_invitations').select('token').eq('organization_id', org.id).single()

const { data: preview } = await client().rpc('get_invitation_preview', { p_token: inv.token })
ok(preview?.[0]?.organization_name === 'Lynus Tech', 'prévia pública do convite sem login')

const { data: brunoOrgsBefore } = await bruno.c.from('organizations').select('id')
ok(brunoOrgsBefore?.length === 0, 'antes do convite, Bruno não vê a organização')

const { data: acceptedOrg, error: accErr } = await bruno.c.rpc('accept_invitation', { p_token: inv.token })
ok(!accErr && acceptedOrg === org.id, 'Bruno aceita o convite')

const { data: profiles } = await bruno.c.from('profiles').select('full_name')
ok(profiles?.length === 2, 'Bruno vê os perfis dos colegas')

const { data: upd } = await bruno.c.from('organizations').update({ name: 'Hack' }).eq('id', org.id).select()
ok((upd ?? []).length === 0, 'sales não renomeia a organização')

const { error: dmErr } = await bruno.c.rpc('dashboard_metrics', { p_org: org.id })
ok(!dmErr, 'sales vê o dashboard')

const carla = await signUp('Carla')
const { error: carlaDm } = await carla.c.rpc('dashboard_metrics', { p_org: org.id })
ok(!!carlaDm, 'usuário de outra organização não acessa o dashboard')

const { error: delErr } = await ana.c.from('organizations').delete().eq('id', org.id)
ok(!delErr, 'owner exclui a organização (limpeza)')

console.log(failures ? `\n${failures} FALHA(S)` : '\nE2E OK')
process.exit(failures ? 1 : 0)
