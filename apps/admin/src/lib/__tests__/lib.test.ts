import { describe, expect, it } from 'vitest'
import { dashboardMetricsSchema } from '@/features/dashboard/metrics'
import { userMustChangePassword } from '@/providers/AuthProvider'
import { safeNext } from '@/routes/guards'
import { isChunkLoadError } from '../chunkReload'
import { isLocalPreviewUrl, parseEnv, publicPreviewUrl } from '../env'
import { toUserMessage } from '../errors'
import { formatBRL, formatMonthKey, initials, ORG_SLUG_RE, slugify } from '../format'

describe('format', () => {
  it('formata centavos em reais', () => {
    expect(formatBRL(69700).replace(/\s/g, ' ')).toBe('R$ 697,00')
    expect(formatBRL(7900).replace(/\s/g, ' ')).toBe('R$ 79,00')
  })
  it('formata chave de mês', () => {
    expect(formatMonthKey('2026-11')).toBe('nov/26')
    expect(formatMonthKey('lixo')).toBe('lixo')
  })
  it('gera slugs compatíveis com a regra do banco', () => {
    expect(slugify('Clínica Vida & Saúde Ltda.')).toBe('clinica-vida-saude-ltda')
    expect(ORG_SLUG_RE.test(slugify('Lynus Tech'))).toBe(true)
    expect(ORG_SLUG_RE.test('a')).toBe(false)
    expect(ORG_SLUG_RE.test('-abc')).toBe(false)
    expect(slugify('x'.repeat(80)).length).toBeLessThanOrEqual(48)
  })
  it('gera iniciais', () => {
    expect(initials('Ana Paula Souza')).toBe('AS')
    expect(initials('')).toBe('?')
  })
})

describe('safeNext (proteção contra open redirect)', () => {
  it('aceita apenas caminhos internos', () => {
    expect(safeNext('/convite/abc')).toBe('/convite/abc')
    expect(safeNext('https://evil.com')).toBe('/')
    expect(safeNext('//evil.com')).toBe('/')
    expect(safeNext(String.raw`/\evil.com`)).toBe('/')
    expect(safeNext(null)).toBe('/')
  })
})

describe('env', () => {
  it('rejeita configuração ausente ou de exemplo', () => {
    expect(parseEnv({}).ok).toBe(false)
    expect(parseEnv({ VITE_SUPABASE_URL: 'https://SEU-PROJETO.supabase.co', VITE_SUPABASE_ANON_KEY: 'x'.repeat(40) }).ok).toBe(false)
    expect(parseEnv({ VITE_SUPABASE_URL: 'https://abc.supabase.co', VITE_SUPABASE_ANON_KEY: 'x'.repeat(40) }).ok).toBe(true)
    expect(parseEnv({ VITE_SUPABASE_URL: 'https://abc.supabase.co', VITE_SUPABASE_ANON_KEY: 'x'.repeat(40), VITE_SUPABASE_SCHEMA: 'lynus', VITE_PUBLIC_PREVIEW_URL: 'https://app.lynus.com.br' }).ok).toBe(true)
  })
  it('monta e identifica links públicos x localhost', () => {
    expect(publicPreviewUrl('cirp-clinicas', 'https://app.lynus.com.br/')).toBe('https://app.lynus.com.br/p/cirp-clinicas')
    expect(isLocalPreviewUrl('http://localhost:5173/p/cirp')).toBe(true)
    expect(isLocalPreviewUrl('http://127.0.0.1:5173/p/cirp')).toBe(true)
    expect(isLocalPreviewUrl('https://app.lynus.com.br/p/cirp')).toBe(false)
  })
})

describe('errors', () => {
  it('traduz erros conhecidos', () => {
    expect(toUserMessage({ message: 'Invalid login credentials' })).toBe('E-mail ou senha incorretos.')
    expect(toUserMessage({ message: 'New password should be different from the old password.' })).toBe(
      'A nova senha precisa ser diferente da senha temporária atual.',
    )
    expect(toUserMessage({ message: 'A organização precisa ter ao menos um owner', code: 'P0001' })).toContain('owner')
  })
})

describe('isChunkLoadError', () => {
  it('identifica erros de módulo dinâmico após novo deploy', () => {
    expect(isChunkLoadError(new TypeError('Failed to fetch dynamically imported module: https://x/assets/DashboardPage-abc.js'))).toBe(true)
    expect(isChunkLoadError(new Error('Importing a module script failed.'))).toBe(true)
    expect(isChunkLoadError(new Error('Outro erro qualquer'))).toBe(false)
  })
})

describe('userMustChangePassword', () => {
  it('exige troca de senha apenas quando must_change_password === true', () => {
    expect(userMustChangePassword({ user_metadata: { must_change_password: true } } as never)).toBe(true)
    expect(userMustChangePassword({ user_metadata: { must_change_password: false } } as never)).toBe(false)
    expect(userMustChangePassword({ user_metadata: {} } as never)).toBe(false)
    expect(userMustChangePassword(null)).toBe(false)
  })
})

describe('dashboardMetricsSchema', () => {
  it('valida a resposta de dashboard_metrics (bigint chega como número ou string)', () => {
    const parsed = dashboardMetricsSchema.parse({
      companies: { total: 1, no_site_found: 1, site_offline: 0, limited_presence: 0, has_site: 0, unknown: 0 },
      sites: { generated: 0, in_review: 0, published: 0, suspended: 0 },
      leads: { open: 1, negotiating: 0, won: 0, lost: 0, by_stage: { analyzed: 1 } },
      messages: { sent: 0, pending_approval: 0, received: 0 },
      customers: { active: 1, total: 1 },
      finance: { revenue_total_cents: '69700', revenue_month_cents: 69700, mrr_cents: 7900, overdue_cents: 0, expenses_month_cents: 0, ai_cost_month_usd: '0.25' },
      monthly: [{ month: '2026-11', revenue_cents: 69700, expenses_cents: 0, ai_cost_usd: 0.25, companies_found: 1, customers_won: 0 }],
      generated_at: '2026-11-30T12:00:00Z',
    })
    expect(parsed.finance.revenue_total_cents).toBe(69700)
    expect(parsed.finance.ai_cost_month_usd).toBe(0.25)
  })
})
