import { detectMotif } from './motifs'
import type { SiteDoc } from './types'

export interface PhotoPair {
  hero: string
  secondary: string
  alt: string
}

const u = (id: string, w = 1400) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=85`

/**
 * Curadoria de fotografias reais por segmento (múltiplos pares por nicho para que
 * duas empresas do mesmo ramo não recebam as mesmas imagens).
 */
const PHOTO_SETS: Record<string, PhotoPair[]> = {
  health: [
    { hero: u('photo-1519494026892-80bbd2d6fd0d'), secondary: u('photo-1576091160550-2173dba999ef', 1000), alt: 'Ambiente clínico moderno e acolhedor' },
    { hero: u('photo-1631815588090-d4bfec5b1ccb'), secondary: u('photo-1505751172876-fa1923c5c528', 1000), alt: 'Estrutura de atendimento médico' },
    { hero: u('photo-1576091160550-2173dba999ef'), secondary: u('photo-1519494026892-80bbd2d6fd0d', 1000), alt: 'Consulta e acompanhamento de saúde' },
    { hero: u('photo-1559757148-5c350d0d3c56'), secondary: u('photo-1631815588090-d4bfec5b1ccb', 1000), alt: 'Sala de atendimento preparada' },
  ],
  dental: [
    { hero: u('photo-1725409796872-8b41e8eca929'), secondary: u('photo-1631815588090-d4bfec5b1ccb', 1000), alt: 'Consultório odontológico moderno' },
    { hero: u('photo-1631815588090-d4bfec5b1ccb'), secondary: u('photo-1725409796872-8b41e8eca929', 1000), alt: 'Atendimento odontológico especializado' },
  ],
  barber: [
    { hero: u('photo-1585747860715-2ba37e788b70'), secondary: u('photo-1503443207922-dff7d543fd0e', 1000), alt: 'Interior de barbearia contemporânea' },
    { hero: u('photo-1503443207922-dff7d543fd0e'), secondary: u('photo-1585747860715-2ba37e788b70', 1000), alt: 'Cuidado masculino e acabamento' },
    { hero: u('photo-1513584684374-8bab748fbf90'), secondary: u('photo-1585747860715-2ba37e788b70', 1000), alt: 'Espaço reservado de barbearia' },
  ],
  beauty: [
    { hero: u('photo-1560066984-138dadb4c035'), secondary: u('photo-1562322140-8baeececf3df', 1000), alt: 'Salão de beleza moderno' },
    { hero: u('photo-1562322140-8baeececf3df'), secondary: u('photo-1560066984-138dadb4c035', 1000), alt: 'Atendimento e cuidados de beleza' },
    { hero: u('photo-1559599101-f09722fb4948'), secondary: u('photo-1560066984-138dadb4c035', 1000), alt: 'Equipe de beleza e estética' },
  ],
  food: [
    { hero: u('photo-1517248135467-4c7edcad34c4'), secondary: u('photo-1552566626-52f8b828add9', 1000), alt: 'Salão de restaurante contemporâneo' },
    { hero: u('photo-1552566626-52f8b828add9'), secondary: u('photo-1517248135467-4c7edcad34c4', 1000), alt: 'Ambiente acolhedor de gastronomia' },
  ],
  auto: [
    { hero: u('photo-1625047509248-ec889cbff17f'), secondary: u('photo-1530046339160-ce3e530c7d2f', 1000), alt: 'Manutenção automotiva especializada' },
    { hero: u('photo-1613214149922-f1809c99b414'), secondary: u('photo-1619642751034-765dfdf7c58e', 1000), alt: 'Oficina mecânica equipada' },
    { hero: u('photo-1619642751034-765dfdf7c58e'), secondary: u('photo-1487754180451-c456f719a1fc', 1000), alt: 'Mecânico trabalhando no motor' },
    { hero: u('photo-1487754180451-c456f719a1fc'), secondary: u('photo-1625047509248-ec889cbff17f', 1000), alt: 'Troca de óleo e revisão' },
    { hero: u('photo-1530046339160-ce3e530c7d2f'), secondary: u('photo-1613214149922-f1809c99b414', 1000), alt: 'Diagnóstico e reparo veicular' },
  ],
  logistics: [
    { hero: u('photo-1519003722824-194d4455a60c'), secondary: u('photo-1553413077-190dd305871c', 1000), alt: 'Caminhão em rota de entrega' },
    { hero: u('photo-1601584115197-04ecc0da31d7'), secondary: u('photo-1566576721346-d4a3b4eaeb55', 1000), alt: 'Transporte rodoviário de cargas' },
    { hero: u('photo-1553413077-190dd305871c'), secondary: u('photo-1519003722824-194d4455a60c', 1000), alt: 'Centro de distribuição organizado' },
    { hero: u('photo-1586528116311-ad8dd3c8310d'), secondary: u('photo-1601584115197-04ecc0da31d7', 1000), alt: 'Armazenagem e separação de mercadorias' },
  ],
  gym: [
    { hero: u('photo-1534438327276-14e5300c3a48'), secondary: u('photo-1518005020951-eccb494ad742', 1000), alt: 'Estrutura de academia moderna' },
  ],
  generic: [
    { hero: u('photo-1497366216548-37526070297c'), secondary: u('photo-1551434678-e076c223a692', 1000), alt: 'Espaço corporativo contemporâneo' },
    { hero: u('photo-1504384308090-c894fdcc538d'), secondary: u('photo-1497366216548-37526070297c', 1000), alt: 'Ambiente moderno de atendimento' },
    { hero: u('photo-1518005020951-eccb494ad742'), secondary: u('photo-1488972685288-c3fd157d7c7a', 1000), alt: 'Arquitetura contemporânea' },
    { hero: u('photo-1551434678-e076c223a692'), secondary: u('photo-1504384308090-c894fdcc538d', 1000), alt: 'Equipe em atendimento' },
  ],
}

function hash(input: string): number {
  let h = 2166136261
  for (let i = 0; i < input.length; i++) h = Math.imul(h ^ input.charCodeAt(i), 16777619)
  return h >>> 0
}

/** Retorna um par de fotos curado e determinístico para a empresa (cada empresa recebe uma combinação própria). */
export function mediaFor(doc: SiteDoc, companyName: string): PhotoPair {
  const category = doc.theme.motif || detectMotif(companyName, null, doc.theme.preset)
  const pool = PHOTO_SETS[category] ?? PHOTO_SETS.generic!
  const key = `${companyName}|${doc.theme.paletteName}|${doc.theme.layout ?? ''}`
  const idx = hash(key) % pool.length
  return pool[idx]!
}
