import { describe, expect, it } from 'vitest'
import {
  formatStageTransition,
  getLatestProspectingNote,
  LEAD_STAGE_ORDER,
  LEAD_STAGES,
  toDateTimeLocalValue,
} from '../prospecting'

describe('prospecting helpers', () => {
  it('cobre todas as etapas ordenadas', () => {
    expect(LEAD_STAGE_ORDER.length).toBe(Object.keys(LEAD_STAGES).length)
    for (const st of LEAD_STAGE_ORDER) {
      expect(LEAD_STAGES[st].label.length).toBeGreaterThan(0)
    }
  })

  it('seleciona a anotação mais recente com texto, ignorando eventos vazios', () => {
    const latest = getLatestProspectingNote([
      { id: '1', type: 'note', body: 'Primeiro contato', created_at: '2026-12-01T10:00:00Z' },
      { id: '2', type: 'stage_change', body: null, created_at: '2026-12-01T15:00:00Z' },
      { id: '3', type: 'whatsapp', body: 'Dono pediu retorno amanhã', created_at: '2026-12-01T13:00:00Z' },
      { id: '4', type: 'note', body: '   ', created_at: '2026-12-01T16:00:00Z' },
    ])
    expect(latest?.id).toBe('3')
    expect(getLatestProspectingNote([])).toBeNull()
    expect(getLatestProspectingNote(null)).toBeNull()
  })

  it('formata transições automáticas de etapa', () => {
    expect(formatStageTransition({ from: 'message_sent', to: 'replied' })).toBe(
      'Etapa alterada de "Mensagem enviada" para "Respondeu".',
    )
    expect(formatStageTransition({ to: 'negotiation' })).toBe('Etapa definida como "Em negociação".')
    expect(formatStageTransition(null)).toBeNull()
  })

  it('formata ISO para input datetime-local', () => {
    expect(toDateTimeLocalValue('2026-12-10T17:30:00Z')).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/)
    expect(toDateTimeLocalValue(null)).toBe('')
    expect(toDateTimeLocalValue('invalido')).toBe('')
  })
})
