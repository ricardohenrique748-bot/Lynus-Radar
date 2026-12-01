import { generateSite, PRESETS, presetFor, renderSite, safeHref, validateDoc, whatsappNumber, type CompanyInput } from '@lynus/site-kit'
import { describe, expect, it } from 'vitest'

const company: CompanyInput = {
  name: 'Barbearia do Zé',
  neighborhood: 'Setor Bueno',
  city: 'Goiânia',
  state: 'GO',
  street: 'Rua T-30',
  number: '120',
  postal_code: '74210-060',
  phone: '(62) 99876-5432',
  whatsapp: null,
  instagram_url: 'https://instagram.com/barbeariadoze',
  facebook_url: null,
  google_rating: 4.8,
  google_reviews_count: 230,
  google_maps_url: 'https://maps.google.com/?cid=1',
}

describe('site-kit — gerador', () => {
  it('é determinístico e varia com a semente', () => {
    const a = generateSite(company, { nicheSlug: 'barbearias' })
    const b = generateSite(company, { nicheSlug: 'barbearias' })
    expect(a).toEqual(b)
    const variations = new Set(Array.from({ length: 12 }, (_, i) => JSON.stringify(generateSite(company, { nicheSlug: 'barbearias', seed: String(i) }).theme)))
    expect(variations.size).toBeGreaterThan(1)
  })

  it('usa os dados reais da empresa e o modelo do nicho', () => {
    const doc = generateSite(company, { nicheSlug: 'barbearias' })
    expect(validateDoc(doc)).toBe(true)
    expect(doc.theme.preset).toBe('barbearias')
    const contact = doc.sections.find((s) => s.type === 'contact')
    expect(contact?.type === 'contact' && contact.props.whatsapp).toBe('5562998765432')
    const reviews = doc.sections.find((s) => s.type === 'reviews')
    expect(reviews?.type === 'reviews' && reviews.props.rating).toBe(4.8)
    const loc = doc.sections.find((s) => s.type === 'location')
    expect(loc?.type === 'location' && loc.props.address).toBe('Rua T-30, 120 · Setor Bueno · Goiânia - GO · 74210-060')
    expect(JSON.stringify(doc)).not.toMatch(/\{(nome|local|cidade)\}/)
  })

  it('não inventa avaliações nem endereço quando não existem', () => {
    const doc = generateSite({ ...company, google_rating: null, google_reviews_count: null, street: null, number: null, neighborhood: null, city: null, state: null, postal_code: null }, { nicheSlug: null })
    expect(doc.sections.some((s) => s.type === 'reviews')).toBe(false)
    expect(doc.sections.some((s) => s.type === 'location')).toBe(false)
    expect(doc.theme.preset).toBe('generico')
  })

  it('nichos sem modelo próprio usam um parecido; todos os modelos geram documento válido', () => {
    expect(presetFor('transportadoras').slug).toBe('oficinas')
    expect(presetFor('inexistente').slug).toBe('generico')
    for (const p of PRESETS) expect(validateDoc(generateSite(company, { nicheSlug: p.slug }))).toBe(true)
  })

  it('reconhece celular para WhatsApp e ignora telefone fixo', () => {
    expect(whatsappNumber('(62) 99876-5432')).toBe('5562998765432')
    expect(whatsappNumber('+55 62 99876-5432')).toBe('5562998765432')
    expect(whatsappNumber('(62) 3333-4444')).toBeNull()
    expect(whatsappNumber(null)).toBeNull()
  })
})

describe('site-kit — renderizador', () => {
  it('gera HTML completo e responsivo', () => {
    const html = renderSite(generateSite(company, { nicheSlug: 'barbearias' }))
    expect(html).toMatch(/^<!doctype html>/)
    expect(html).toContain('<meta name="viewport"')
    expect(html).toContain('https://wa.me/5562998765432')
    expect(html).toContain('@media (max-width:820px)')
    expect(html).not.toContain('undefined')
  })

  it('escapa texto (nomes do Google podem conter HTML)', () => {
    const doc = generateSite({ ...company, name: '<script>alert(1)</script> & "Cia"' }, { nicheSlug: 'barbearias' })
    const html = renderSite(doc)
    expect(html).not.toContain('<script>alert(1)')
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt; &amp; &quot;Cia&quot;')
  })

  it('bloqueia links e cores perigosos vindos da edição', () => {
    expect(safeHref('javascript:alert(1)')).toBeNull()
    expect(safeHref('https://instagram.com/x')).toBe('https://instagram.com/x')
    const doc = generateSite(company, { nicheSlug: 'barbearias' })
    doc.theme.palette.primary = 'red;}</style><script>x()</script>'
    doc.theme.fonts.heading = "x'};</style>"
    const c = doc.sections.find((s) => s.type === 'contact')
    if (c?.type === 'contact') c.props.instagram = 'javascript:alert(1)'
    const html = renderSite(doc)
    expect(html).not.toContain('<script>x()')
    expect(html).not.toContain('javascript:')
    expect(html).not.toContain("x'};")
  })

  it('seções ocultas não aparecem', () => {
    const doc = generateSite(company, { nicheSlug: 'barbearias' })
    for (const s of doc.sections) if (s.type === 'about') s.visible = false
    expect(renderSite(doc)).not.toContain('id="sobre"')
  })

  it('rejeita documento malformado', () => {
    expect(validateDoc(null)).toBe(false)
    expect(validateDoc({ schema: 2 })).toBe(false)
    expect(validateDoc({ schema: 1, theme: {}, seo: {}, sections: [{ id: 'a', type: 'virus', props: {} }] })).toBe(false)
  })
})
