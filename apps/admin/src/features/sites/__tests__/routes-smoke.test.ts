import { describe, expect, it } from 'vitest'

describe('lazy routes smoke test', () => {
  it('importa todas as páginas lazy e o chat da IA sem erros', async () => {
    const [dash, radar, companies, company, sites, editor, preview, aiChat] = await Promise.all([
      import('@/features/dashboard/DashboardPage'),
      import('@/features/radar/RadarPage'),
      import('@/features/companies/CompaniesPage'),
      import('@/features/companies/CompanyPage'),
      import('@/features/sites/SitesPage'),
      import('@/features/sites/SiteEditorPage'),
      import('@/features/sites/PublicPreviewPage'),
      import('@/features/sites/AiSiteChat'),
    ])
    expect(typeof dash.DashboardPage).toBe('function')
    expect(typeof radar.RadarPage).toBe('function')
    expect(typeof companies.CompaniesPage).toBe('function')
    expect(typeof company.CompanyPage).toBe('function')
    expect(typeof sites.SitesPage).toBe('function')
    expect(typeof editor.SiteEditorPage).toBe('function')
    expect(typeof preview.PublicPreviewPage).toBe('function')
    expect(typeof aiChat.AiSiteChat).toBe('function')
  }, 20_000)
})
