import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatBRL, formatBRLCompact, formatInt, formatMonthKey } from '@/lib/format'
import { LEAD_STAGES, type DashboardMetrics } from './metrics'

// Cores validadas (CVD) contra o fundo --color-surface (#0f1513)
const REVENUE = '#1fae5b'
const COST = '#9887ef'
const GRID = '#233029'
const AXIS = '#6e8078'

const tooltipStyle = {
  contentStyle: {
    background: '#151d1a',
    border: '1px solid #2f3f37',
    borderRadius: 10,
    fontSize: 12,
    color: '#e8efeb',
    boxShadow: '0 12px 32px -12px rgba(0,0,0,.6)',
  },
  labelStyle: { color: '#a3b3ab', marginBottom: 4 },
  itemStyle: { color: '#e8efeb', padding: 0 },
  cursor: { fill: 'rgba(255,255,255,0.04)' },
}

/* ------------------------------------------------------------ Receita × custos */
export function RevenueCostChart({ monthly }: { monthly: DashboardMetrics['monthly'] }) {
  const [showTable, setShowTable] = useState(false)
  const data = monthly.map((m) => ({
    month: formatMonthKey(m.month),
    Receita: m.revenue_cents,
    Custos: m.expenses_cents,
  }))

  return (
    <div>
      <div className="mb-2 flex justify-end">
        <button onClick={() => setShowTable((v) => !v)} className="text-xs text-ink-3 hover:text-ink-2">
          {showTable ? 'Ver gráfico' : 'Ver tabela'}
        </button>
      </div>
      {showTable ? (
        <div className="max-h-[260px] overflow-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-surface text-left text-xs text-ink-3">
              <tr><th className="py-2 font-medium">Mês</th><th className="py-2 text-right font-medium">Receita</th><th className="py-2 text-right font-medium">Custos</th></tr>
            </thead>
            <tbody className="tabular-nums">
              {data.map((d) => (
                <tr key={d.month} className="border-t border-line">
                  <td className="py-1.5 text-ink-2">{d.month}</td>
                  <td className="py-1.5 text-right text-ink">{formatBRL(d.Receita)}</td>
                  <td className="py-1.5 text-right text-ink">{formatBRL(d.Custos)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="h-[260px]" role="img" aria-label="Gráfico de barras com receita e custos mensais em reais">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} barGap={2} barCategoryGap="28%" margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
              <CartesianGrid vertical={false} stroke={GRID} strokeDasharray="0" />
              <XAxis dataKey="month" tickLine={false} axisLine={{ stroke: GRID }} tick={{ fill: AXIS, fontSize: 11 }} />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fill: AXIS, fontSize: 11 }}
                tickFormatter={(v: number) => formatBRLCompact(v)}
                width={64}
              />
              <Tooltip {...tooltipStyle} formatter={(v) => formatBRL(Number(v))} />
              <Legend
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: 12, color: '#a3b3ab', paddingTop: 8 }}
                formatter={(value) => <span style={{ color: '#a3b3ab' }}>{value}</span>}
              />
              <Bar dataKey="Receita" fill={REVENUE} radius={[4, 4, 0, 0]} maxBarSize={22} />
              <Bar dataKey="Custos" fill={COST} radius={[4, 4, 0, 0]} maxBarSize={22} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------ Funil comercial */
export function FunnelChart({ byStage }: { byStage: Record<string, number> }) {
  const rows = LEAD_STAGES.map(([key, label]) => ({ key, label, value: byStage[key] ?? 0 }))
  const max = Math.max(1, ...rows.map((r) => r.value))
  return (
    <ul className="space-y-2" aria-label="Leads por etapa do funil">
      {rows.map((r) => (
        <li key={r.key} className="group grid grid-cols-[150px_1fr_44px] items-center gap-3 text-sm" title={`${r.label}: ${formatInt(r.value)}`}>
          <span className="truncate text-xs text-ink-2">{r.label}</span>
          <span className="h-2.5 rounded-full bg-surface-3">
            <span
              className="block h-full rounded-full transition-[width] duration-500 group-hover:brightness-110"
              style={{
                width: r.value ? `${Math.max(3, (r.value / max) * 100)}%` : 0,
                background: r.key === 'lost' ? '#6e8078' : REVENUE,
              }}
            />
          </span>
          <span className="text-right text-xs tabular-nums text-ink">{formatInt(r.value)}</span>
        </li>
      ))}
    </ul>
  )
}
