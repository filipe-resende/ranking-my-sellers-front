'use client'

import { useEffect, useState } from 'react'
import TopBar from '@/components/layout/TopBar'
import { getDashboardMetrics } from '@/services'
import { DashboardMetrics, RankedSeller } from '@/types'

function formatCurrency(value: number): string {
  if (value >= 1_000_000) return `R$ ${(value / 1_000_000).toFixed(1)}M`
  if (value >= 1_000) return `R$ ${(value / 1_000).toFixed(0)}k`
  return `R$ ${value}`
}

function MetricCard({
  icon,
  iconColor,
  glowColor,
  label,
  value,
  change,
  changeColor,
  trend,
}: {
  icon: string
  iconColor: string
  glowColor: string
  label: string
  value: string
  change: string
  changeColor: string
  trend: 'up' | 'down' | 'flat'
}) {
  const trendIcon = trend === 'up' ? 'trending_up' : trend === 'down' ? 'trending_down' : 'trending_flat'
  return (
    <div className="glass-panel rounded-3xl p-8 relative overflow-hidden group">
      <div
        className="absolute -right-10 -top-10 w-40 h-40 rounded-full blur-3xl transition-all duration-500"
        style={{ background: glowColor }}
      />
      <div className="flex justify-between items-start mb-6 relative z-10">
        <div className={`w-12 h-12 rounded-2xl bg-white neomorph-inner flex items-center justify-center shadow-sm`} style={{ color: iconColor }}>
          <span className="material-symbols-outlined">{icon}</span>
        </div>
        <span
          className="flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full border"
          style={{ color: changeColor, background: `${changeColor}18`, borderColor: `${changeColor}33` }}
        >
          <span className="material-symbols-outlined text-[14px]">{trendIcon}</span>
          {change}
        </span>
      </div>
      <h3 className="text-on-surface-variant text-sm uppercase tracking-widest font-medium mb-2 relative z-10">{label}</h3>
      <p className="text-4xl font-black tracking-tighter text-on-surface glow-text relative z-10">{value}</p>
    </div>
  )
}

function SalesChart({ data }: { data: { month: string; actual: number; target: number }[] }) {
  if (!data.length) return null
  const maxVal = Math.max(...data.map((d) => Math.max(d.actual, d.target)))

  const toY = (v: number) => 100 - Math.round((v / maxVal) * 80) - 10

  const actualPoints = data.map((d, i) => [
    (i / (data.length - 1)) * 100,
    toY(d.actual),
  ])

  const targetPoints = data.map((d, i) => [
    (i / (data.length - 1)) * 100,
    toY(d.target),
  ])

  const toPath = (pts: number[][]) =>
    pts.map((p, i) => (i === 0 ? `M ${p[0]},${p[1]}` : `L ${p[0]},${p[1]}`)).join(' ')

  const areaPath =
    toPath(actualPoints) +
    ` L ${actualPoints[actualPoints.length - 1][0]},100 L 0,100 Z`

  return (
    <div className="flex-1 relative w-full mt-4 bg-white/40 rounded-2xl p-4 border border-white/80 shadow-inner flex items-end min-h-[200px]">
      <div className="absolute inset-0 flex flex-col justify-between py-8 px-4 z-0 pointer-events-none opacity-40">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="border-t border-slate-300 w-full" />
        ))}
      </div>
      <svg
        className="w-full h-full absolute inset-0 z-10 drop-shadow-[0_10px_10px_rgba(0,220,229,0.2)]"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="chartGradient" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#00dce5" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#00dce5" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill="url(#chartGradient)" />
        <path
          d={toPath(actualPoints)}
          fill="none"
          stroke="#00dce5"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={toPath(targetPoints)}
          fill="none"
          stroke="#94a3b8"
          strokeWidth="1.5"
          strokeDasharray="4,4"
        />
        {actualPoints.map(([x, y], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={i === actualPoints.length - 1 ? 3 : 2.5}
            fill={i === actualPoints.length - 1 ? '#00dce5' : '#ffffff'}
            stroke="#00dce5"
            strokeWidth="2"
          />
        ))}
      </svg>
      <div className="absolute bottom-2 left-0 w-full flex justify-between px-8 z-20">
        {data.map((d, i) => (
          <span
            key={d.month}
            className={`text-[10px] font-medium ${i === data.length - 1 ? 'text-primary font-bold' : 'text-on-surface-variant'}`}
          >
            {d.month}
          </span>
        ))}
      </div>
    </div>
  )
}

function TopSellerCard({ seller, index }: { seller: RankedSeller; index: number }) {
  const isFirst = index === 0
  return (
    <div className="group">
      <div className="flex items-center gap-4 mb-2">
        <div
          className={`w-10 h-10 rounded-xl overflow-hidden shadow-sm flex items-center justify-center text-white font-bold text-sm ${
            isFirst
              ? 'border-2 border-primary shadow-[0_4px_10px_rgba(0,220,229,0.2)]'
              : 'border border-slate-300'
          }`}
          style={{ background: seller.team.color }}
        >
          {seller.initials}
        </div>
        <div className="flex-1">
          <div className="flex justify-between items-end">
            <h4 className={`text-sm font-bold text-on-surface ${isFirst ? '' : 'font-semibold'}`}>
              {seller.name}
            </h4>
            <span className={`text-xs font-bold ${isFirst ? 'text-primary' : 'text-on-surface-variant font-semibold'}`}>
              {formatCurrency(seller.totalVolume)}
            </span>
          </div>
          <div className="text-[10px] text-on-surface-variant uppercase tracking-wider font-medium">
            {seller.totalSales} Units
          </div>
        </div>
      </div>
      <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden shadow-inner">
        <div
          className={`h-full rounded-full ${
            isFirst
              ? 'bg-gradient-to-r from-primary to-primary-container shadow-[0_0_10px_rgba(0,220,229,0.5)]'
              : index === 1
              ? 'bg-slate-400'
              : 'bg-slate-300'
          }`}
          style={{ width: `${seller.volumePercent}%` }}
        />
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getDashboardMetrics().then((data) => {
      setMetrics(data)
      setLoading(false)
    })
  }, [])

  return (
    <>
      <TopBar />
      <div className="p-6 md:p-10 mt-20 md:mt-0 max-w-7xl mx-auto w-full space-y-10">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-4xl md:text-5xl font-black tracking-tight text-on-surface mb-2">
              Performance Overview
            </h2>
            <p className="text-on-surface-variant text-sm tracking-wide uppercase font-medium">
              Q3 Financial Quarter • 2023
            </p>
          </div>
          <div className="flex gap-3">
            <button className="px-6 py-2 rounded-full neomorph-button text-sm font-medium text-on-surface flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">calendar_month</span>
              This Month
            </button>
            <button className="px-6 py-2 rounded-full bg-white text-primary text-sm font-medium border border-primary/10 shadow-[0_4px_15px_rgba(0,220,229,0.15)] flex items-center gap-2 hover:bg-primary/5 transition-colors">
              <span className="material-symbols-outlined text-[18px]">download</span>
              Report
            </button>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[0, 1, 2].map((i) => (
              <div key={i} className="glass-panel rounded-3xl p-8 h-48 animate-pulse" />
            ))}
          </div>
        ) : metrics ? (
          <>
            {/* Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <MetricCard
                icon="account_balance_wallet"
                iconColor="#00dce5"
                glowColor="rgba(0,220,229,0.1)"
                label="Total Vendido"
                value={formatCurrency(metrics.totalVendido)}
                change={`+${metrics.totalVendidoChange}%`}
                changeColor="#00dce5"
                trend="up"
              />
              <MetricCard
                icon="paid"
                iconColor="#a855f7"
                glowColor="rgba(168,85,247,0.1)"
                label="Comissão Projetada"
                value={formatCurrency(metrics.comissaoProjetada)}
                change={`+${metrics.comissaoChange}%`}
                changeColor="#a855f7"
                trend="up"
              />
              <MetricCard
                icon="real_estate_agent"
                iconColor="#475569"
                glowColor="rgba(148,163,184,0.3)"
                label="Número de Vendas"
                value={`${metrics.numeroVendas} unidades`}
                change={`${metrics.numeroVendasChange}%`}
                changeColor="#475569"
                trend="flat"
              />
            </div>

            {/* Secondary Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Chart */}
              <div className="lg:col-span-2 glass-panel rounded-3xl p-8 flex flex-col min-h-[400px]">
                <div className="flex justify-between items-center mb-8">
                  <div>
                    <h3 className="text-xl font-bold text-on-surface tracking-tight">Sales Trajectory</h3>
                    <p className="text-sm text-on-surface-variant">Monthly closing volume vs target</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-primary shadow-[0_0_10px_rgba(0,220,229,0.5)]" />
                      <span className="text-xs text-on-surface-variant uppercase tracking-wider font-medium">Actual</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-slate-300" />
                      <span className="text-xs text-on-surface-variant uppercase tracking-wider font-medium">Target</span>
                    </div>
                  </div>
                </div>
                <SalesChart data={metrics.chartData} />
              </div>

              {/* Top Sellers */}
              <div className="glass-panel rounded-3xl p-8 flex flex-col">
                <h3 className="text-xl font-bold text-on-surface tracking-tight mb-1">Top Vendedores</h3>
                <p className="text-sm text-on-surface-variant mb-6">Ranked by closed volume</p>
                <div className="space-y-5 flex-1">
                  {metrics.topSellers.map((seller, i) => (
                    <TopSellerCard key={seller.id} seller={seller} index={i} />
                  ))}
                </div>
                <a
                  href="/rankings"
                  className="mt-6 w-full py-3 rounded-xl neomorph-button text-xs font-bold uppercase tracking-widest text-on-surface-variant hover:text-on-surface transition-colors border border-white/80 flex items-center justify-center"
                >
                  View Full Roster
                </a>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </>
  )
}
