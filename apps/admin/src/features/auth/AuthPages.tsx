import { Eye, EyeOff } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { z } from 'zod'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { Alert, Button, Field, Input } from '@/components/ui'
import { googleAuthEnabled } from '@/lib/env'
import { toUserMessage } from '@/lib/errors'
import { getRememberPreference, setRememberPreference } from '@/lib/supabase'
import { useAuth } from '@/providers/AuthProvider'
import { safeNext } from '@/routes/guards'

const SAVED_EMAIL_KEY = 'lynus.auth.saved_email'

/** Solicita ao gerenciador de senhas nativo do navegador (Chrome/Edge) que ofereça salvar a credencial. */
async function offerBrowserSavePassword(email: string, password: string) {
  try {
    const w = window as unknown as {
      PasswordCredential?: new (data: { id: string; password: string; name?: string }) => Credential
    }
    if (w.PasswordCredential && navigator.credentials?.store) {
      await navigator.credentials.store(new w.PasswordCredential({ id: email, password, name: email }))
    }
  } catch {
    // navegadores sem Credential Management API usam o autocomplete nativo do <form>
  }
}

const emailSchema = z.email('Informe um e-mail válido')
const passwordSchema = z
  .string()
  .min(8, 'Mínimo de 8 caracteres')
  .max(72, 'Máximo de 72 caracteres')
  .regex(/[A-Za-z]/, 'Inclua ao menos uma letra')
  .regex(/\d/, 'Inclua ao menos um número')

type Errors = Partial<Record<string, string>>

function fieldErrors(error: z.ZodError): Errors {
  const out: Errors = {}
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? 'form')
    out[key] ??= issue.message
  }
  return out
}

/* ------------------------------------------------------------------ Google */
function GoogleButton({ next, onError }: { next: string; onError(message: string): void }) {
  const { signInWithGoogle } = useAuth()
  const [busy, setBusy] = useState(false)
  if (!googleAuthEnabled) return null
  return (
    <>
      <Button
        variant="secondary"
        size="lg"
        className="w-full"
        loading={busy}
        icon={<GoogleIcon />}
        onClick={async () => {
          setBusy(true)
          try {
            await signInWithGoogle(next)
          } catch (err) {
            onError(toUserMessage(err))
            setBusy(false)
          }
        }}
      >
        Continuar com Google
      </Button>
      <div className="flex items-center gap-3 text-[11px] uppercase tracking-wider text-ink-3">
        <span className="h-px flex-1 bg-line" /> ou <span className="h-px flex-1 bg-line" />
      </div>
    </>
  )
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
      <path fill="#EA4335" d="M12 10.2v3.9h5.4c-.2 1.3-1.6 3.8-5.4 3.8-3.3 0-5.9-2.7-5.9-6s2.7-6 5.9-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.4 14.6 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z" />
    </svg>
  )
}

/* ------------------------------------------------------------------ Entrar */
export function LoginPage() {
  const { signIn } = useAuth()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [remember, setRemember] = useState<boolean>(() => getRememberPreference())
  const [email, setEmail] = useState<string>(() =>
    typeof window !== 'undefined' && getRememberPreference() ? (window.localStorage.getItem(SAVED_EMAIL_KEY) ?? '') : '',
  )
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const next = safeNext(params.get('next'))

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const parsed = z.object({ email: emailSchema, password: z.string().min(1, 'Informe a senha') }).safeParse({ email, password })
    if (!parsed.success) return setErrors(fieldErrors(parsed.error))
    setErrors({})
    setFormError(null)
    setBusy(true)
    try {
      setRememberPreference(remember)
      if (remember) window.localStorage.setItem(SAVED_EMAIL_KEY, parsed.data.email)
      else window.localStorage.removeItem(SAVED_EMAIL_KEY)

      const { mustChangePassword } = await signIn(parsed.data.email, parsed.data.password)
      if (mustChangePassword) {
        const to = next !== '/' ? `/redefinir-senha?next=${encodeURIComponent(next)}` : '/redefinir-senha'
        navigate(to, { replace: true })
        return
      }
      if (remember) void offerBrowserSavePassword(parsed.data.email, parsed.data.password)
      navigate(next, { replace: true })
    } catch (err) {
      setFormError(toUserMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const signupLink = `/cadastro${next !== '/' ? `?next=${encodeURIComponent(next)}` : ''}`
  return (
    <AuthLayout title="Entrar" subtitle="Acesse o painel da sua organização.">
      <form onSubmit={onSubmit} method="post" autoComplete="on" className="space-y-4" noValidate>
        {formError && <Alert>{formError}</Alert>}
        <GoogleButton next={next} onError={setFormError} />
        <Field label="E-mail" error={errors.email}>
          {(id, d) => (
            <Input
              id={id}
              name="username"
              aria-describedby={d}
              aria-invalid={!!errors.email}
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoFocus={!email}
            />
          )}
        </Field>
        <Field label="Senha" error={errors.password}>
          {(id, d) => (
            <div className="relative">
              <Input
                id={id}
                name="password"
                aria-describedby={d}
                aria-invalid={!!errors.password}
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-ink-3 hover:text-ink-2"
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          )}
        </Field>
        <div className="flex items-center justify-between gap-2">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-ink-2 select-none">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="size-3.5 rounded border-line-strong accent-brand"
            />
            Lembrar login e manter conectado
          </label>
          <Link to="/esqueci-senha" className="text-xs text-ink-2 hover:text-brand-strong">Esqueci minha senha</Link>
        </div>
        <Button type="submit" size="lg" className="w-full" loading={busy}>Entrar</Button>
        <p className="text-center text-sm text-ink-3">
          Não tem conta? <Link to={signupLink} className="text-brand-strong hover:underline">Criar conta</Link>
        </p>
      </form>
    </AuthLayout>
  )
}

/* ------------------------------------------------------------------ Cadastro */
export function SignupPage() {
  const { signUp } = useAuth()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const next = safeNext(params.get('next'))
  const [form, setForm] = useState({ fullName: '', email: '', password: '' })
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const parsed = z
      .object({
        fullName: z.string().trim().min(2, 'Informe seu nome').max(120),
        email: emailSchema,
        password: passwordSchema,
      })
      .safeParse(form)
    if (!parsed.success) return setErrors(fieldErrors(parsed.error))
    setErrors({})
    setFormError(null)
    setBusy(true)
    try {
      const { needsConfirmation, alreadyRegistered } = await signUp(parsed.data.email, parsed.data.password, parsed.data.fullName, next)
      if (alreadyRegistered) setFormError('Este e-mail já tem uma conta. Use “Entrar” com a sua senha.')
      else if (needsConfirmation) setSentTo(parsed.data.email)
      else navigate(next, { replace: true })
    } catch (err) {
      setFormError(toUserMessage(err))
    } finally {
      setBusy(false)
    }
  }

  if (sentTo) {
    return (
      <AuthLayout title="Confirme seu e-mail">
        <Alert tone="success">
          Enviamos um link de confirmação para <strong>{sentTo}</strong>. Abra o e-mail para ativar sua conta.
        </Alert>
        <p className="mt-6 text-sm text-ink-3">
          Já confirmou? <Link to={`/entrar?next=${encodeURIComponent(next)}`} className="text-brand-strong hover:underline">Entrar</Link>
        </p>
      </AuthLayout>
    )
  }

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value })
  return (
    <AuthLayout title="Criar conta" subtitle="Comece a prospectar com dados confiáveis.">
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {formError && <Alert>{formError}</Alert>}
        <GoogleButton next={next} onError={setFormError} />
        <Field label="Nome completo" error={errors.fullName}>
          {(id, d) => <Input id={id} aria-describedby={d} aria-invalid={!!errors.fullName} autoComplete="name" value={form.fullName} onChange={set('fullName')} autoFocus />}
        </Field>
        <Field label="E-mail" error={errors.email}>
          {(id, d) => <Input id={id} aria-describedby={d} aria-invalid={!!errors.email} type="email" autoComplete="email" value={form.email} onChange={set('email')} />}
        </Field>
        <Field label="Senha" error={errors.password} hint="Mínimo de 8 caracteres, com letras e números.">
          {(id, d) => <Input id={id} aria-describedby={d} aria-invalid={!!errors.password} type="password" autoComplete="new-password" value={form.password} onChange={set('password')} />}
        </Field>
        <Button type="submit" size="lg" className="w-full" loading={busy}>Criar conta</Button>
        <p className="text-center text-sm text-ink-3">
          Já tem conta? <Link to={`/entrar${next !== '/' ? `?next=${encodeURIComponent(next)}` : ''}`} className="text-brand-strong hover:underline">Entrar</Link>
        </p>
      </form>
    </AuthLayout>
  )
}

/* ------------------------------------------------------------------ Esqueci a senha */
export function ForgotPasswordPage() {
  const { sendPasswordReset } = useAuth()
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const parsed = emailSchema.safeParse(email)
    if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? 'E-mail inválido')
    setError(null)
    setBusy(true)
    try {
      await sendPasswordReset(parsed.data)
      setSent(true)
    } catch (err) {
      setError(toUserMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout title="Redefinir senha" subtitle="Enviaremos um link para criar uma nova senha.">
      {sent ? (
        <Alert tone="success">Se existir uma conta com este e-mail, você receberá o link em instantes.</Alert>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          {error && <Alert>{error}</Alert>}
          <Field label="E-mail">
            {(id) => <Input id={id} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />}
          </Field>
          <Button type="submit" size="lg" className="w-full" loading={busy}>Enviar link</Button>
        </form>
      )}
      <p className="mt-6 text-center text-sm text-ink-3">
        <Link to="/entrar" className="text-brand-strong hover:underline">Voltar para o login</Link>
      </p>
    </AuthLayout>
  )
}

/* ------------------------------------------------------------------ Nova senha (link do e-mail ou 1º acesso) */
export function ResetPasswordPage() {
  const { updatePassword, signOut, user, loading, mustChangePassword } = useAuth()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const next = safeNext(params.get('next'))

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const parsed = passwordSchema.safeParse(password)
    if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? 'Senha inválida')
    if (password !== confirm) return setError('As senhas não conferem')
    setError(null)
    setBusy(true)
    try {
      await updatePassword(parsed.data)
      if (user?.email && getRememberPreference()) {
        void offerBrowserSavePassword(user.email, parsed.data)
      }
      navigate(next, { replace: true })
    } catch (err) {
      setError(toUserMessage(err))
    } finally {
      setBusy(false)
    }
  }

  if (!loading && !user) {
    return (
      <AuthLayout title="Link inválido">
        <Alert>O link de redefinição expirou ou já foi usado. Solicite um novo.</Alert>
        <p className="mt-6 text-sm"><Link to="/esqueci-senha" className="text-brand-strong hover:underline">Solicitar novo link</Link></p>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title={mustChangePassword ? 'Defina sua nova senha' : 'Crie uma nova senha'}
      subtitle={
        mustChangePassword
          ? 'Você entrou com uma senha temporária. Crie uma nova senha pessoal para continuar.'
          : undefined
      }
    >
      <form onSubmit={onSubmit} method="post" autoComplete="on" className="space-y-4" noValidate>
        {error && <Alert>{error}</Alert>}
        {user?.email && (
          <input type="email" name="username" autoComplete="username" value={user.email} readOnly className="hidden" aria-hidden />
        )}
        <Field label="Nova senha" hint="Mínimo de 8 caracteres, com letras e números.">
          {(id, d) => (
            <div className="relative">
              <Input
                id={id}
                name="new-password"
                aria-describedby={d}
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pr-10"
                autoFocus
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-ink-3 hover:text-ink-2"
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          )}
        </Field>
        <Field label="Confirmar senha">
          {(id) => (
            <Input
              id={id}
              name="confirm-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          )}
        </Field>
        <Button type="submit" size="lg" className="w-full" loading={busy}>
          Salvar nova senha e entrar
        </Button>
        {mustChangePassword && (
          <p className="text-center text-xs text-ink-3">
            Conectado como <span className="text-ink-2">{user?.email}</span> ·{' '}
            <button
              type="button"
              onClick={() => void signOut().then(() => navigate('/entrar', { replace: true }))}
              className="text-brand-strong hover:underline"
            >
              Sair
            </button>
          </p>
        )}
      </form>
    </AuthLayout>
  )
}
