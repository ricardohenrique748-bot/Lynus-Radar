/** Converte erros do Supabase/Auth em mensagens claras em português. */
export function toUserMessage(error: unknown): string {
  const raw =
    typeof error === 'object' && error !== null && 'message' in error
      ? String((error as { message: unknown }).message)
      : String(error ?? '')
  const code =
    typeof error === 'object' && error !== null && 'code' in error ? String((error as { code: unknown }).code) : ''

  const known: Array<[RegExp | string, string]> = [
    [/invalid login credentials/i, 'E-mail ou senha incorretos.'],
    [/email not confirmed/i, 'Confirme seu e-mail antes de entrar. Verifique sua caixa de entrada.'],
    [/user already registered/i, 'Já existe uma conta com este e-mail.'],
    [/password should be at least/i, 'A senha precisa ter pelo menos 8 caracteres.'],
    [/new password should be different/i, 'A nova senha precisa ser diferente da senha temporária atual.'],
    [/rate limit|too many requests/i, 'Muitas tentativas. Aguarde alguns minutos e tente novamente.'],
    [/failed to fetch|network/i, 'Não foi possível conectar ao servidor. Verifique sua conexão.'],
    [/organizations_slug_key|duplicate key.*slug/i, 'Este identificador já está em uso. Escolha outro.'],
    [/organization_invitations_pending_uq/i, 'Já existe um convite pendente para este e-mail.'],
    [/row-level security|permission denied/i, 'Você não tem permissão para esta ação.'],
  ]
  for (const [pattern, message] of known) {
    if (typeof pattern === 'string' ? raw.includes(pattern) : pattern.test(raw)) return message
  }
  // Mensagens de regra de negócio lançadas pelo banco já estão em português
  if (code === 'P0001' || code === '42501') return raw
  return raw || 'Ocorreu um erro inesperado.'
}
