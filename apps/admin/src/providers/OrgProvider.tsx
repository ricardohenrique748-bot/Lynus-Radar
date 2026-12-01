import { useQuery, useQueryClient } from '@tanstack/react-query'
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { getSupabase } from '@/lib/supabase'
import type { OrganizationRow, OrgRole } from '@/types/database'
import { useAuth } from './AuthProvider'

export interface Membership {
  role: OrgRole
  organization: OrganizationRow
}

interface OrgContextValue {
  memberships: Membership[]
  current: Membership | null
  loading: boolean
  error: unknown
  switchOrg(orgId: string): void
  refresh(): Promise<void>
  can(action: OrgAction): boolean
}

/** Permissões de interface. O banco (RLS) aplica as mesmas regras de forma autoritativa. */
export type OrgAction = 'manage_org' | 'manage_members' | 'write' | 'manage_finance' | 'delete_org'

const permissions: Record<OrgAction, OrgRole[]> = {
  manage_org: ['owner', 'admin'],
  manage_members: ['owner', 'admin'],
  write: ['owner', 'admin', 'manager', 'sales', 'designer'],
  manage_finance: ['owner', 'admin', 'manager'],
  delete_org: ['owner'],
}

const STORAGE_KEY = 'lynus.currentOrg'
const OrgContext = createContext<OrgContextValue | null>(null)

export function OrgProvider({ children }: { children: ReactNode }) {
  const supabase = getSupabase()
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [selectedId, setSelectedId] = useState<string | null>(() => localStorage.getItem(STORAGE_KEY))

  const query = useQuery({
    queryKey: ['memberships', user?.id],
    enabled: !!user,
    queryFn: async (): Promise<Membership[]> => {
      const { data, error } = await supabase
        .from('organization_members')
        .select('role, organization:organizations(*)')
        .eq('user_id', user!.id)
        .order('created_at')
      if (error) throw error
      return ((data ?? []) as unknown as Array<{ role: OrgRole; organization: OrganizationRow | null }>)
        .filter((m): m is Membership => m.organization !== null)
    },
  })

  const memberships = useMemo(() => query.data ?? [], [query.data])
  const current = memberships.find((m) => m.organization.id === selectedId) ?? memberships[0] ?? null

  useEffect(() => {
    if (current && current.organization.id !== selectedId) {
      setSelectedId(current.organization.id)
      localStorage.setItem(STORAGE_KEY, current.organization.id)
    }
  }, [current, selectedId])

  const switchOrg = useCallback(
    (orgId: string) => {
      setSelectedId(orgId)
      localStorage.setItem(STORAGE_KEY, orgId)
      // dados de outra organização não devem aparecer nem por um instante
      queryClient.removeQueries({ predicate: (q) => q.queryKey[0] === 'org' })
    },
    [queryClient],
  )

  const value = useMemo<OrgContextValue>(
    () => ({
      memberships,
      current,
      loading: query.isLoading,
      error: query.error,
      switchOrg,
      async refresh() {
        await query.refetch()
      },
      can(action) {
        return !!current && permissions[action].includes(current.role)
      },
    }),
    [memberships, current, query, switchOrg],
  )

  return <OrgContext.Provider value={value}>{children}</OrgContext.Provider>
}

export function useOrg(): OrgContextValue {
  const ctx = useContext(OrgContext)
  if (!ctx) throw new Error('useOrg deve ser usado dentro de <OrgProvider>')
  return ctx
}

/** Organização atual garantida (para páginas dentro de RequireOrg). */
export function useCurrentOrg(): Membership {
  const { current } = useOrg()
  if (!current) throw new Error('Nenhuma organização selecionada')
  return current
}

export const ROLE_LABELS: Record<OrgRole, string> = {
  owner: 'Proprietário',
  admin: 'Administrador',
  manager: 'Gestor',
  sales: 'Comercial',
  designer: 'Designer',
  viewer: 'Leitura',
}
