import {
  generateSite,
  LAYOUTS,
  layoutById,
  leastUsedLayout,
  mediaFor,
  MOTION_URL,
  normalizeLayoutId,
  PRESETS,
  presetFor,
  renderSite,
  safeHref,
  sanitizeSiteHtml,
  splitAiReply,
  normalizeCopy,
  copyOfDoc,
  DNA_OPTIONS,
  pickDna,
  dnaDistance,
  diverseDnas,
  seededRandom,
  isDna,
  type SiteDna,
  STYLES,
  TEMPLATES,
  FONT_CHOICES,
  parseTemplateId,
  validateDoc,
  whatsappNumber,
  type CompanyInput,
} from '@lynus/site-kit'
import { describe, expect, it } from 'vitest'

const company: CompanyInput = {
  name: 'CIRP - Clínicas Integradas Rio Preto',
  neighborhood: 'Redentora',
  city: 'São José do Rio Preto',
  state: 'SP',
  street: 'Rua Bernardino de Campos',
  number: '3120',
  postal_code: '15015-300',
  phone: '(17) 99876-5432',
  whatsapp: null,
  instagram_url: 'https://instagram.com/cirpriopreto',
  facebook_url: null,
  google_rating: 4.8,
  google_reviews_count: 230,
  google_maps_url: 'https://maps.google.com/?cid=1',
}

describe('site-kit — gerador', () => {
  it('é determinístico e varia com a semente', () => {
    const a = generateSite(company, { nicheSlug: 'clinicas' })
    const b = generateSite(company, { nicheSlug: 'clinicas' })
    expect(a).toEqual(b)
    const variations = new Set(
      Array.from({ length: 12 }, (_, i) => JSON.stringify(generateSite(company, { nicheSlug: 'clinicas', seed: String(i) }).theme)),
    )
    expect(variations.size).toBeGreaterThan(1)
  })

  it('usa os dados reais da empresa e o modelo do nicho', () => {
    const doc = generateSite(company, { nicheSlug: 'clinicas' })
    expect(validateDoc(doc)).toBe(true)
    expect(doc.theme.preset).toBe('clinicas')
    expect(presetFor('clinicas').layouts).toContain(doc.theme.layout)
    const contact = doc.sections.find((s) => s.type === 'contact')
    expect(contact?.type === 'contact' && contact.props.whatsapp).toBe('5517998765432')
    const reviews = doc.sections.find((s) => s.type === 'reviews')
    expect(reviews?.type === 'reviews' && reviews.props.rating).toBe(4.8)
    const loc = doc.sections.find((s) => s.type === 'location')
    expect(loc?.type === 'location' && loc.props.address).toBe('Rua Bernardino de Campos, 3120 · Redentora · São José do Rio Preto - SP · 15015-300')
    expect(JSON.stringify(doc)).not.toMatch(/\{(nome|local|cidade)\}/)
  })

  it('não inventa avaliações nem endereço quando não existem', () => {
    const doc = generateSite(
      { ...company, google_rating: null, google_reviews_count: null, street: null, number: null, neighborhood: null, city: null, state: null, postal_code: null },
      { nicheSlug: null },
    )
    expect(doc.sections.some((s) => s.type === 'reviews')).toBe(false)
    expect(doc.sections.some((s) => s.type === 'location')).toBe(false)
    expect(doc.theme.preset).toBe('generico')
  })

  it('nichos sem modelo próprio usam um parecido; todos os modelos geram documento válido', () => {
    expect(presetFor('transportadoras').slug).toBe('logistica')
    expect(presetFor('servicos').slug).toBe('generico')
    expect(presetFor('inexistente').slug).toBe('generico')
    for (const p of PRESETS) expect(validateDoc(generateSite(company, { nicheSlug: p.slug }))).toBe(true)
  })

  it('transportadora gera site de logística, nunca de oficina mecânica', () => {
    const transp = { ...company, name: 'Rota Sul Transportes', google_rating: null, google_reviews_count: 0 }
    const doc = generateSite(transp, { nicheSlug: 'transportadoras' })
    const text = JSON.stringify(doc.sections).toLowerCase()
    expect(doc.theme.preset).toBe('logistica')
    expect(doc.theme.motif).toBe('logistics')
    expect(text).toContain('frete')
    expect(text).not.toMatch(/mecânic|veículo|troca de óleo|freios/)
    expect(mediaFor(doc, transp.name).alt).toMatch(/caminhão|transporte|distribuição|armazenagem/i)
  })

  it('segmento escolhido vence o tipo do Google e fica salvo no tema', () => {
    const c = { ...company, name: 'Expresso Norte', google_primary_type: 'car_repair' } as CompanyInput & { google_primary_type: string }
    const doc = generateSite(c, { nicheSlug: 'logistica', nicheChosen: true })
    expect(doc.theme.preset).toBe('logistica')
    expect(doc.theme.presetLocked).toBe(true)
    expect(doc.theme.motif).toBe('logistics')
  })

  it('segmento escolhido define fotos e ícones mesmo que o nome indique outro ramo', () => {
    const doc = generateSite({ ...company, name: 'Auto Mecânica JF' }, { nicheSlug: 'restaurantes', nicheChosen: true })
    expect(doc.theme.motif).toBe('food')
    expect(generateSite({ ...company, name: 'Auto Mecânica JF' }, { nicheSlug: 'oficinas' }).theme.motif).toBe('auto')
  })

  it('segmento escrito à mão usa textos neutros citando o segmento', () => {
    const doc = generateSite(company, { nicheSlug: 'oficinas', segment: '  Pet shop  ' })
    expect(doc.theme.segment).toBe('Pet shop')
    expect(doc.theme.preset).toBe('generico')
    expect(doc.theme.motif).toBe('pets')
    expect(doc.seo.title).toContain('Pet shop')
    const hero = doc.sections.find((s) => s.type === 'hero')!
    expect(JSON.stringify(hero.props)).toContain('Pet shop')
    expect(JSON.stringify(doc.sections)).not.toMatch(/mecânic|veículo/)
    expect(validateDoc(doc)).toBe(true)
    expect(renderSite(doc)).toContain('Pet shop')
  })

  it('reconhece celular para WhatsApp e ignora telefone fixo', () => {
    expect(whatsappNumber('(62) 99876-5432')).toBe('5562998765432')
    expect(whatsappNumber('+55 62 99876-5432')).toBe('5562998765432')
    expect(whatsappNumber('(62) 3333-4444')).toBeNull()
    expect(whatsappNumber(null)).toBeNull()
  })
})

describe('site-kit — renderizador com Motion 14 e segurança', () => {
  it('gera HTML completo, responsivo, com Motion 14 e Canvas sem ícones soltos', () => {
    const html = renderSite(generateSite(company, { nicheSlug: 'clinicas' }))
    expect(html).toMatch(/^<!doctype html>/)
    expect(html).toContain('<meta name="viewport"')
    expect(html).toContain('https://wa.me/5517998765432')
    expect(html).toContain('@media (max-width:')
    expect(html).toContain('prefers-reduced-motion')
    expect(html).toContain(MOTION_URL)
    expect(html).toContain('class="fx"')
    expect(html).not.toContain('class="motifs')
    expect(html).not.toContain('undefined')
  })

  it('escapa texto (nomes do Google podem conter HTML)', () => {
    const doc = generateSite({ ...company, name: '<script>alert(1)</script> & "Cia"' }, { nicheSlug: 'clinicas' })
    const html = renderSite(doc)
    expect(html).not.toContain('<script>alert(1)')
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt; &amp; &quot;Cia&quot;')
  })

  it('bloqueia links, fontes e cores perigosas vindos da edição', () => {
    expect(safeHref('javascript:alert(1)')).toBeNull()
    expect(safeHref('https://instagram.com/x')).toBe('https://instagram.com/x')
    const doc = generateSite(company, { nicheSlug: 'clinicas' })
    doc.theme.palette.primary = 'red;}</style><script>x()</script>'
    doc.theme.fonts.heading = "x'};</style>"
    const c = doc.sections.find((s) => s.type === 'contact')
    if (c?.type === 'contact') c.props.instagram = 'javascript:alert(1)'
    const html = renderSite(doc)
    expect(html).not.toContain('<script>x()')
    expect(html).not.toContain('javascript:')
    expect(html).not.toContain("x'};")
  })

  it('os scripts do Motion nunca carregam dados interpolados da empresa', () => {
    const html = renderSite(generateSite({ ...company, name: 'Nome</script><script>x()' }, { nicheSlug: 'clinicas' }))
    const scripts = html.match(/<script[\s\S]*?<\/script>/g) ?? []
    expect(scripts.length).toBe(2)
    for (const s of scripts) expect(s).not.toContain('Nome')
  })

  it('seções ocultas não aparecem', () => {
    const doc = generateSite(company, { nicheSlug: 'clinicas' })
    for (const s of doc.sections) if (s.type === 'about') s.visible = false
    expect(renderSite(doc)).not.toContain('id="sobre"')
  })

  it('rejeita documento malformado', () => {
    expect(validateDoc(null)).toBe(false)
    expect(validateDoc({ schema: 2 })).toBe(false)
    expect(validateDoc({ schema: 1, theme: {}, seo: {}, sections: [{ id: 'a', type: 'virus', props: {} }] })).toBe(false)
  })
})

describe('site-kit — 12 layouts com cenas vivas únicas e compatibilidade', () => {
  it('cada um dos 12 layouts traz uma cena Motion+Canvas própria e distinta', () => {
    expect(LAYOUTS.length).toBe(12)
    const scenes = new Set<string>()
    const bodies = new Set<string>()
    for (const l of LAYOUTS) {
      const doc = generateSite({ ...company, name: '<b>X</b> & Cia' }, { nicheSlug: 'clinicas', layout: l.id })
      expect(doc.theme.layout).toBe(l.id)
      expect(l.fonts.some((f) => f.heading === doc.theme.fonts.heading)).toBe(true)
      const html = renderSite(doc)
      expect(html, l.id).toMatch(/^<!doctype html>/)
      expect(html, l.id).not.toContain('<b>X</b>')
      expect(html, l.id).not.toContain('undefined')
      expect(html, l.id).toContain('https://wa.me/5517998765432')
      expect(html, l.id).toContain('id="servicos"')
      expect(html, l.id).toContain(MOTION_URL)
      expect(html, l.id).toContain('<canvas class="fx"')
      const m = /data-scene="([^"]+)"/.exec(html)
      expect(m?.[1], l.id).toBeTruthy()
      scenes.add(m![1]!)
      bodies.add(html.slice(html.indexOf('<body'), html.indexOf('<body') + 400))
    }
    expect(scenes.size).toBe(12)
    expect(bodies.size).toBe(12)
  })

  it('escolhe fotografia curada determinística por empresa e nicho', () => {
    const d1 = generateSite(company, { nicheSlug: 'clinicas', layout: 'classico' })
    const d2 = generateSite({ ...company, name: 'Mednorte - Centro Médico' }, { nicheSlug: 'clinicas', layout: 'suico' })
    expect(mediaFor(d1, company.name).hero).toMatch(/^https:\/\/images\.unsplash\.com\/photo-/)
    expect(mediaFor(d2, 'Mednorte - Centro Médico').hero).toMatch(/^https:\/\/images\.unsplash\.com\/photo-/)
  })

  it('escolhe o layout menos usado respeitando o nicho e sem repetir o atual', () => {
    const counts = Object.fromEntries(LAYOUTS.map((l) => [l.id, 3]))
    counts.editorial = 1
    expect(leastUsedLayout(counts)).toBe('editorial')
    expect(leastUsedLayout(counts, ['editorial'])).not.toBe('editorial')
    const clinicAllowed = presetFor('clinicas').layouts
    for (let i = 0; i < 10; i++) {
      expect(clinicAllowed).toContain(leastUsedLayout({}, [], Math.random, clinicAllowed))
    }
  })

  it('sites antigos com IDs legados (brutal, aurora, suave, luxo, bloco) renderizam nas novas cenas vivas', () => {
    expect(normalizeLayoutId('brutal')).toBe('suico')
    expect(normalizeLayoutId('aurora')).toBe('executivo')
    expect(normalizeLayoutId('suave')).toBe('atelier')
    expect(normalizeLayoutId('luxo')).toBe('noturno')
    expect(normalizeLayoutId('bloco')).toBe('classico')
    expect(layoutById(undefined).id).toBe('classico')

    const doc = generateSite(company, { nicheSlug: 'clinicas', layout: 'classico' })
    doc.theme.layout = 'brutal'
    const html = renderSite(doc)
    expect(html).toContain('data-scene="agenda"')
  })
})

describe('site-kit — catálogo de templates (layout × estilo)', () => {
  it('tem mais de 300 templates únicos e todos renderizam', () => {
    expect(TEMPLATES.length).toBe(LAYOUTS.length * STYLES.length)
    expect(TEMPLATES.length).toBeGreaterThan(300)
    expect(new Set(TEMPLATES.map((t) => t.id)).size).toBe(TEMPLATES.length)
    for (const st of STYLES) {
      expect(st.primary).toMatch(/^#[0-9a-f]{6}$/i)
      expect(st.accent).toMatch(/^#[0-9a-f]{6}$/i)
      if (st.heading) expect(FONT_CHOICES).toContain(st.heading)
    }
    for (const t of TEMPLATES) {
      const doc = generateSite(company, { nicheSlug: 'clinicas', layout: t.layout, style: t.style })
      expect(validateDoc(doc), t.id).toBe(true)
      const html = renderSite(doc)
      expect(html, t.id).not.toContain('undefined')
      expect(html, t.id).toContain(STYLES.find((s) => s.id === t.style)!.primary)
    }
  })

  it('aplica paleta e fonte do estilo e guarda o estilo no tema', () => {
    const doc = generateSite(company, { nicheSlug: 'clinicas', layout: 'rota', style: 'terracota' })
    expect(doc.theme.style).toBe('terracota')
    expect(doc.theme.palette.primary).toBe('#b5532f')
    expect(doc.theme.fonts.heading).toBe('Fraunces')
    expect(parseTemplateId('rota:terracota')).toEqual({ layout: 'rota', style: 'terracota' })
    expect(parseTemplateId('xx:nada')).toEqual({ layout: 'classico', style: null })
    expect(generateSite(company, { nicheSlug: 'clinicas', style: 'inexistente' }).theme.style).toBeUndefined()
  })
})

describe('site-kit — sites únicos por DNA', () => {
  const rand = seededRandom('teste')
  it('cada peça de cada dimensão renderiza um site válido e seguro', () => {
    const base = pickDna(rand, [], 'oficinas')
    for (const [key, options] of Object.entries(DNA_OPTIONS)) {
      for (const opt of options) {
        const dna = { ...base, [key]: opt } as SiteDna
        const doc = generateSite({ ...company, name: '<b>X</b> & Cia' }, { nicheSlug: 'oficinas', nicheChosen: true, dna })
        expect(isDna(doc.theme.dna), `${key}=${opt}`).toBe(true)
        const html = renderSite(doc)
        expect(html, `${key}=${opt}`).toMatch(/^<!doctype html>/)
        expect(html, `${key}=${opt}`).not.toContain('undefined')
        expect(html, `${key}=${opt}`).not.toContain('<b>X</b>')
        expect(html, `${key}=${opt}`).toContain('data-scene="composto"')
        expect(html, `${key}=${opt}`).toContain('id="servicos"')
        expect((html.match(/<script[\s\S]*?<\/script>/g) ?? []).length, `${key}=${opt}`).toBe(2)
      }
    }
  })

  it('cada site composto tem uma das 12 assinaturas de movimento do Motion e sites antigos continuam válidos', () => {
    expect(DNA_OPTIONS.motion.length).toBe(12)
    const base = pickDna(rand, [], 'clinicas')
    for (const m of DNA_OPTIONS.motion) {
      const html = renderSite(generateSite(company, { nicheSlug: 'clinicas', nicheChosen: true, dna: { ...base, motion: m } }))
      expect(html, m).toContain(`data-motion="${m}"`)
      expect(html, m).toContain(`mode === "${m}"`)
    }
    // DNA salvo antes das dimensões novas (sem motion/label) ainda renderiza como site composto
    const { motion: _m, label: _l, ...old } = base
    const doc = generateSite(company, { nicheSlug: 'clinicas', nicheChosen: true, dna: base })
    doc.theme.dna = old as SiteDna
    expect(isDna(doc.theme.dna)).toBe(true)
    expect(renderSite(doc)).toMatch(/data-motion="[a-z]+"/)
  })

  it('os 12 layouts de assinatura também têm movimentos diferentes entre si', () => {
    const motions = LAYOUTS.map((l) => /<body data-motion="([a-z]+)">/.exec(renderSite(generateSite(company, { nicheSlug: 'clinicas', layout: l.id })))?.[1])
    expect(motions.every(Boolean)).toBe(true)
    expect(new Set(motions).size).toBe(12)
  })

  it('nunca repete um site: 200 DNAs seguidos são todos diferentes e bem distantes', () => {
    const used: SiteDna[] = []
    for (let i = 0; i < 200; i++) used.push(pickDna(rand, used, 'oficinas'))
    expect(new Set(used.map((d) => JSON.stringify(d))).size).toBe(200)
    // o mais parecido entre os últimos ainda difere em várias peças estruturais
    const last = used[199]!
    expect(Math.min(...used.slice(0, 199).map((d) => dnaDistance(d, last)))).toBeGreaterThanOrEqual(8)
  }, 60_000)

  it('a galeria sugere sites diferentes entre si e dos já usados', () => {
    const used = [pickDna(rand, [], 'restaurantes')]
    const list = diverseDnas(seededRandom('galeria'), 24, 'restaurantes', used)
    expect(new Set(list.map((d) => JSON.stringify(d))).size).toBe(24)
    for (const d of list) expect(dnaDistance(d, used[0]!)).toBeGreaterThan(0)
    expect(new Set(list.map((d) => d.hero)).size).toBeGreaterThanOrEqual(6)
  })
})

describe('site-kit — textos escritos pela IA', () => {
  const ai = {
    eyebrow: 'Oficina na Vila São Jorge',
    headline: 'Seu carro em mãos de quem entende',
    subheadline: 'Diagnóstico com scanner e conserto explicado antes de começar.',
    about: 'A Auto Mecânica JF cuida de revisão, freios e injeção na Vila São Jorge.',
    servicesTitle: 'O que fazemos',
    servicesIntro: 'Manutenção preventiva e corretiva.',
    services: [{ title: 'Injeção eletrônica', text: 'Scanner e limpeza de bicos.' }, { title: 'Freios', text: 'Pastilhas e discos.' }, { title: '', text: 'sem título é descartado' }],
    differentials: [{ title: 'Diagnóstico claro', text: 'Mostramos a peça gasta.' }, { title: 'Atendimento direto', text: 'Fala com o mecânico.' }],
    ctaLabel: 'Pedir orçamento',
    contactText: 'Chame no WhatsApp.',
    seoDescription: 'x'.repeat(400),
  }

  it('usa os textos da IA no site, limpa itens vazios e corta tamanhos', () => {
    const copy = normalizeCopy(ai)!
    expect(copy.services).toHaveLength(2)
    expect(copy.seoDescription.length).toBeLessThanOrEqual(160)
    const doc = generateSite(company, { nicheSlug: 'oficinas', copy })
    const html = renderSite(doc)
    expect(html).toContain('Seu carro em mãos de quem entende'.split(' ')[0])
    expect(html).toContain('Injeção eletrônica')
    expect(html).not.toContain('Troca de óleo e filtros')
    expect(validateDoc(doc)).toBe(true)
  })

  it('resposta incompleta ou inválida da IA cai nos textos padrão do segmento', () => {
    expect(normalizeCopy(null)).toBeNull()
    expect(normalizeCopy({ ...ai, headline: '' })).toBeNull()
    expect(normalizeCopy({ ...ai, services: [{ title: 'Só um', text: 'item' }] })).toBeNull()
  })

  it('trocar layout/modelo mantém os textos atuais do site', () => {
    const doc = generateSite(company, { nicheSlug: 'oficinas', copy: normalizeCopy(ai) })
    const again = generateSite(company, { nicheSlug: 'oficinas', layout: 'rota', copy: copyOfDoc(doc) })
    expect(JSON.stringify(again.sections)).toContain('Diagnóstico claro')
    expect(again.seo.description).toBe(doc.seo.description)
  })
})

describe('site-kit — site escrito pela IA (chat)', () => {
  it('remove tudo que executa código ou envia dados, mantém HTML/CSS e o mapa', () => {
    const dirty = `<html><head><script>steal()</script><style>.a{color:red}</style><meta http-equiv="refresh" content="0;url=https://mal.com"></head>
<body onload="x()"><a href="javascript:alert(1)">a</a><a href="https://wa.me/5517999999999">wa</a>
<img src=x onerror=alert(1)><form action="https://mal.com"><input name=senha><button>ok</button></form>
<iframe src="https://mal.com"></iframe><iframe src="https://www.google.com/maps?q=Rua&output=embed"></iframe>
<object data="x.swf"></object><SCRIPT src="//mal.com/a.js"></SCRIPT></body></html>`
    const clean = sanitizeSiteHtml(dirty)
    expect(clean).toMatch(/^<!doctype html>/i)
    for (const bad of ['<script', '<SCRIPT', 'onload', 'onerror', 'javascript:', '<form', '<input', 'mal.com', '<object', 'http-equiv']) expect(clean, bad).not.toContain(bad)
    expect(clean).toContain('.a{color:red}')
    expect(clean).toContain('https://wa.me/5517999999999')
    expect(clean).toContain('google.com/maps?q=Rua')
  })

  it('site com html da IA é exibido no lugar do layout (sempre higienizado)', () => {
    const doc = generateSite(company, { nicheSlug: 'oficinas' })
    doc.theme.html = '<html><body><h1>Feito pela IA</h1><script>x()</script></body></html>'
    const html = renderSite(doc)
    expect(html).toContain('Feito pela IA')
    expect(html).not.toContain('<script')
  })

  it('separa a fala da IA do bloco html; sem html válido devolve null', () => {
    const r = splitAiReply('Pronto, fiz no estilo pedido.\n```html\n<html><body><section>oi</section></body></html>\n```')
    expect(r.reply).toBe('Pronto, fiz no estilo pedido.')
    expect(r.html).toContain('<section>oi</section>')
    expect(splitAiReply('Não entendi, pode explicar?').html).toBeNull()
    expect(splitAiReply('```html\n<html><body><div>cortado').html).toContain('cortado')
  })
})
