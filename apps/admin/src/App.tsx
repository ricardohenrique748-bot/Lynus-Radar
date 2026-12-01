import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router'
import { AppShell } from '@/components/layout/AppShell'
import { ForgotPasswordPage, LoginPage, ResetPasswordPage, SignupPage } from '@/features/auth/AuthPages'
import { AcceptInvitationPage } from '@/features/invitations/AcceptInvitationPage'
import { CreateOrganizationPage } from '@/features/onboarding/CreateOrganizationPage'
import { OrganizationSettingsPage } from '@/features/settings/OrganizationSettingsPage'
import { ProfileSettingsPage } from '@/features/settings/ProfileSettingsPage'
import { AuthProvider } from '@/providers/AuthProvider'
import { GuestOnly, RequireAuth, RequireOrg } from '@/routes/guards'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: true },
  },
})

const router = createBrowserRouter([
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
    lazy: () => import('@/features/sites/PublicPreviewPage').then((m) => ({ Component: m.PublicPreviewPage })),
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
                lazy: () => import('@/features/dashboard/DashboardPage').then((m) => ({ Component: m.DashboardPage })),
              },
              {
                path: '/radar',
                lazy: () => import('@/features/radar/RadarPage').then((m) => ({ Component: m.RadarPage })),
              },
              {
                path: '/empresas',
                lazy: () => import('@/features/companies/CompaniesPage').then((m) => ({ Component: m.CompaniesPage })),
              },
              {
                path: '/empresas/:id',
                lazy: () => import('@/features/companies/CompanyPage').then((m) => ({ Component: m.CompanyPage })),
              },
              {
                path: '/sites',
                lazy: () => import('@/features/sites/SitesPage').then((m) => ({ Component: m.SitesPage })),
              },
              {
                path: '/sites/:id',
                lazy: () => import('@/features/sites/SiteEditorPage').then((m) => ({ Component: m.SiteEditorPage })),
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
