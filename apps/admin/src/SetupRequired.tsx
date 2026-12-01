import { Logo } from '@/components/layout/Logo'

/** Exibida quando o .env não foi configurado: evita uma tela em branco. */
export function SetupRequired({ issues }: { issues: string[] }) {
  return (
    <div className="grid min-h-dvh place-items-center px-6">
      <div className="w-full max-w-lg rounded-2xl border border-line bg-surface p-8">
        <Logo />
        <h1 className="mt-8 font-display text-xl font-semibold text-ink">Configuração necessária</h1>
        <p className="mt-2 text-sm text-ink-2">
          Conecte o painel ao seu projeto Supabase. Copie <code className="text-brand-strong">apps/admin/.env.example</code> para{' '}
          <code className="text-brand-strong">apps/admin/.env</code> e preencha:
        </p>
        <ul className="mt-4 space-y-1.5 text-sm text-danger">
          {issues.map((i) => <li key={i}>• {i}</li>)}
        </ul>
        <p className="mt-6 text-xs text-ink-3">Depois reinicie o servidor de desenvolvimento (npm run dev). Veja docs/SETUP.md.</p>
      </div>
    </div>
  )
}
