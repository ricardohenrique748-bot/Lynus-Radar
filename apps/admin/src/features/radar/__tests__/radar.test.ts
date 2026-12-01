import { describe, expect, it } from 'vitest'
import {
  buildDedupeKey,
  buildTextQuery,
  classifyLink,
  estimateCostUSD,
  initialWebsiteStatus,
  isPublicHost,
  mapPlace,
  parseSearchInput,
  PLACES_PRICE_PER_CALL_USD,
  websiteStatusFromCheck,
} from '../../../../../../supabase/functions/_shared/radar'
import { PRICE_PER_CALL_USD } from '../api'
import { scoreBreakdown } from '../score'

const ORG = '11111111-1111-4111-8111-111111111111'

describe('Radar — lógica compartilhada com a Edge Function', () => {
  it('painel e função usam o mesmo preço por chamada', () => {
    expect(PRICE_PER_CALL_USD).toBe(PLACES_PRICE_PER_CALL_USD)
    expect(estimateCostUSD(3)).toBeCloseTo(0.105)
  })

  it('monta o termo de busca', () => {
    expect(buildTextQuery('barbearia', 'Goiânia', 'GO')).toBe('barbearia em Goiânia, GO')
    expect(buildTextQuery(' pet shop ', 'Goiânia', null, 'Setor Bueno')).toBe('pet shop em Setor Bueno, Goiânia')
  })

  it('chave de deduplicação ignora acentos, pontuação e formato do telefone', () => {
    expect(buildDedupeKey('Clínica São José', 'Goiânia', '(62) 3333-0001')).toBe(buildDedupeKey('clinica sao jose!', 'GOIANIA', '+55 62 3333 0001'))
    expect(buildDedupeKey('X', 'Y', '(62) 3333-0001')).not.toBe(buildDedupeKey('X', 'Y', '(62) 3333-0002'))
  })

  it('reconhece redes sociais no lugar do site', () => {
    expect(classifyLink('https://www.instagram.com/loja')).toEqual({ kind: 'social', network: 'instagram' })
    expect(classifyLink('facebook.com/loja')).toEqual({ kind: 'social', network: 'facebook' })
    expect(classifyLink('https://linktr.ee/loja').kind).toBe('social')
    expect(classifyLink('https://minhaloja.com.br').kind).toBe('site')
    expect(classifyLink(undefined).kind).toBe('none')
    expect(classifyLink('javascript:alert(1)').kind).toBe('none')
  })

  it('situação inicial do site', () => {
    expect(initialWebsiteStatus(undefined)).toBe('no_site_found')
    expect(initialWebsiteStatus('https://instagram.com/x')).toBe('limited_presence')
    expect(initialWebsiteStatus('https://loja.com.br')).toBe('unknown')
  })

  it('interpreta a verificação HTTP', () => {
    expect(websiteStatusFromCheck({ ok: true, status: 200, finalUrl: 'https://loja.com.br/' })).toBe('has_site')
    expect(websiteStatusFromCheck({ ok: false, status: 403, finalUrl: 'https://loja.com.br/' })).toBe('has_site')
    expect(websiteStatusFromCheck({ ok: false, status: 404, finalUrl: 'https://loja.com.br/' })).toBe('site_offline')
    expect(websiteStatusFromCheck({ ok: false, status: 503, finalUrl: 'https://loja.com.br/' })).toBe('site_offline')
    expect(websiteStatusFromCheck({ ok: false, status: null, finalUrl: 'https://loja.com.br/', error: 'dns' })).toBe('site_offline')
    expect(websiteStatusFromCheck({ ok: true, status: 200, finalUrl: 'https://www.instagram.com/loja/' })).toBe('limited_presence')
  })

  it('não verifica endereços internos (SSRF)', () => {
    for (const h of ['localhost', '127.0.0.1', '10.0.0.5', '192.168.1.1', '172.20.0.1', '169.254.169.254', 'intranet', '[::1]', 'db.internal']) {
      expect(isPublicHost(h), h).toBe(false)
    }
    expect(isPublicHost('www.loja.com.br')).toBe(true)
    expect(isPublicHost('8.8.8.8')).toBe(true)
  })

  it('converte um resultado do Google', () => {
    const c = mapPlace({
      id: 'abc',
      displayName: { text: 'Barbearia Central' },
      addressComponents: [
        { longText: 'Avenida T-63', types: ['route'] },
        { longText: '1200', types: ['street_number'] },
        { longText: 'Setor Bueno', types: ['sublocality_level_1', 'sublocality'] },
        { longText: 'Goiânia', types: ['administrative_area_level_2'] },
        { longText: 'Goiás', shortText: 'GO', types: ['administrative_area_level_1'] },
        { longText: 'Brasil', shortText: 'BR', types: ['country'] },
      ],
      nationalPhoneNumber: '(62) 3333-4444',
      websiteUri: 'https://instagram.com/barbearia',
      rating: 4.76,
      userRatingCount: 88,
    })
    expect(c).toMatchObject({
      name: 'Barbearia Central',
      google_place_id: 'abc',
      street: 'Avenida T-63',
      number: '1200',
      neighborhood: 'Setor Bueno',
      city: 'Goiânia',
      state: 'GO',
      country: 'BR',
      website_url: null,
      google_rating: 4.8,
      google_reviews_count: 88,
    })
    expect(c.instagram_url).toContain('instagram.com/barbearia')
  })

  it('valida a entrada da busca', () => {
    expect(parseSearchInput({ organization_id: 'x', term: 'a', city: 'Goiânia' }).ok).toBe(false)
    expect(parseSearchInput({ organization_id: ORG, city: 'Goiânia' }).ok).toBe(false)
    expect(parseSearchInput({ organization_id: ORG, term: 'barbearia', city: '' }).ok).toBe(false)
    expect(parseSearchInput({ organization_id: ORG, term: 'barbearia', city: 'Goiânia', state: 'Goiás' }).ok).toBe(false)
    const r = parseSearchInput({ organization_id: ORG, term: 'barbearia', city: 'Goiânia', state: 'go', max_pages: 99 })
    expect(r.ok && r.input).toMatchObject({ state: 'GO', max_pages: 3 })
  })
})

describe('nota de oportunidade (explicação na tela)', () => {
  // mesmos casos do teste do banco (supabase/tests/20_radar.sql)
  it('espelha a regra do banco', () => {
    const base = { google_rating: 4.8, google_reviews_count: 250, phone: '62 3333', business_status: 'OPERATIONAL' }
    expect(scoreBreakdown({ ...base, website_status: 'no_site_found' }).total).toBe(100)
    expect(scoreBreakdown({ ...base, website_status: 'has_site' }).total).toBe(60)
    expect(scoreBreakdown({ ...base, website_status: 'no_site_found', business_status: 'CLOSED_PERMANENTLY' }).total).toBe(0)
    expect(scoreBreakdown({ website_status: 'unknown', google_rating: null, google_reviews_count: null, phone: null, business_status: null }).total).toBe(25)
    expect(scoreBreakdown({ website_status: 'site_offline', google_rating: 4.2, google_reviews_count: 30, phone: null, business_status: 'OPERATIONAL' }).total).toBe(70)
  })
})
