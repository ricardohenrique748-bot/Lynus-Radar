import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createBrowserRouter, Navigate, RouterProvider, useRouteError } from 'react-router'
import { AppShell } from '@/components/layout/AppShell'
import { Logo } from '@/components/layout/Logo'
import { Button } from '@/components/ui'
import { ForgotPasswordPage, LoginPage, ResetPasswordPage, SignupPage } from '@/features/auth/AuthPages'
import { AcceptInvitationPage } from '@/features/invitations/AcceptInvitationPage'
import { CreateOrganizationPage } from '@/features/onboarding/CreateOrganizationPage'
import { OrganizationSettingsPage } from '@/features/settings/OrganizationSettingsPage'
import { ProfileSettingsPage } from '@/features/settings/ProfileSettingsPage'
import { isChunkLoadError, lazyRoute } from '@/lib/chunkReload'
import { AuthProvider } from '@/providers/AuthProvider'
import { GuestOnly, RequireAuth, RequireOrg } from '@/routes/guards'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: true },
  },
})

function RouteErrorFallback() {
  const err = useRouteError()
  const staleChunk = isChunkLoadError(err)
  const detail =
    err instanceof Error
      ? err.message
      : typeof err === 'object' && err !== null && 'statusText' in err
        ? String((err as { statusText: unknown }).statusText)
        : err
          ? String(err)
          : ''
  if (typeof console !== 'undefined') console.error('[Lynus Radar] Erro na rota:', err)
  return (
    <div className="grid min-h-dvh place-items-center bg-canvas px-6 py-12">
      <div className="w-full max-w-md space-y-5 rounded-2xl border border-line bg-surface p-6 text-center shadow-2xl">
        <div className="flex justify-center">
          <Logo />
        </div>
        <div className="space-y-2">
          <h1 className="font-display text-xl font-semibold text-ink">
            {staleChunk ? 'Nova versão disponível' : 'Não foi possível carregar esta página'}
          </h1>
          <p className="text-sm text-ink-3">
            {staleChunk
              ? 'O painel foi atualizado enquanto esta aba estava aberta. Recarregue para continuar normalmente.'
              : 'Verifique sua conexão com a internet e tente recarregar a página.'}
          </p>
          {detail && !staleChunk && (
            <p className="mt-2 break-words rounded-lg border border-line bg-surface-2 px-3 py-2 font-mono text-[11px] text-danger">
              {detail.slice(0, 280)}
            </p>
          )}
        </div>
        <Button size="lg" className="w-full" onClick={() => window.location.reload()}>
          Recarregar página
        </Button>
      </div>
    </div>
  )
}

const router = createBrowserRouter([
  {
    errorElement: <RouteErrorFallback />,
    children: [
      {
        element: <GuestOnly />,
        children: [
          { path: '/entrar', element: <LoginPage /> },
          { path: '/cadastro', element: <SignupPage /> },
          { path: '/esqueci-senha', element: <ForgotPasswordPage /> },
        ],
      },
      { path: '/redefinir-senha', element: <ResetPasswordPage /> },
      { path: '/convite/:token', element: <AcceptInvitationPage /> },
      {
        path: '/p/:slug',
        lazy: lazyRoute(() => import('@/features/sites/PublicPreviewPage').then((m) => ({ Component: m.PublicPreviewPage }))),
      },
      {
        element: <RequireAuth />,
        children: [
          { path: '/organizacao/nova', element: <CreateOrganizationPage /> },
          {
            element: <RequireOrg />,
            children: [
              {
                element: <AppShell />,
                children: [
                  {
                    path: '/',
                    lazy: lazyRoute(() => import('@/features/dashboard/DashboardPage').then((m) => ({ Component: m.DashboardPage }))),
                  },
                  {
                    path: '/radar',
                    lazy: lazyRoute(() => import('@/features/radar/RadarPage').then((m) => ({ Component: m.RadarPage }))),
                  },
                  {
                    path: '/empresas',
                    lazy: lazyRoute(() => import('@/features/companies/CompaniesPage').then((m) => ({ Component: m.CompaniesPage }))),
                  },
                  {
                    path: '/empresas/:id',
                    lazy: lazyRoute(() => import('@/features/companies/CompanyPage').then((m) => ({ Component: m.CompanyPage }))),
                  },
                  {
                    path: '/sites',
                    lazy: lazyRoute(() => import('@/features/sites/SitesPage').then((m) => ({ Component: m.SitesPage }))),
                  },
                  {
                    path: '/sites/:id',
                    lazy: lazyRoute(() => import('@/features/sites/SiteEditorPage').then((m) => ({ Component: m.SiteEditorPage }))),
                  },
                  { path: '/configuracoes/organizacao', element: <OrganizationSettingsPage /> },
                  { path: '/configuracoes/perfil', element: <ProfileSettingsPage /> },
                ],
              },
            ],
          },
        ],
      },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </QueryClientProvider>
  )
}
