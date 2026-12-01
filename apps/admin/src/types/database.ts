/**
 * Tipos do banco usados pelo painel.
 *
 * `database.generated.ts` é gerado a partir do banco — não edite à mão:
 *   npx supabase gen types typescript --local > apps/admin/src/types/database.generated.ts
 * Este arquivo só dá nomes curtos aos tipos mais usados.
 */
import type { Database, Enums, Tables } from './database.generated'

export type { Database, Json, Tables, TablesInsert, TablesUpdate, Enums } from './database.generated'

export type OrgRole = Enums<'org_role'>
export type WebsiteStatus = Enums<'website_status'>
export type JobStatus = Enums<'job_status'>

export type ProfileRow = Tables<'profiles'>
export type OrganizationRow = Tables<'organizations'>
export type OrganizationMemberRow = Tables<'organization_members'>
export type OrganizationInvitationRow = Tables<'organization_invitations'>
export type NicheRow = Tables<'niches'>
export type RadarSearchRow = Tables<'radar_searches'>
export type CompanyRow = Tables<'companies'>
export type BusinessSourceRow = Tables<'business_sources'>

export type PublicFunctions = Database['public']['Functions']
