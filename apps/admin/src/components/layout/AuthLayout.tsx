import type { ReactNode } from 'react'
import { Logo } from './Logo'

export function AuthLayout({ title, subtitle, children }: { title: string; subtitle?: ReactNode; children: ReactNode }) {
  return (
    <div className="relative grid min-h-dvh lg:grid-cols-[1fr_minmax(440px,520px)]">
      <aside className="relative hidden overflow-hidden border-r border-line bg-surface lg:block">
        <div
          aria-hidden
          className="absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              'radial-gradient(circle at 30% 40%, rgba(31,174,91,.18), transparent 45%), linear-gradient(rgba(255,255,255,.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.03) 1px, transparent 1px)',
            backgroundSize: 'auto, 48px 48px, 48px 48px',
          }}
        />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Logo />
          <div className="max-w-md">
            <p className="font-display text-3xl leading-tight font-semibold text-ink">
              Encontre empresas, pesquise dados reais e transforme presença digital em contratos.
            </p>
            <ul className="mt-8 space-y-3 text-sm text-ink-2">
              <li className="flex gap-3"><span className="mt-2 size-1.5 rounded-full bg-brand" />Radar de oportunidades por região e nicho</li>
              <li className="flex gap-3"><span className="mt-2 size-1.5 rounded-full bg-brand" />Dossiês com origem e confiabilidade de cada dado</li>
              <li className="flex gap-3"><span className="mt-2 size-1.5 rounded-full bg-brand" />Sites gerados com IA, revisados antes de publicar</li>
            </ul>
          </div>
          <p className="text-xs text-ink-3">© {new Date().getFullYear()} Lynus Tech</p>
        </div>
      </aside>
      <main className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm animate-fade-up">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <h1 className="font-display text-2xl font-semibold text-ink">{title}</h1>
          {subtitle && <p className="mt-1.5 text-sm text-ink-2">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  )
}
