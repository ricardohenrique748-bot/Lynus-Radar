import { clsx } from 'clsx'
import { Building2, ChevronsUpDown, LayoutDashboard, LayoutTemplate, LogOut, Menu, Plus, Radar, Settings, Store, UserRound, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { initials } from '@/lib/format'
import { useAuth } from '@/providers/AuthProvider'
import { ROLE_LABELS, useOrg } from '@/providers/OrgProvider'
import { Logo } from './Logo'

const NAV_GROUPS = [
  {
    title: 'Plataforma',
    items: [{ to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true }],
  },
  {
    title: 'Prospecção',
    items: [
      { to: '/radar', label: 'Radar', icon: Radar },
      { to: '/empresas', label: 'Empresas', icon: Store },
    ],
  },
  {
    title: 'Produção',
    items: [{ to: '/sites', label: 'Sites', icon: LayoutTemplate }],
  },
  {
    title: 'Configurações',
    items: [
      { to: '/configuracoes/organizacao', label: 'Organização', icon: Building2 },
      { to: '/configuracoes/perfil', label: 'Meu perfil', icon: UserRound },
    ],
  },
]

export function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  useEffect(() => setMobileOpen(false), [location.pathname])
  // o editor de site usa a largura toda da tela
  const fullBleed = /^\/sites\/[^/]+$/.test(location.pathname)

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[248px_1fr]">
      {/* Sidebar */}
      <aside
        className={clsx(
          'fixed inset-y-0 left-0 z-40 flex w-[248px] flex-col border-r border-line bg-surface transition-transform lg:sticky lg:top-0 lg:h-dvh lg:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-16 items-center justify-between px-5">
          <Logo />
          <button className="text-ink-3 lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Fechar menu">
            <X className="size-5" />
          </button>
        </div>
        <div className="px-3">
          <OrgSwitcher />
        </div>
        <nav className="mt-6 flex-1 space-y-5 overflow-y-auto px-3" aria-label="Principal">
          {NAV_GROUPS.map((group) => (
            <div key={group.title} className="space-y-0.5">
              <p className="px-3 pb-2 text-[10px] font-medium uppercase tracking-[0.14em] text-ink-3">{group.title}</p>
              {group.items.map(({ to, label, icon: Icon, ...rest }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={'end' in rest ? rest.end : false}
                  className={({ isActive }) =>
                    clsx(
                      'group flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                      isActive ? 'bg-brand-soft text-ink' : 'text-ink-2 hover:bg-surface-2 hover:text-ink',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon className={clsx('size-4', isActive ? 'text-brand-strong' : 'text-ink-3 group-hover:text-ink-2')} />
                      {label}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <UserMenu />
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={() => setMobileOpen(false)} aria-hidden />
      )}

      {/* Conteúdo */}
      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-line bg-canvas/85 px-4 backdrop-blur lg:hidden">
          <button onClick={() => setMobileOpen(true)} className="text-ink-2" aria-label="Abrir menu">
            <Menu className="size-5" />
          </button>
          <Logo compact />
        </header>
        <main className={fullBleed ? 'w-full' : 'mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6 lg:px-10 lg:py-10'}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}

function OrgSwitcher() {
  const { memberships, current, switchOrg } = useOrg()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (!current) return null
  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="listbox"
        className="flex w-full items-center gap-3 rounded-xl border border-line bg-surface-2 px-3 py-2.5 text-left transition-colors hover:border-line-strong"
      >
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand-soft font-display text-xs font-semibold text-brand-strong">
          {initials(current.organization.name)}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-ink">{current.organization.name}</span>
          <span className="block text-[11px] text-ink-3">{ROLE_LABELS[current.role]}</span>
        </span>
        <ChevronsUpDown className="size-4 text-ink-3" />
      </button>
      {open && (
        <div className="absolute inset-x-0 top-full z-50 mt-1.5 overflow-hidden rounded-xl border border-line-strong bg-surface-2 shadow-2xl animate-fade-up">
          <ul role="listbox" className="max-h-64 overflow-auto p-1">
            {memberships.map((m) => (
              <li key={m.organization.id}>
                <button
                  role="option"
                  aria-selected={m.organization.id === current.organization.id}
                  onClick={() => {
                    switchOrg(m.organization.id)
                    setOpen(false)
                  }}
                  className={clsx(
                    'flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm',
                    m.organization.id === current.organization.id ? 'bg-brand-soft text-ink' : 'text-ink-2 hover:bg-surface-3',
                  )}
                >
                  <span className="truncate">{m.organization.name}</span>
                  <span className="text-[11px] text-ink-3">{ROLE_LABELS[m.role]}</span>
                </button>
              </li>
            ))}
          </ul>
          <button
            onClick={() => {
              setOpen(false)
              navigate('/organizacao/nova')
            }}
            className="flex w-full items-center gap-2 border-t border-line px-4 py-2.5 text-sm text-ink-2 hover:bg-surface-3 hover:text-ink"
          >
            <Plus className="size-4" /> Nova organização
          </button>
        </div>
      )}
    </div>
  )
}

function UserMenu() {
  const { user, signOut } = useAuth()
  const name = (user?.user_metadata?.full_name as string | undefined) || user?.email || ''
  return (
    <div className="border-t border-line p-3">
      <div className="flex items-center gap-3 rounded-lg px-2 py-2">
        <span className="grid size-8 place-items-center rounded-full bg-surface-3 text-xs font-medium text-ink-2">
          {initials(name)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm text-ink">{name}</p>
          <p className="truncate text-[11px] text-ink-3">{user?.email}</p>
        </div>
        <NavLink to="/configuracoes/perfil" className="text-ink-3 hover:text-ink" aria-label="Configurações do perfil">
          <Settings className="size-4" />
        </NavLink>
        <button onClick={() => void signOut()} className="text-ink-3 hover:text-danger" aria-label="Sair">
          <LogOut className="size-4" />
        </button>
      </div>
    </div>
  )
}
