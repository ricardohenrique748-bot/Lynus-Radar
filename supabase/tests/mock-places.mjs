import http from 'node:http'
const comps = (city) => [
  { longText: 'Rua 10', shortText: 'R. 10', types: ['route'] },
  { longText: '123', shortText: '123', types: ['street_number'] },
  { longText: 'Setor Bueno', shortText: 'St. Bueno', types: ['sublocality_level_1', 'sublocality'] },
  { longText: city, shortText: city, types: ['administrative_area_level_2', 'political'] },
  { longText: 'Goiás', shortText: 'GO', types: ['administrative_area_level_1', 'political'] },
  { longText: 'Brasil', shortText: 'BR', types: ['country'] },
  { longText: '74000-000', shortText: '74000-000', types: ['postal_code'] },
]
const page1 = [
  { id: 'P1', displayName: { text: 'Barbearia do Teste' }, addressComponents: comps('Goiânia'), nationalPhoneNumber: '(62) 3333-0001', rating: 4.8, userRatingCount: 230, businessStatus: 'OPERATIONAL', googleMapsUri: 'https://maps.google.com/?cid=1', primaryType: 'barber_shop', location: { latitude: -16.7, longitude: -49.27 } },
  { id: 'P2', displayName: { text: 'Barbearia Insta' }, addressComponents: comps('Goiânia'), nationalPhoneNumber: '(62) 3333-0002', websiteUri: 'https://www.instagram.com/barbearia.insta', rating: 4.5, userRatingCount: 40, businessStatus: 'OPERATIONAL', googleMapsUri: 'https://maps.google.com/?cid=2' },
  { id: 'P3', displayName: { text: 'Barbearia Com Site' }, addressComponents: comps('Goiânia'), nationalPhoneNumber: '(62) 3333-0003', websiteUri: 'https://example.com', rating: 4.1, userRatingCount: 12, businessStatus: 'OPERATIONAL' },
  { id: 'P4', displayName: { text: 'Barbearia Site Morto' }, addressComponents: comps('Goiânia'), websiteUri: 'https://dominio-que-nao-existe-lynus-teste.com.br', rating: 3.9, userRatingCount: 5, businessStatus: 'OPERATIONAL' },
  { id: 'P5', displayName: { text: 'Barbearia Fechada' }, addressComponents: comps('Goiânia'), businessStatus: 'CLOSED_PERMANENTLY' },
]
const page2 = [
  { id: 'P6', displayName: { text: 'Barbearia Página Dois' }, addressComponents: comps('Goiânia'), nationalPhoneNumber: '(62) 3333-0006', rating: 5, userRatingCount: 3, businessStatus: 'OPERATIONAL' },
  // duplicada do P1 com outro place_id (mesmo nome, cidade e telefone)
  { id: 'P1-dup', displayName: { text: 'Barbearia do Teste' }, addressComponents: comps('Goiânia'), nationalPhoneNumber: '(62) 3333-0001', rating: 4.8, userRatingCount: 231, businessStatus: 'OPERATIONAL' },
]
http.createServer((req, res) => {
  let body = ''
  req.on('data', (c) => (body += c))
  req.on('end', () => {
    const b = JSON.parse(body || '{}')
    console.log(req.method, req.url, req.headers['x-goog-api-key'], req.headers['x-goog-fieldmask']?.slice(0, 40), JSON.stringify(b))
    res.setHeader('content-type', 'application/json')
    if (req.headers['x-goog-api-key'] !== 'fake-test-key') { res.statusCode = 403; return res.end(JSON.stringify({ error: { message: 'API key not valid' } })) }
    if (b.textQuery?.includes('erro')) { res.statusCode = 403; return res.end(JSON.stringify({ error: { message: 'Places API (New) has not been used in project' } })) }
    if (b.pageToken === 'T2') return res.end(JSON.stringify({ places: page2 }))
    res.end(JSON.stringify({ places: page1, nextPageToken: 'T2' }))
  })
}).listen(55399, () => console.log('mock on 55399'))
