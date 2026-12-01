
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "ai_usage": {
                  Row: {
                    "company_id": string | null,"cost_usd": number,"created_at": string,"created_by": string | null,"feature": string,"id": string,"input_tokens": number,"model": string,"organization_id": string,"output_tokens": number,"provider": string,"site_id": string | null,"units": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "company_id"?: string | null,"cost_usd"?: number,"created_at"?: string,"created_by"?: string | null,"feature": string,"id"?: string,"input_tokens"?: number,"model": string,"organization_id": string,"output_tokens"?: number,"provider": string,"site_id"?: string | null,"units"?: number,"updated_at"?: string
                  }
                  Update: {
                    "company_id"?: string | null,"cost_usd"?: number,"created_at"?: string,"created_by"?: string | null,"feature"?: string,"id"?: string,"input_tokens"?: number,"model"?: string,"organization_id"?: string,"output_tokens"?: number,"provider"?: string,"site_id"?: string | null,"units"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "ai_usage_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "companies"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ai_usage_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ai_usage_site_id_fkey"
      columns: ["site_id"]
isOneToOne: false
      referencedRelation: "generated_sites"
      referencedColumns: ["id"]
    }
                  ]
                },"audit_logs": {
                  Row: {
                    "action": string,"actor_id": string | null,"created_at": string,"id": number,"new_data": Json | null,"old_data": Json | null,"organization_id": string | null,"record_id": string | null,"table_name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "action": string,"actor_id"?: string | null,"created_at"?: string,"id"?: never,"new_data"?: Json | null,"old_data"?: Json | null,"organization_id"?: string | null,"record_id"?: string | null,"table_name": string
                  }
                  Update: {
                    "action"?: string,"actor_id"?: string | null,"created_at"?: string,"id"?: never,"new_data"?: Json | null,"old_data"?: Json | null,"organization_id"?: string | null,"record_id"?: string | null,"table_name"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "audit_logs_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"business_facts": {
                  Row: {
                    "collected_at": string,"company_id": string,"confidence": Database["public"]['Enums']["data_confidence"],"created_at": string,"field_key": string,"id": string,"notes": string | null,"organization_id": string,"research_id": string | null,"source_id": string | null,"updated_at": string,"value": NonNullable<Json>,"verified_at": string | null,"verified_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "collected_at"?: string,"company_id": string,"confidence"?: Database["public"]['Enums']["data_confidence"],"created_at"?: string,"field_key": string,"id"?: string,"notes"?: string | null,"organization_id": string,"research_id"?: string | null,"source_id"?: string | null,"updated_at"?: string,"value": NonNullable<Json>,"verified_at"?: string | null,"verified_by"?: string | null
                  }
                  Update: {
                    "collected_at"?: string,"company_id"?: string,"confidence"?: Database["public"]['Enums']["data_confidence"],"created_at"?: string,"field_key"?: string,"id"?: string,"notes"?: string | null,"organization_id"?: string,"research_id"?: string | null,"source_id"?: string | null,"updated_at"?: string,"value"?: NonNullable<Json>,"verified_at"?: string | null,"verified_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "business_facts_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "companies"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "business_facts_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "business_facts_research_id_fkey"
      columns: ["research_id"]
isOneToOne: false
      referencedRelation: "business_research"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "business_facts_source_id_fkey"
      columns: ["source_id"]
isOneToOne: false
      referencedRelation: "business_sources"
      referencedColumns: ["id"]
    }
                  ]
                },"business_research": {
                  Row: {
                    "company_id": string,"completed_at": string | null,"created_at": string,"created_by": string | null,"error": string | null,"id": string,"organization_id": string,"started_at": string | null,"status": Database["public"]['Enums']["job_status"],"summary": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "company_id": string,"completed_at"?: string | null,"created_at"?: string,"created_by"?: string | null,"error"?: string | null,"id"?: string,"organization_id": string,"started_at"?: string | null,"status"?: Database["public"]['Enums']["job_status"],"summary"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "company_id"?: string,"completed_at"?: string | null,"created_at"?: string,"created_by"?: string | null,"error"?: string | null,"id"?: string,"organization_id"?: string,"started_at"?: string | null,"status"?: Database["public"]['Enums']["job_status"],"summary"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "business_research_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "companies"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "business_research_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"business_sources": {
                  Row: {
                    "company_id": string,"created_at": string,"excerpt": string | null,"fetched_at": string,"http_status": number | null,"id": string,"organization_id": string,"research_id": string | null,"source_type": Database["public"]['Enums']["source_type"],"title": string | null,"updated_at": string,"url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "company_id": string,"created_at"?: string,"excerpt"?: string | null,"fetched_at"?: string,"http_status"?: number | null,"id"?: string,"organization_id": string,"research_id"?: string | null,"source_type": Database["public"]['Enums']["source_type"],"title"?: string | null,"updated_at"?: string,"url"?: string | null
                  }
                  Update: {
                    "company_id"?: string,"created_at"?: string,"excerpt"?: string | null,"fetched_at"?: string,"http_status"?: number | null,"id"?: string,"organization_id"?: string,"research_id"?: string | null,"source_type"?: Database["public"]['Enums']["source_type"],"title"?: string | null,"updated_at"?: string,"url"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "business_sources_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "companies"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "business_sources_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "business_sources_research_id_fkey"
      columns: ["research_id"]
isOneToOne: false
      referencedRelation: "business_research"
      referencedColumns: ["id"]
    }
                  ]
                },"campaigns": {
                  Row: {
                    "channel": Database["public"]['Enums']["message_channel"],"created_at": string,"created_by": string | null,"daily_limit": number,"id": string,"name": string,"organization_id": string,"status": Database["public"]['Enums']["campaign_status"],"template": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "channel": Database["public"]['Enums']["message_channel"],"created_at"?: string,"created_by"?: string | null,"daily_limit"?: number,"id"?: string,"name": string,"organization_id": string,"status"?: Database["public"]['Enums']["campaign_status"],"template"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "channel"?: Database["public"]['Enums']["message_channel"],"created_at"?: string,"created_by"?: string | null,"daily_limit"?: number,"id"?: string,"name"?: string,"organization_id"?: string,"status"?: Database["public"]['Enums']["campaign_status"],"template"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "campaigns_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"companies": {
                  Row: {
                    "business_status": string | null,"city": string | null,"country": string,"created_at": string,"created_by": string | null,"dedupe_key": string,"digital_presence_score": number | null,"document": string | null,"email": string | null,"facebook_url": string | null,"google_maps_url": string | null,"google_place_id": string | null,"google_primary_type": string | null,"google_rating": number | null,"google_reviews_count": number | null,"id": string,"instagram_url": string | null,"latitude": number | null,"legal_name": string | null,"longitude": number | null,"name": string,"neighborhood": string | null,"niche_id": string | null,"number": string | null,"opportunity_score": number | null,"organization_id": string,"phone": string | null,"places_refreshed_at": string | null,"postal_code": string | null,"radar_search_id": string | null,"state": string | null,"street": string | null,"updated_at": string,"website_checked_at": string | null,"website_status": Database["public"]['Enums']["website_status"],"website_url": string | null,"whatsapp": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "business_status"?: string | null,"city"?: string | null,"country"?: string,"created_at"?: string,"created_by"?: string | null,"dedupe_key": string,"digital_presence_score"?: number | null,"document"?: string | null,"email"?: string | null,"facebook_url"?: string | null,"google_maps_url"?: string | null,"google_place_id"?: string | null,"google_primary_type"?: string | null,"google_rating"?: number | null,"google_reviews_count"?: number | null,"id"?: string,"instagram_url"?: string | null,"latitude"?: number | null,"legal_name"?: string | null,"longitude"?: number | null,"name": string,"neighborhood"?: string | null,"niche_id"?: string | null,"number"?: string | null,"opportunity_score"?: number | null,"organization_id": string,"phone"?: string | null,"places_refreshed_at"?: string | null,"postal_code"?: string | null,"radar_search_id"?: string | null,"state"?: string | null,"street"?: string | null,"updated_at"?: string,"website_checked_at"?: string | null,"website_status"?: Database["public"]['Enums']["website_status"],"website_url"?: string | null,"whatsapp"?: string | null
                  }
                  Update: {
                    "business_status"?: string | null,"city"?: string | null,"country"?: string,"created_at"?: string,"created_by"?: string | null,"dedupe_key"?: string,"digital_presence_score"?: number | null,"document"?: string | null,"email"?: string | null,"facebook_url"?: string | null,"google_maps_url"?: string | null,"google_place_id"?: string | null,"google_primary_type"?: string | null,"google_rating"?: number | null,"google_reviews_count"?: number | null,"id"?: string,"instagram_url"?: string | null,"latitude"?: number | null,"legal_name"?: string | null,"longitude"?: number | null,"name"?: string,"neighborhood"?: string | null,"niche_id"?: string | null,"number"?: string | null,"opportunity_score"?: number | null,"organization_id"?: string,"phone"?: string | null,"places_refreshed_at"?: string | null,"postal_code"?: string | null,"radar_search_id"?: string | null,"state"?: string | null,"street"?: string | null,"updated_at"?: string,"website_checked_at"?: string | null,"website_status"?: Database["public"]['Enums']["website_status"],"website_url"?: string | null,"whatsapp"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "companies_niche_id_fkey"
      columns: ["niche_id"]
isOneToOne: false
      referencedRelation: "niches"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "companies_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "companies_radar_search_id_fkey"
      columns: ["radar_search_id"]
isOneToOne: false
      referencedRelation: "radar_searches"
      referencedColumns: ["id"]
    }
                  ]
                },"contact_opt_outs": {
                  Row: {
                    "channel": Database["public"]['Enums']["message_channel"],"contact_value": string,"created_at": string,"id": string,"organization_id": string,"reason": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "channel": Database["public"]['Enums']["message_channel"],"contact_value": string,"created_at"?: string,"id"?: string,"organization_id": string,"reason"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "channel"?: Database["public"]['Enums']["message_channel"],"contact_value"?: string,"created_at"?: string,"id"?: string,"organization_id"?: string,"reason"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "contact_opt_outs_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"contracts": {
                  Row: {
                    "created_at": string,"customer_id": string,"ends_on": string | null,"file_path": string | null,"id": string,"organization_id": string,"proposal_id": string | null,"signed_at": string | null,"starts_on": string | null,"status": Database["public"]['Enums']["contract_status"],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"customer_id": string,"ends_on"?: string | null,"file_path"?: string | null,"id"?: string,"organization_id": string,"proposal_id"?: string | null,"signed_at"?: string | null,"starts_on"?: string | null,"status"?: Database["public"]['Enums']["contract_status"],"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"customer_id"?: string,"ends_on"?: string | null,"file_path"?: string | null,"id"?: string,"organization_id"?: string,"proposal_id"?: string | null,"signed_at"?: string | null,"starts_on"?: string | null,"status"?: Database["public"]['Enums']["contract_status"],"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "contracts_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "customers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "contracts_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "contracts_proposal_id_fkey"
      columns: ["proposal_id"]
isOneToOne: false
      referencedRelation: "proposals"
      referencedColumns: ["id"]
    }
                  ]
                },"conversations": {
                  Row: {
                    "channel": Database["public"]['Enums']["message_channel"],"company_id": string | null,"contact_value": string,"created_at": string,"external_thread_id": string | null,"id": string,"last_message_at": string | null,"lead_id": string | null,"organization_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "channel": Database["public"]['Enums']["message_channel"],"company_id"?: string | null,"contact_value": string,"created_at"?: string,"external_thread_id"?: string | null,"id"?: string,"last_message_at"?: string | null,"lead_id"?: string | null,"organization_id": string,"updated_at"?: string
                  }
                  Update: {
                    "channel"?: Database["public"]['Enums']["message_channel"],"company_id"?: string | null,"contact_value"?: string,"created_at"?: string,"external_thread_id"?: string | null,"id"?: string,"last_message_at"?: string | null,"lead_id"?: string | null,"organization_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "conversations_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "companies"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "conversations_lead_id_fkey"
      columns: ["lead_id"]
isOneToOne: false
      referencedRelation: "leads"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "conversations_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"customers": {
                  Row: {
                    "billing_address": NonNullable<Json>,"company_id": string | null,"created_at": string,"document": string | null,"email": string | null,"external_billing_id": string | null,"id": string,"lead_id": string | null,"name": string,"organization_id": string,"phone": string | null,"status": Database["public"]['Enums']["customer_status"],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "billing_address"?: NonNullable<Json>,"company_id"?: string | null,"created_at"?: string,"document"?: string | null,"email"?: string | null,"external_billing_id"?: string | null,"id"?: string,"lead_id"?: string | null,"name": string,"organization_id": string,"phone"?: string | null,"status"?: Database["public"]['Enums']["customer_status"],"updated_at"?: string
                  }
                  Update: {
                    "billing_address"?: NonNullable<Json>,"company_id"?: string | null,"created_at"?: string,"document"?: string | null,"email"?: string | null,"external_billing_id"?: string | null,"id"?: string,"lead_id"?: string | null,"name"?: string,"organization_id"?: string,"phone"?: string | null,"status"?: Database["public"]['Enums']["customer_status"],"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "customers_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "companies"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "customers_lead_id_fkey"
      columns: ["lead_id"]
isOneToOne: false
      referencedRelation: "leads"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "customers_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"deployments": {
                  Row: {
                    "created_at": string,"created_by": string | null,"error": string | null,"finished_at": string | null,"id": string,"organization_id": string,"site_id": string,"started_at": string | null,"status": Database["public"]['Enums']["deployment_status"],"storage_prefix": string | null,"updated_at": string,"url": string | null,"version_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"error"?: string | null,"finished_at"?: string | null,"id"?: string,"organization_id": string,"site_id": string,"started_at"?: string | null,"status"?: Database["public"]['Enums']["deployment_status"],"storage_prefix"?: string | null,"updated_at"?: string,"url"?: string | null,"version_id"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"error"?: string | null,"finished_at"?: string | null,"id"?: string,"organization_id"?: string,"site_id"?: string,"started_at"?: string | null,"status"?: Database["public"]['Enums']["deployment_status"],"storage_prefix"?: string | null,"updated_at"?: string,"url"?: string | null,"version_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "deployments_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "deployments_site_id_fkey"
      columns: ["site_id"]
isOneToOne: false
      referencedRelation: "generated_sites"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "deployments_version_id_fkey"
      columns: ["version_id"]
isOneToOne: false
      referencedRelation: "site_versions"
      referencedColumns: ["id"]
    }
                  ]
                },"domains": {
                  Row: {
                    "cloudflare_hostname_id": string | null,"created_at": string,"hostname": string,"id": string,"is_platform_subdomain": boolean,"is_primary": boolean,"last_checked_at": string | null,"organization_id": string,"site_id": string,"ssl_status": string | null,"status": Database["public"]['Enums']["domain_status"],"updated_at": string,"verification": NonNullable<Json>,"verified_at": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "cloudflare_hostname_id"?: string | null,"created_at"?: string,"hostname": string,"id"?: string,"is_platform_subdomain"?: boolean,"is_primary"?: boolean,"last_checked_at"?: string | null,"organization_id": string,"site_id": string,"ssl_status"?: string | null,"status"?: Database["public"]['Enums']["domain_status"],"updated_at"?: string,"verification"?: NonNullable<Json>,"verified_at"?: string | null
                  }
                  Update: {
                    "cloudflare_hostname_id"?: string | null,"created_at"?: string,"hostname"?: string,"id"?: string,"is_platform_subdomain"?: boolean,"is_primary"?: boolean,"last_checked_at"?: string | null,"organization_id"?: string,"site_id"?: string,"ssl_status"?: string | null,"status"?: Database["public"]['Enums']["domain_status"],"updated_at"?: string,"verification"?: NonNullable<Json>,"verified_at"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "domains_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "domains_site_id_fkey"
      columns: ["site_id"]
isOneToOne: false
      referencedRelation: "generated_sites"
      referencedColumns: ["id"]
    }
                  ]
                },"expenses": {
                  Row: {
                    "amount_cents": number,"category": Database["public"]['Enums']["expense_category"],"created_at": string,"created_by": string | null,"currency": string,"customer_id": string | null,"description": string,"id": string,"incurred_on": string,"organization_id": string,"site_id": string | null,"updated_at": string,"vendor": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "amount_cents": number,"category": Database["public"]['Enums']["expense_category"],"created_at"?: string,"created_by"?: string | null,"currency"?: string,"customer_id"?: string | null,"description": string,"id"?: string,"incurred_on"?: string,"organization_id": string,"site_id"?: string | null,"updated_at"?: string,"vendor"?: string | null
                  }
                  Update: {
                    "amount_cents"?: number,"category"?: Database["public"]['Enums']["expense_category"],"created_at"?: string,"created_by"?: string | null,"currency"?: string,"customer_id"?: string | null,"description"?: string,"id"?: string,"incurred_on"?: string,"organization_id"?: string,"site_id"?: string | null,"updated_at"?: string,"vendor"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "expenses_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "customers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "expenses_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "expenses_site_id_fkey"
      columns: ["site_id"]
isOneToOne: false
      referencedRelation: "generated_sites"
      referencedColumns: ["id"]
    }
                  ]
                },"generated_sites": {
                  Row: {
                    "approved_at": string | null,"approved_by": string | null,"company_id": string,"created_at": string,"created_by": string | null,"current_version_id": string | null,"id": string,"layout_variant": string | null,"name": string,"niche_id": string | null,"organization_id": string,"published_at": string | null,"published_version_id": string | null,"seo": NonNullable<Json>,"slug": string,"status": Database["public"]['Enums']["site_status"],"suspended_at": string | null,"theme": NonNullable<Json>,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "approved_at"?: string | null,"approved_by"?: string | null,"company_id": string,"created_at"?: string,"created_by"?: string | null,"current_version_id"?: string | null,"id"?: string,"layout_variant"?: string | null,"name": string,"niche_id"?: string | null,"organization_id": string,"published_at"?: string | null,"published_version_id"?: string | null,"seo"?: NonNullable<Json>,"slug": string,"status"?: Database["public"]['Enums']["site_status"],"suspended_at"?: string | null,"theme"?: NonNullable<Json>,"updated_at"?: string
                  }
                  Update: {
                    "approved_at"?: string | null,"approved_by"?: string | null,"company_id"?: string,"created_at"?: string,"created_by"?: string | null,"current_version_id"?: string | null,"id"?: string,"layout_variant"?: string | null,"name"?: string,"niche_id"?: string | null,"organization_id"?: string,"published_at"?: string | null,"published_version_id"?: string | null,"seo"?: NonNullable<Json>,"slug"?: string,"status"?: Database["public"]['Enums']["site_status"],"suspended_at"?: string | null,"theme"?: NonNullable<Json>,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "generated_sites_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "companies"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "generated_sites_current_version_fk"
      columns: ["current_version_id"]
isOneToOne: false
      referencedRelation: "site_versions"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "generated_sites_niche_id_fkey"
      columns: ["niche_id"]
isOneToOne: false
      referencedRelation: "niches"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "generated_sites_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "generated_sites_published_version_fk"
      columns: ["published_version_id"]
isOneToOne: false
      referencedRelation: "site_versions"
      referencedColumns: ["id"]
    }
                  ]
                },"lead_activities": {
                  Row: {
                    "body": string | null,"created_at": string,"created_by": string | null,"id": string,"lead_id": string,"metadata": NonNullable<Json>,"organization_id": string,"type": Database["public"]['Enums']["activity_type"],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body"?: string | null,"created_at"?: string,"created_by"?: string | null,"id"?: string,"lead_id": string,"metadata"?: NonNullable<Json>,"organization_id": string,"type": Database["public"]['Enums']["activity_type"],"updated_at"?: string
                  }
                  Update: {
                    "body"?: string | null,"created_at"?: string,"created_by"?: string | null,"id"?: string,"lead_id"?: string,"metadata"?: NonNullable<Json>,"organization_id"?: string,"type"?: Database["public"]['Enums']["activity_type"],"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "lead_activities_lead_id_fkey"
      columns: ["lead_id"]
isOneToOne: false
      referencedRelation: "leads"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "lead_activities_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"leads": {
                  Row: {
                    "company_id": string,"created_at": string,"created_by": string | null,"estimated_value_cents": number | null,"id": string,"lost_reason": string | null,"next_contact_at": string | null,"organization_id": string,"owner_id": string | null,"score": number | null,"stage": Database["public"]['Enums']["lead_stage"],"stage_changed_at": string,"updated_at": string,"won_at": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "company_id": string,"created_at"?: string,"created_by"?: string | null,"estimated_value_cents"?: number | null,"id"?: string,"lost_reason"?: string | null,"next_contact_at"?: string | null,"organization_id": string,"owner_id"?: string | null,"score"?: number | null,"stage"?: Database["public"]['Enums']["lead_stage"],"stage_changed_at"?: string,"updated_at"?: string,"won_at"?: string | null
                  }
                  Update: {
                    "company_id"?: string,"created_at"?: string,"created_by"?: string | null,"estimated_value_cents"?: number | null,"id"?: string,"lost_reason"?: string | null,"next_contact_at"?: string | null,"organization_id"?: string,"owner_id"?: string | null,"score"?: number | null,"stage"?: Database["public"]['Enums']["lead_stage"],"stage_changed_at"?: string,"updated_at"?: string,"won_at"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "leads_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "companies"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "leads_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"media_assets": {
                  Row: {
                    "alt_text": string | null,"attribution": string | null,"authorized_by": string | null,"company_id": string | null,"created_at": string,"created_by": string | null,"height": number | null,"id": string,"is_real_company_photo": boolean,"license": string | null,"license_url": string | null,"mime_type": string,"organization_id": string,"site_id": string | null,"source": Database["public"]['Enums']["media_source"],"source_url": string | null,"storage_path": string,"updated_at": string,"usage_authorized": boolean,"width": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "alt_text"?: string | null,"attribution"?: string | null,"authorized_by"?: string | null,"company_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"height"?: number | null,"id"?: string,"is_real_company_photo"?: boolean,"license"?: string | null,"license_url"?: string | null,"mime_type": string,"organization_id": string,"site_id"?: string | null,"source": Database["public"]['Enums']["media_source"],"source_url"?: string | null,"storage_path": string,"updated_at"?: string,"usage_authorized"?: boolean,"width"?: number | null
                  }
                  Update: {
                    "alt_text"?: string | null,"attribution"?: string | null,"authorized_by"?: string | null,"company_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"height"?: number | null,"id"?: string,"is_real_company_photo"?: boolean,"license"?: string | null,"license_url"?: string | null,"mime_type"?: string,"organization_id"?: string,"site_id"?: string | null,"source"?: Database["public"]['Enums']["media_source"],"source_url"?: string | null,"storage_path"?: string,"updated_at"?: string,"usage_authorized"?: boolean,"width"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "media_assets_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "companies"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "media_assets_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "media_assets_site_id_fkey"
      columns: ["site_id"]
isOneToOne: false
      referencedRelation: "generated_sites"
      referencedColumns: ["id"]
    }
                  ]
                },"messages": {
                  Row: {
                    "approved_at": string | null,"approved_by": string | null,"body": string,"campaign_id": string | null,"channel": Database["public"]['Enums']["message_channel"],"conversation_id": string,"created_at": string,"created_by": string | null,"direction": Database["public"]['Enums']["message_direction"],"error": string | null,"external_id": string | null,"id": string,"lead_id": string | null,"organization_id": string,"sent_at": string | null,"status": Database["public"]['Enums']["message_status"],"subject": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "approved_at"?: string | null,"approved_by"?: string | null,"body": string,"campaign_id"?: string | null,"channel": Database["public"]['Enums']["message_channel"],"conversation_id": string,"created_at"?: string,"created_by"?: string | null,"direction"?: Database["public"]['Enums']["message_direction"],"error"?: string | null,"external_id"?: string | null,"id"?: string,"lead_id"?: string | null,"organization_id": string,"sent_at"?: string | null,"status"?: Database["public"]['Enums']["message_status"],"subject"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "approved_at"?: string | null,"approved_by"?: string | null,"body"?: string,"campaign_id"?: string | null,"channel"?: Database["public"]['Enums']["message_channel"],"conversation_id"?: string,"created_at"?: string,"created_by"?: string | null,"direction"?: Database["public"]['Enums']["message_direction"],"error"?: string | null,"external_id"?: string | null,"id"?: string,"lead_id"?: string | null,"organization_id"?: string,"sent_at"?: string | null,"status"?: Database["public"]['Enums']["message_status"],"subject"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "messages_campaign_id_fkey"
      columns: ["campaign_id"]
isOneToOne: false
      referencedRelation: "campaigns"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "messages_conversation_id_fkey"
      columns: ["conversation_id"]
isOneToOne: false
      referencedRelation: "conversations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "messages_lead_id_fkey"
      columns: ["lead_id"]
isOneToOne: false
      referencedRelation: "leads"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "messages_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"niches": {
                  Row: {
                    "created_at": string,"design_guidelines": NonNullable<Json>,"google_place_types": (string)[],"id": string,"is_active": boolean,"name": string,"organization_id": string | null,"search_keywords": (string)[],"slug": string,"suggested_systems": NonNullable<Json>,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"design_guidelines"?: NonNullable<Json>,"google_place_types"?: (string)[],"id"?: string,"is_active"?: boolean,"name": string,"organization_id"?: string | null,"search_keywords"?: (string)[],"slug": string,"suggested_systems"?: NonNullable<Json>,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"design_guidelines"?: NonNullable<Json>,"google_place_types"?: (string)[],"id"?: string,"is_active"?: boolean,"name"?: string,"organization_id"?: string | null,"search_keywords"?: (string)[],"slug"?: string,"suggested_systems"?: NonNullable<Json>,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "niches_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"organization_invitations": {
                  Row: {
                    "accepted_at": string | null,"accepted_by": string | null,"created_at": string,"email": string,"expires_at": string,"id": string,"invited_by": string | null,"organization_id": string,"role": Database["public"]['Enums']["org_role"],"token": string
                  }
                  ComputedFields: never
                  Insert: {
                    "accepted_at"?: string | null,"accepted_by"?: string | null,"created_at"?: string,"email": string,"expires_at"?: string,"id"?: string,"invited_by"?: string | null,"organization_id": string,"role"?: Database["public"]['Enums']["org_role"],"token"?: string
                  }
                  Update: {
                    "accepted_at"?: string | null,"accepted_by"?: string | null,"created_at"?: string,"email"?: string,"expires_at"?: string,"id"?: string,"invited_by"?: string | null,"organization_id"?: string,"role"?: Database["public"]['Enums']["org_role"],"token"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "organization_invitations_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"organization_members": {
                  Row: {
                    "created_at": string,"organization_id": string,"role": Database["public"]['Enums']["org_role"],"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"organization_id": string,"role"?: Database["public"]['Enums']["org_role"],"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"organization_id"?: string,"role"?: Database["public"]['Enums']["org_role"],"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "organization_members_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"organizations": {
                  Row: {
                    "created_at": string,"created_by": string | null,"id": string,"name": string,"settings": NonNullable<Json>,"slug": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"id"?: string,"name": string,"settings"?: NonNullable<Json>,"slug": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"id"?: string,"name"?: string,"settings"?: NonNullable<Json>,"slug"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"payments": {
                  Row: {
                    "amount_cents": number,"created_at": string,"customer_id": string,"due_date": string,"external_id": string | null,"fee_cents": number,"id": string,"kind": Database["public"]['Enums']["payment_kind"],"method": string | null,"organization_id": string,"paid_at": string | null,"status": Database["public"]['Enums']["payment_status"],"subscription_id": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount_cents": number,"created_at"?: string,"customer_id": string,"due_date": string,"external_id"?: string | null,"fee_cents"?: number,"id"?: string,"kind": Database["public"]['Enums']["payment_kind"],"method"?: string | null,"organization_id": string,"paid_at"?: string | null,"status"?: Database["public"]['Enums']["payment_status"],"subscription_id"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "amount_cents"?: number,"created_at"?: string,"customer_id"?: string,"due_date"?: string,"external_id"?: string | null,"fee_cents"?: number,"id"?: string,"kind"?: Database["public"]['Enums']["payment_kind"],"method"?: string | null,"organization_id"?: string,"paid_at"?: string | null,"status"?: Database["public"]['Enums']["payment_status"],"subscription_id"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "payments_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "customers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "payments_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "payments_subscription_id_fkey"
      columns: ["subscription_id"]
isOneToOne: false
      referencedRelation: "subscriptions"
      referencedColumns: ["id"]
    }
                  ]
                },"plans": {
                  Row: {
                    "code": string,"created_at": string,"description": string | null,"features": NonNullable<Json>,"id": string,"includes_domain": boolean,"is_active": boolean,"monthly_price_cents": number,"name": string,"organization_id": string | null,"setup_price_cents": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "code": string,"created_at"?: string,"description"?: string | null,"features"?: NonNullable<Json>,"id"?: string,"includes_domain"?: boolean,"is_active"?: boolean,"monthly_price_cents": number,"name": string,"organization_id"?: string | null,"setup_price_cents": number,"updated_at"?: string
                  }
                  Update: {
                    "code"?: string,"created_at"?: string,"description"?: string | null,"features"?: NonNullable<Json>,"id"?: string,"includes_domain"?: boolean,"is_active"?: boolean,"monthly_price_cents"?: number,"name"?: string,"organization_id"?: string | null,"setup_price_cents"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "plans_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "avatar_url": string | null,"created_at": string,"full_name": string | null,"id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "avatar_url"?: string | null,"created_at"?: string,"full_name"?: string | null,"id": string,"updated_at"?: string
                  }
                  Update: {
                    "avatar_url"?: string | null,"created_at"?: string,"full_name"?: string | null,"id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"proposals": {
                  Row: {
                    "accepted_at": string | null,"created_at": string,"created_by": string | null,"customer_id": string | null,"id": string,"items": NonNullable<Json>,"lead_id": string | null,"monthly_amount_cents": number,"organization_id": string,"plan_id": string | null,"sent_at": string | null,"setup_amount_cents": number,"status": Database["public"]['Enums']["proposal_status"],"title": string,"updated_at": string,"valid_until": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "accepted_at"?: string | null,"created_at"?: string,"created_by"?: string | null,"customer_id"?: string | null,"id"?: string,"items"?: NonNullable<Json>,"lead_id"?: string | null,"monthly_amount_cents"?: number,"organization_id": string,"plan_id"?: string | null,"sent_at"?: string | null,"setup_amount_cents"?: number,"status"?: Database["public"]['Enums']["proposal_status"],"title": string,"updated_at"?: string,"valid_until"?: string | null
                  }
                  Update: {
                    "accepted_at"?: string | null,"created_at"?: string,"created_by"?: string | null,"customer_id"?: string | null,"id"?: string,"items"?: NonNullable<Json>,"lead_id"?: string | null,"monthly_amount_cents"?: number,"organization_id"?: string,"plan_id"?: string | null,"sent_at"?: string | null,"setup_amount_cents"?: number,"status"?: Database["public"]['Enums']["proposal_status"],"title"?: string,"updated_at"?: string,"valid_until"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "proposals_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "customers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "proposals_lead_id_fkey"
      columns: ["lead_id"]
isOneToOne: false
      referencedRelation: "leads"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "proposals_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "proposals_plan_id_fkey"
      columns: ["plan_id"]
isOneToOne: false
      referencedRelation: "plans"
      referencedColumns: ["id"]
    }
                  ]
                },"radar_searches": {
                  Row: {
                    "api_calls": number,"created_at": string,"created_by": string | null,"error": string | null,"estimated_cost_usd": number,"finished_at": string | null,"id": string,"new_companies": number,"niche_id": string | null,"organization_id": string,"params": NonNullable<Json>,"results_count": number,"started_at": string | null,"status": Database["public"]['Enums']["job_status"],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "api_calls"?: number,"created_at"?: string,"created_by"?: string | null,"error"?: string | null,"estimated_cost_usd"?: number,"finished_at"?: string | null,"id"?: string,"new_companies"?: number,"niche_id"?: string | null,"organization_id": string,"params": NonNullable<Json>,"results_count"?: number,"started_at"?: string | null,"status"?: Database["public"]['Enums']["job_status"],"updated_at"?: string
                  }
                  Update: {
                    "api_calls"?: number,"created_at"?: string,"created_by"?: string | null,"error"?: string | null,"estimated_cost_usd"?: number,"finished_at"?: string | null,"id"?: string,"new_companies"?: number,"niche_id"?: string | null,"organization_id"?: string,"params"?: NonNullable<Json>,"results_count"?: number,"started_at"?: string | null,"status"?: Database["public"]['Enums']["job_status"],"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "radar_searches_niche_id_fkey"
      columns: ["niche_id"]
isOneToOne: false
      referencedRelation: "niches"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "radar_searches_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"site_components": {
                  Row: {
                    "created_at": string,"id": string,"is_visible": boolean,"organization_id": string,"page_id": string,"props": NonNullable<Json>,"sort_order": number,"type": string,"updated_at": string,"variant": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"is_visible"?: boolean,"organization_id": string,"page_id": string,"props"?: NonNullable<Json>,"sort_order"?: number,"type": string,"updated_at"?: string,"variant"?: string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"is_visible"?: boolean,"organization_id"?: string,"page_id"?: string,"props"?: NonNullable<Json>,"sort_order"?: number,"type"?: string,"updated_at"?: string,"variant"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "site_components_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "site_components_page_id_fkey"
      columns: ["page_id"]
isOneToOne: false
      referencedRelation: "site_pages"
      referencedColumns: ["id"]
    }
                  ]
                },"site_pages": {
                  Row: {
                    "created_at": string,"id": string,"organization_id": string,"path": string,"seo": NonNullable<Json>,"site_id": string,"sort_order": number,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"organization_id": string,"path": string,"seo"?: NonNullable<Json>,"site_id": string,"sort_order"?: number,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"organization_id"?: string,"path"?: string,"seo"?: NonNullable<Json>,"site_id"?: string,"sort_order"?: number,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "site_pages_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "site_pages_site_id_fkey"
      columns: ["site_id"]
isOneToOne: false
      referencedRelation: "generated_sites"
      referencedColumns: ["id"]
    }
                  ]
                },"site_versions": {
                  Row: {
                    "created_at": string,"created_by": string | null,"id": string,"note": string | null,"organization_id": string,"site_id": string,"snapshot": NonNullable<Json>,"updated_at": string,"version_number": number
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"id"?: string,"note"?: string | null,"organization_id": string,"site_id": string,"snapshot": NonNullable<Json>,"updated_at"?: string,"version_number": number
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"id"?: string,"note"?: string | null,"organization_id"?: string,"site_id"?: string,"snapshot"?: NonNullable<Json>,"updated_at"?: string,"version_number"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "site_versions_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "site_versions_site_id_fkey"
      columns: ["site_id"]
isOneToOne: false
      referencedRelation: "generated_sites"
      referencedColumns: ["id"]
    }
                  ]
                },"subscriptions": {
                  Row: {
                    "canceled_at": string | null,"created_at": string,"current_period_end": string | null,"customer_id": string,"external_id": string | null,"id": string,"monthly_amount_cents": number,"organization_id": string,"plan_id": string | null,"site_id": string | null,"started_on": string,"status": Database["public"]['Enums']["subscription_status"],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "canceled_at"?: string | null,"created_at"?: string,"current_period_end"?: string | null,"customer_id": string,"external_id"?: string | null,"id"?: string,"monthly_amount_cents": number,"organization_id": string,"plan_id"?: string | null,"site_id"?: string | null,"started_on"?: string,"status"?: Database["public"]['Enums']["subscription_status"],"updated_at"?: string
                  }
                  Update: {
                    "canceled_at"?: string | null,"created_at"?: string,"current_period_end"?: string | null,"customer_id"?: string,"external_id"?: string | null,"id"?: string,"monthly_amount_cents"?: number,"organization_id"?: string,"plan_id"?: string | null,"site_id"?: string | null,"started_on"?: string,"status"?: Database["public"]['Enums']["subscription_status"],"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "subscriptions_customer_id_fkey"
      columns: ["customer_id"]
isOneToOne: false
      referencedRelation: "customers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "subscriptions_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "subscriptions_plan_id_fkey"
      columns: ["plan_id"]
isOneToOne: false
      referencedRelation: "plans"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "subscriptions_site_id_fkey"
      columns: ["site_id"]
isOneToOne: false
      referencedRelation: "generated_sites"
      referencedColumns: ["id"]
    }
                  ]
                },"system_opportunities": {
                  Row: {
                    "company_id": string,"created_at": string,"created_by": string | null,"estimated_value_cents": number | null,"hypothesis": string,"id": string,"lead_id": string | null,"organization_id": string,"status": Database["public"]['Enums']["opportunity_status"],"suggested_modules": (string)[],"title": string,"updated_at": string,"validation_notes": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "company_id": string,"created_at"?: string,"created_by"?: string | null,"estimated_value_cents"?: number | null,"hypothesis": string,"id"?: string,"lead_id"?: string | null,"organization_id": string,"status"?: Database["public"]['Enums']["opportunity_status"],"suggested_modules"?: (string)[],"title": string,"updated_at"?: string,"validation_notes"?: string | null
                  }
                  Update: {
                    "company_id"?: string,"created_at"?: string,"created_by"?: string | null,"estimated_value_cents"?: number | null,"hypothesis"?: string,"id"?: string,"lead_id"?: string | null,"organization_id"?: string,"status"?: Database["public"]['Enums']["opportunity_status"],"suggested_modules"?: (string)[],"title"?: string,"updated_at"?: string,"validation_notes"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "system_opportunities_company_id_fkey"
      columns: ["company_id"]
isOneToOne: false
      referencedRelation: "companies"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "system_opportunities_lead_id_fkey"
      columns: ["lead_id"]
isOneToOne: false
      referencedRelation: "leads"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "system_opportunities_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"tasks": {
                  Row: {
                    "assigned_to": string | null,"completed_at": string | null,"created_at": string,"created_by": string | null,"description": string | null,"due_at": string | null,"id": string,"lead_id": string | null,"organization_id": string,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "assigned_to"?: string | null,"completed_at"?: string | null,"created_at"?: string,"created_by"?: string | null,"description"?: string | null,"due_at"?: string | null,"id"?: string,"lead_id"?: string | null,"organization_id": string,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "assigned_to"?: string | null,"completed_at"?: string | null,"created_at"?: string,"created_by"?: string | null,"description"?: string | null,"due_at"?: string | null,"id"?: string,"lead_id"?: string | null,"organization_id"?: string,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "tasks_lead_id_fkey"
      columns: ["lead_id"]
isOneToOne: false
      referencedRelation: "leads"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "tasks_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "accept_invitation":
{ Args: { "p_token": string }; Returns: string
                           },
"can_write_org":
{ Args: { "org": string }; Returns: boolean
                           },
"compute_opportunity_score":
{ Args: { "p_business_status": string,"p_has_phone": boolean,"p_rating": number,"p_reviews": number,"p_website_status": Database["public"]['Enums']["website_status"] }; Returns: number
                           },
"create_generated_site":
{ Args: { "p_company": string,"p_doc": Json,"p_slug": string }; Returns: string
                           },
"create_organization":
{ Args: { "p_name": string,"p_slug": string }; Returns: {
              "created_at": string,
"created_by": string | null,
"id": string,
"name": string,
"settings": NonNullable<Json>,
"slug": string,
"updated_at": string
            }
                          SetofOptions: {
        from: "*"
        to: "organizations"
        isOneToOne: true
        isSetofReturn: false
      } },
"dashboard_metrics":
{ Args: { "p_months"?: number,"p_org": string }; Returns: Json
                           },
"get_invitation_preview":
{ Args: { "p_token": string }; Returns: {
              "accepted": boolean,"email": string,"expired": boolean,"organization_name": string,"role": Database["public"]['Enums']["org_role"]
            }[]
                           },
"get_public_site_preview":
{ Args: { "p_slug": string }; Returns: {
              "name": string,"slug": string,"snapshot": Json,"status": Database["public"]['Enums']["site_status"]
            }[]
                           },
"has_org_role":
{ Args: { "org": string,"roles": (Database["public"]['Enums']["org_role"])[] }; Returns: boolean
                           },
"is_org_member":
{ Args: { "org": string }; Returns: boolean
                           },
"radar_month_usage":
{ Args: { "p_org": string }; Returns: Json
                           },
"save_site_version":
{ Args: { "p_doc": Json,"p_note"?: string,"p_site": string }; Returns: number
                           },
"shares_org_with":
{ Args: { "other": string }; Returns: boolean
                           }
          }
          Enums: {
            "activity_type": "note"|"call"|"email"|"whatsapp"|"meeting"|"stage_change"|"system","campaign_status": "draft"|"active"|"paused"|"finished","contract_status": "draft"|"active"|"ended"|"cancelled","customer_status": "active"|"inactive"|"churned","data_confidence": "confirmed"|"unconfirmed"|"not_found","deployment_status": "queued"|"building"|"live"|"failed"|"superseded"|"unpublished","domain_status": "pending_verification"|"verifying"|"active"|"failed"|"removed","expense_category": "ai"|"infrastructure"|"domain"|"maps_api"|"messaging"|"payment_fees"|"marketing"|"other","job_status": "pending"|"running"|"completed"|"failed"|"cancelled","lead_stage": "found"|"analyzed"|"demo_created"|"contact_prepared"|"message_sent"|"replied"|"interested"|"proposal_sent"|"negotiation"|"won"|"lost","media_source": "upload"|"company_provided"|"stock_licensed"|"ai_generated"|"public_reference","message_channel": "whatsapp"|"email"|"instagram","message_direction": "outbound"|"inbound","message_status": "draft"|"pending_approval"|"approved"|"queued"|"sent"|"delivered"|"read"|"failed"|"cancelled"|"received","opportunity_status": "hypothesis"|"validating"|"validated"|"proposal"|"won"|"discarded","org_role": "owner"|"admin"|"manager"|"sales"|"designer"|"viewer","payment_kind": "setup"|"recurring"|"domain"|"custom_project"|"other","payment_status": "pending"|"paid"|"overdue"|"refunded"|"canceled"|"failed","proposal_status": "draft"|"sent"|"accepted"|"rejected"|"expired","site_status": "draft"|"generating"|"review"|"approved"|"published"|"suspended"|"archived","source_type": "google_places"|"website"|"instagram"|"facebook"|"directory"|"search_engine"|"manual"|"customer_provided"|"other","subscription_status": "trialing"|"active"|"past_due"|"suspended"|"canceled","website_status": "unknown"|"has_site"|"site_offline"|"no_site_found"|"limited_presence"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "activity_type": ["note", "call", "email", "whatsapp", "meeting", "stage_change", "system"],"campaign_status": ["draft", "active", "paused", "finished"],"contract_status": ["draft", "active", "ended", "cancelled"],"customer_status": ["active", "inactive", "churned"],"data_confidence": ["confirmed", "unconfirmed", "not_found"],"deployment_status": ["queued", "building", "live", "failed", "superseded", "unpublished"],"domain_status": ["pending_verification", "verifying", "active", "failed", "removed"],"expense_category": ["ai", "infrastructure", "domain", "maps_api", "messaging", "payment_fees", "marketing", "other"],"job_status": ["pending", "running", "completed", "failed", "cancelled"],"lead_stage": ["found", "analyzed", "demo_created", "contact_prepared", "message_sent", "replied", "interested", "proposal_sent", "negotiation", "won", "lost"],"media_source": ["upload", "company_provided", "stock_licensed", "ai_generated", "public_reference"],"message_channel": ["whatsapp", "email", "instagram"],"message_direction": ["outbound", "inbound"],"message_status": ["draft", "pending_approval", "approved", "queued", "sent", "delivered", "read", "failed", "cancelled", "received"],"opportunity_status": ["hypothesis", "validating", "validated", "proposal", "won", "discarded"],"org_role": ["owner", "admin", "manager", "sales", "designer", "viewer"],"payment_kind": ["setup", "recurring", "domain", "custom_project", "other"],"payment_status": ["pending", "paid", "overdue", "refunded", "canceled", "failed"],"proposal_status": ["draft", "sent", "accepted", "rejected", "expired"],"site_status": ["draft", "generating", "review", "approved", "published", "suspended", "archived"],"source_type": ["google_places", "website", "instagram", "facebook", "directory", "search_engine", "manual", "customer_provided", "other"],"subscription_status": ["trialing", "active", "past_due", "suspended", "canceled"],"website_status": ["unknown", "has_site", "site_offline", "no_site_found", "limited_presence"]
          }
        }
} as const
