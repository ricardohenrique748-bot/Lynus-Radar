import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getSupabase } from '@/lib/supabase'

export type WhatsappTemplateId = 'preview' | 'direct_link' | 'short'

export interface WhatsappTarget {
  companyId: string
  companyName: string
  city?: string | null
  neighborhood?: string | null
  phone?: string | null
  whatsapp?: string | null
  googleRating?: number | null
  googleReviewsCount?: number | null
  siteSlug?: string | null
}

export interface ParsedWhatsapp {
  /** Apenas dígitos com DDI 55 (ex.: 5517998765432), pronto para wa.me. */
  digits: string
  /** Formato E.164 salvo em conversations.contact_value (ex.: +5517998765432). */
  e164: string
  /** Celular brasileiro (11 dígitos com 9) ou fixo (10 dígitos, WhatsApp Business). */
  kind: 'mobile' | 'landline' | 'international'
}

/**
 * Normaliza um número brasileiro (celular ou fixo com WhatsApp Business) ou internacional
 * para uso em `https://wa.me/<digits>`. Retorna `null` se for inválido.
 */
export function parseWhatsappPhone(raw: string | null | undefined): ParsedWhatsapp | null {
  const digitsOnly = (raw ?? '').replace(/\D/g, '')
  if (!digitsOnly) return null

  let d = digitsOnly
  if (d.startsWith('00')) d = d.slice(2)

  // Brasil com ou sem DDI 55
  if (d.startsWith('55') && (d.length === 12 || d.length === 13)) {
    const local = d.slice(2)
    const isMobile = local.length === 11 && local[2] === '9'
    return { digits: d, e164: `+${d}`, kind: isMobile ? 'mobile' : 'landline' }
  }
  if (d.startsWith('0') && (d.length === 11 || d.length === 12)) {
    d = d.slice(1)
  }
  if (d.length === 11 && d[2] === '9') {
    return { digits: `55${d}`, e164: `+55${d}`, kind: 'mobile' }
  }
  if (d.length === 10 && /^[1-9]{2}[2-8]/.test(d)) {
    return { digits: `55${d}`, e164: `+55${d}`, kind: 'landline' }
  }
  // Número internacional completo (10 a 15 dígitos)
  if (digitsOnly.length >= 10 && digitsOnly.length <= 15 && !digitsOnly.startsWith('0')) {
    return { digits: digitsOnly, e164: `+${digitsOnly}`, kind: 'international' }
  }
  return null
}

/** Formata número brasileiro para exibição amigável no input. */
export function formatBrPhone(raw: string | null | undefined): string {
  const parsed = parseWhatsappPhone(raw)
  if (!parsed || !parsed.digits.startsWith('55')) return raw ?? ''
  const local = parsed.digits.slice(2)
  if (local.length === 11) return `(${local.slice(0, 2)}) ${local.slice(2, 7)}-${local.slice(7)}`
  if (local.length === 10) return `(${local.slice(0, 2)}) ${local.slice(2, 6)}-${local.slice(6)}`
  return raw ?? ''
}

export const WHATSAPP_TEMPLATES: Array<{ id: WhatsappTemplateId; label: string }> = [
  { id: 'preview', label: 'Prévia do site' },
  { id: 'direct_link', label: 'Com link direto' },
  { id: 'short', label: 'Abordagem curta' },
]

/** Gera mensagem personalizada de prospecção (tom humano, dados reais e opção de opt-out). */
export function buildWhatsappMessage(
  target: WhatsappTarget,
  template: WhatsappTemplateId,
  previewUrl?: string,
): string {
  const name = target.companyName.trim()
  const city = target.city?.trim()
  const local = target.neighborhood && city ? `${target.neighborhood}, ${city}` : city
  const ratingText =
    target.googleRating && (target.googleReviewsCount ?? 0) > 0
      ? ` (nota ${Number(target.googleRating).toFixed(1).replace('.', ',')} com ${target.googleReviewsCount} avaliações)`
      : ''
  const cleanUrl = previewUrl?.trim() ? previewUrl.trim() : ''

  if (template === 'direct_link') {
    const linkPart = cleanUrl ? `\n\n${cleanUrl}` : ''
    return (
      `Olá, equipe da ${name}! Tudo bem?\n\n` +
      `Montei uma prévia exclusiva de um site moderno para a ${name}${local ? `, já com as informações de vocês em ${local}` : ''}.${linkPart}\n\n` +
      `Dá uma olhada quando puder — se curtir, personalizamos com as fotos e detalhes que vocês preferirem.\n\n` +
      `(Se não tiver interesse, é só responder por aqui que não envio novas mensagens.)`
    )
  }

  if (template === 'short') {
    return (
      `Olá, equipe da ${name}! Tudo bem?\n\n` +
      `Trabalho com criação de sites profissionais${city ? ` para negócios em ${city}` : ''} e preparei uma demonstração sob medida para a ${name}. Posso te enviar por aqui para você dar uma olhada sem compromisso?`
    )
  }

  const linkLine = cleanUrl ? `\n\nLink da prévia: ${cleanUrl}` : ''
  return (
    `Olá, equipe da ${name}! Tudo bem?\n\n` +
    `Encontrei o perfil da ${name} no Google${ratingText} e notei que ainda não aparece um site oficial por lá. Preparei uma prévia gratuita de como ficaria o site de vocês — moderno, responsivo e com botão direto para o WhatsApp.${linkLine}\n\n` +
    `${cleanUrl ? 'Quando puder, me diz o que achou!' : 'Posso te mandar por aqui para você dar uma olhada sem compromisso?'}\n\n` +
    `(Caso não tenha interesse, é só avisar que não incomodo mais.)`
  )
}

/** Monta o link oficial `wa.me` pronto para abrir no WhatsApp Web ou app. */
export function buildWaMeUrl(digits: string, message: string): string {
  const cleanDigits = digits.replace(/\D/g, '')
  const text = message.trim()
  return text ? `https://wa.me/${cleanDigits}?text=${encodeURIComponent(text)}` : `https://wa.me/${cleanDigits}`
}

/** Histórico de mensagens de WhatsApp já registradas para a empresa. */
export function useCompanyWhatsappHistory(orgId: string, companyId: string | undefined) {
  return useQuery({
    queryKey: ['org', orgId, 'whatsapp-history', companyId],
    enabled: Boolean(companyId),
    queryFn: async () => {
      const sb = getSupabase()
      const { data: convs, error: convErr } = await sb
        .from('conversations')
        .select('id, contact_value, last_message_at')
        .eq('organization_id', orgId)
        .eq('company_id', companyId!)
        .eq('channel', 'whatsapp')
      if (convErr) throw convErr
      if (!convs?.length) return []
      const convIds = convs.map((c) => c.id)
      const { data: msgs, error: msgErr } = await sb
        .from('messages')
        .select('id, body, status, sent_at, created_at, conversation_id')
        .eq('organization_id', orgId)
        .in('conversation_id', convIds)
        .order('created_at', { ascending: false })
        .limit(10)
      if (msgErr) throw msgErr
      const byConv = new Map(convs.map((c) => [c.id, c.contact_value]))
      return (msgs ?? []).map((m) => ({ ...m, contact_value: byConv.get(m.conversation_id) ?? '' }))
    },
  })
}

export interface RecordWhatsappInput {
  companyId: string
  phone: ParsedWhatsapp
  body: string
  savePhoneOnCompany: boolean
}

/**
 * Registra o envio assistido no WhatsApp:
 * - Atualiza `companies.whatsapp` quando solicitado
 * - Cria/reutiliza `conversations` (`channel: 'whatsapp'`)
 * - Insere em `messages` (`status: 'sent'`, `approved_by: auth.uid()`, respeitando trigger de opt-out)
 * - Garante um `lead` para a empresa (avança para `contacted` se ainda estiver no início) e registra atividade
 */
export function useRecordWhatsappSend(orgId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ companyId, phone, body, savePhoneOnCompany }: RecordWhatsappInput) => {
      const sb = getSupabase()
      const { data: auth } = await sb.auth.getUser()
      const userId = auth.user?.id
      if (!userId) throw new Error('Sessão expirada. Faça login novamente.')

      const now = new Date().toISOString()

      if (savePhoneOnCompany) {
        const { error: upErr } = await sb
          .from('companies')
          .update({ whatsapp: phone.e164 })
          .eq('organization_id', orgId)
          .eq('id', companyId)
        if (upErr) throw upErr
      }

      // Garante lead existente para histórico comercial
      let leadId: string | null = null
      const { data: existingLead } = await sb
        .from('leads')
        .select('id, stage')
        .eq('organization_id', orgId)
        .eq('company_id', companyId)
        .maybeSingle()

      if (existingLead) {
        leadId = existingLead.id
        if (
          existingLead.stage === 'found' ||
          existingLead.stage === 'analyzed' ||
          existingLead.stage === 'demo_created' ||
          existingLead.stage === 'contact_prepared'
        ) {
          await sb.from('leads').update({ stage: 'message_sent' }).eq('id', existingLead.id)
        }
      } else {
        const { data: newLead } = await sb
          .from('leads')
          .insert({ organization_id: orgId, company_id: companyId, stage: 'message_sent', created_by: userId, owner_id: userId })
          .select('id')
          .maybeSingle()
        leadId = newLead?.id ?? null
      }

      // Reutiliza ou cria conversa WhatsApp para este número
      const { data: existingConv, error: convFindErr } = await sb
        .from('conversations')
        .select('id')
        .eq('organization_id', orgId)
        .eq('company_id', companyId)
        .eq('channel', 'whatsapp')
        .eq('contact_value', phone.e164)
        .maybeSingle()
      if (convFindErr) throw convFindErr

      let conversationId = existingConv?.id
      if (!conversationId) {
        const { data: createdConv, error: convCreateErr } = await sb
          .from('conversations')
          .insert({
            organization_id: orgId,
            company_id: companyId,
            lead_id: leadId,
            channel: 'whatsapp',
            contact_value: phone.e164,
            last_message_at: now,
          })
          .select('id')
          .single()
        if (convCreateErr) throw convCreateErr
        conversationId = createdConv.id
      } else {
        await sb.from('conversations').update({ last_message_at: now, lead_id: leadId }).eq('id', conversationId)
      }

      // Insere mensagem aprovada e enviada (trigger bloqueia automaticamente se houver opt-out)
      const { error: msgErr } = await sb.from('messages').insert({
        organization_id: orgId,
        conversation_id: conversationId,
        lead_id: leadId,
        channel: 'whatsapp',
        direction: 'outbound',
        body: body.trim(),
        status: 'sent',
        approved_by: userId,
        approved_at: now,
        sent_at: now,
        created_by: userId,
      })
      if (msgErr) throw msgErr

      if (leadId) {
        await sb.from('lead_activities').insert({
          organization_id: orgId,
          lead_id: leadId,
          type: 'whatsapp',
          body: body.trim().slice(0, 500),
          metadata: { contact_value: phone.e164 },
          created_by: userId,
        })
      }

      return { url: buildWaMeUrl(phone.digits, body) }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['org', orgId] }),
  })
}
