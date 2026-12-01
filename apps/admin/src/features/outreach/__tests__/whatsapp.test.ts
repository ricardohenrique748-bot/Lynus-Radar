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

  it('monta mensagens personalizadas com apresentação, dados reais e link de prévia', () => {
    const m1 = buildWhatsappMessage(target, 'preview', 'https://previa.lynus.com.br/cirp', {
      name: 'Ricardo Henrique',
      companyName: 'Lynustech',
      isOwner: true,
    })
    expect(m1).toContain('Sou Ricardo, fundador da LynusTech.')
    expect(m1).toContain('criação de sites profissionais e desenvolvimento de sistemas para empresas')
    expect(m1).toContain('Confira aqui: https://previa.lynus.com.br/cirp')
    expect(m1).toContain('Depois me conta o que achou!')

    const m2 = buildWhatsappMessage(target, 'short', 'https://previa.lynus.com.br/cirp', {
      name: 'Beatriz Luz Oliveira',
      companyName: 'Lynustech',
      isOwner: false,
    })
    expect(m2).toContain('Sou Beatriz, da equipe comercial da LynusTech.')
    expect(m2).toContain('Posso te enviar o link para você dar uma olhada?')
    expect(m2).not.toContain('https://previa.lynus.com.br/cirp')

    const m3 = buildWhatsappMessage(target, 'direct_link', 'https://previa.lynus.com.br/cirp')
    expect(m3).toContain('Sou Ricardo, fundador da LynusTech.')
    expect(m3).toContain('4,8')
    expect(m3).toContain('230 avaliações')
    expect(m3).toContain('Redentora, São José do Rio Preto')
  })

  it('gera link wa.me válido com texto codificado', () => {
    const url = buildWaMeUrl('+55 (17) 99876-5432', 'Olá, equipe!')
    expect(url).toBe('https://wa.me/5517998765432?text=Ol%C3%A1%2C%20equipe!')
  })
})
