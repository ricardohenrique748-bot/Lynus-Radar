/**
 * Tipos do banco usados pelo painel.
 *
 * Escritos à mão a partir de supabase/migrations para a Etapa 2. Quando o
 * projeto Supabase estiver criado, substitua por tipos gerados:
 *   npx supabase gen types typescript --project-id <id> > apps/admin/src/types/database.ts
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type OrgRole = 'owner' | 'admin' | 'manager' | 'sales' | 'designer' | 'viewer'

type Table<Row, Insert = Partial<Row>, Update = Partial<Row>> = {
  Row: Row
  Insert: Insert
  Update: Update
  Relationships: []
}

export type ProfileRow = {
  id: string
  full_name: string | null
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export type OrganizationRow = {
  id: string
  name: string
  slug: string
  settings: Json
  created_by: string | null
  created_at: string
  updated_at: string
}

export type OrganizationMemberRow = {
  organization_id: string
  user_id: string
  role: OrgRole
  created_at: string
}

export type OrganizationInvitationRow = {
  id: string
  organization_id: string
  email: string
  role: OrgRole
  token: string
  invited_by: string | null
  expires_at: string
  accepted_at: string | null
  accepted_by: string | null
  created_at: string
}

export type Database = {
  public: {
    Tables: {
      profiles: Table<ProfileRow, Pick<ProfileRow, 'id'> & Partial<ProfileRow>, Partial<Pick<ProfileRow, 'full_name' | 'avatar_url'>>>
      organizations: Table<OrganizationRow, never, Partial<Pick<OrganizationRow, 'name' | 'settings'>>>
      organization_members: Table<OrganizationMemberRow, never, Partial<Pick<OrganizationMemberRow, 'role'>>>
      organization_invitations: Table<
        OrganizationInvitationRow,
        Pick<OrganizationInvitationRow, 'organization_id' | 'email' | 'role' | 'invited_by'>,
        never
      >
    }
    Views: { [_ in never]: never }
    Functions: {
      create_organization: { Args: { p_name: string; p_slug: string }; Returns: OrganizationRow }
      accept_invitation: { Args: { p_token: string }; Returns: string }
      get_invitation_preview: {
        Args: { p_token: string }
        Returns: Array<{ organization_name: string; email: string; role: OrgRole; expired: boolean; accepted: boolean }>
      }
      dashboard_metrics: { Args: { p_org: string; p_months?: number }; Returns: Json }
    }
    Enums: { org_role: OrgRole }
    CompositeTypes: { [_ in never]: never }
  }
}
