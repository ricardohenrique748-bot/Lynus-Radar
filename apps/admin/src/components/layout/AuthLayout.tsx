import type { ReactNode } from 'react'
import { Logo } from './Logo'

export function AuthLayout({ title, subtitle, children }: { title: string; subtitle?: ReactNode; children: ReactNode }) {
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-canvas px-4 py-12 sm:px-6">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 24%, rgba(31,174,91,.14), transparent 48%), linear-gradient(rgba(255,255,255,.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.025) 1px, transparent 1px)',
          backgroundSize: 'auto, 48px 48px, 48px 48px',
        }}
      />

      <main className="relative z-10 w-full max-w-[420px] animate-fade-up">
        <div className="mb-8 flex justify-center">
          <Logo size="lg" />
        </div>

        <div className="rounded-2xl border border-line bg-surface p-7 shadow-2xl sm:p-8">
          <div className="text-center">
            <h1 className="font-display text-2xl font-semibold text-ink">{title}</h1>
            {subtitle && <p className="mt-1.5 text-sm text-ink-2">{subtitle}</p>}
          </div>
          <div className="mt-7">{children}</div>
        </div>

        <p className="mt-6 text-center text-xs text-ink-3">© {new Date().getFullYear()} Lynus Tech</p>
      </main>
    </div>
  )
}
