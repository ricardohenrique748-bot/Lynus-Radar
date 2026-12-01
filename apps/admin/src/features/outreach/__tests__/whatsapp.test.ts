import { describe, expect, it } from 'vitest'
import { buildWaMeUrl, buildWhatsappMessage, formatBrPhone, parseWhatsappPhone, type WhatsappTarget } from '../whatsapp'

const target: WhatsappTarget = {
  companyId: 'c1',
  companyName: 'CIRP - Clínicas Integradas Rio Preto',
  city: 'São José do Rio Preto',
  neighborhood: 'Redentora',
  phone: '(17) 3214-8800',
  whatsapp: '(17) 99876-5432',
  googleRating: 4.8,
  googleReviewsCount: 230,
  siteSlug: 'cirp',
}

describe('outreach — WhatsApp', () => {
  it('normaliza celulares, fixos (WhatsApp Business) e números com +55', () => {
    expect(parseWhatsappPhone('(17) 99876-5432')).toEqual({ digits: '5517998765432', e164: '+5517998765432', kind: 'mobile' })
    expect(parseWhatsappPhone('+55 17 99876-5432')).toEqual({ digits: '5517998765432', e164: '+5517998765432', kind: 'mobile' })
    expect(parseWhatsappPhone('017998765432')).toEqual({ digits: '5517998765432', e164: '+5517998765432', kind: 'mobile' })
    expect(parseWhatsappPhone('(17) 3214-8800')).toEqual({ digits: '551732148800', e164: '+551732148800', kind: 'landline' })
    expect(parseWhatsappPhone('123')).toBeNull()
    expect(parseWhatsappPhone('')).toBeNull()
  })

  it('formata telefones brasileiros corretamente', () => {
    expect(formatBrPhone('+5517998765432')).toBe('(17) 99876-5432')
    expect(formatBrPhone('551732148800')).toBe('(17) 3214-8800')
  })

  it('monta mensagens personalizadas com dados reais e link de prévia quando informado', () => {
    const m1 = buildWhatsappMessage(target, 'preview')
    expect(m1).toContain('CIRP - Clínicas Integradas Rio Preto')
    expect(m1).toContain('4,8')
    expect(m1).toContain('230 avaliações')

    const m2 = buildWhatsappMessage(target, 'direct_link', 'https://previa.lynus.com.br/cirp')
    expect(m2).toContain('https://previa.lynus.com.br/cirp')
    expect(m2).toContain('Redentora, São José do Rio Preto')

    const m3 = buildWhatsappMessage(target, 'short')
    expect(m3).toContain('São José do Rio Preto')
  })

  it('gera link wa.me válido com texto codificado', () => {
    const url = buildWaMeUrl('+55 (17) 99876-5432', 'Olá, equipe!')
    expect(url).toBe('https://wa.me/5517998765432?text=Ol%C3%A1%2C%20equipe!')
  })
})
