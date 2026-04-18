'use client'

import { useEffect, useState, useCallback } from 'react'
import { getSales } from '@/services'
import { Sale, SaleStatus } from '@/types'
import NewSaleModal from '@/components/vendas/NewSaleModal'

type Filter = 'All' | SaleStatus

function formatCurrency(value: number): string {
  if (value >= 1_000_000) return `R$ ${(value / 1_000_000).toFixed(1)}M`
  if (value >= 1_000) return `R$ ${(value / 1_000).toFixed(0)}k`
  return `R$ ${value}`
}

function formatDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-')
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  return `${months[parseInt(m) - 1]} ${d}, ${y}`
}

function StatusBadge({ status }: { status: SaleStatus }) {
  const config = {
    Concluída: {
      classes: 'bg-primary/10 text-primary border-primary/20',
      dot: 'bg-primary shadow-[0_0_8px_#00dce5]',
      icon: null,
    },
    Pendente: {
      classes: 'bg-secondary/10 text-secondary border-secondary/20',
      dot: 'bg-secondary shadow-[0_0_8px_#a855f7]',
      icon: null,
    },
    Cancelada: {
      classes: 'bg-error/10 text-error border-error/20',
      dot: null,
      icon: 'cancel',
    },
  }
  const c = config[status]
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold uppercase tracking-wider ${c.classes}`}>
      {c.dot && <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />}
      {c.icon && <span className="material-symbols-outlined text-[14px]">{c.icon}</span>}
      {status}
    </span>
  )
}

function SaleRow({ sale }: { sale: Sale }) {
  const isCancelled = sale.status === 'Cancelada'
  return (
    <tr className={`hover:bg-slate-50 transition-colors group cursor-pointer ${isCancelled ? 'opacity-70 hover:opacity-100' : ''}`}>
      <td className="py-5 px-4">
        <div className="text-sm font-semibold text-on-surface">{formatDate(sale.date)}</div>
        <div className="text-xs text-on-surface-variant">{sale.time} BRT</div>
      </td>
      <td className="py-5 px-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-surface-container-highest border border-outline-variant flex items-center justify-center text-on-surface-variant font-bold text-sm">
            {sale.clientInitials || sale.clientName.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="text-sm font-bold text-on-surface group-hover:text-primary transition-colors">
              {sale.clientName}
            </div>
            <div className="text-xs text-on-surface-variant">{sale.clientEmail}</div>
          </div>
        </div>
      </td>
      <td className="py-5 px-4">
        <div className={`text-sm font-bold text-on-surface ${isCancelled ? 'line-through decoration-error/50' : ''}`}>
          {sale.propertyName}
        </div>
        <div className="text-xs text-on-surface-variant flex items-center gap-1">
          <span className="material-symbols-outlined text-[14px]">location_on</span>
          {sale.propertyLocation}
        </div>
      </td>
      <td className="py-5 px-4">
        <div className={`text-base font-black tracking-tight ${isCancelled ? 'text-on-surface-variant' : 'text-on-surface'}`}>
          {formatCurrency(sale.value)}
        </div>
        {sale.commission > 0 && (
          <div className="text-xs text-primary font-medium">
            Com: {formatCurrency(sale.commission)}
          </div>
        )}
        {isCancelled && (
          <div className="text-xs text-error font-medium">Lost Deal</div>
        )}
      </td>
      <td className="py-5 px-4 text-right">
        <StatusBadge status={sale.status} />
      </td>
    </tr>
  )
}

export default function VendasPage() {
  const [sales, setSales] = useState<Sale[]>([])
  const [filter, setFilter] = useState<Filter>('All')
  const [loading, setLoading] = useState(true)
  const [showNewSale, setShowNewSale] = useState(false)
  const [page, setPage] = useState(1)
  const perPage = 8

  const loadSales = useCallback(async () => {
    setLoading(true)
    const data = await getSales(filter === 'All' ? undefined : filter)
    setSales(data)
    setPage(1)
    setLoading(false)
  }, [filter])

  useEffect(() => {
    loadSales()
  }, [loadSales])

  const concluded = sales.filter((s) => s.status === 'Concluída')
  const totalVolume = concluded.reduce((sum, s) => sum + s.value, 0)
  const pendingCommission = sales.filter((s) => s.status === 'Pendente').reduce((sum, s) => sum + s.commission, 0)
  const pendingCount = sales.filter((s) => s.status === 'Pendente').length

  const totalPages = Math.ceil(sales.length / perPage)
  const paginatedSales = sales.slice((page - 1) * perPage, page * perPage)

  const filters: Filter[] = ['All', 'Concluída', 'Pendente']

  return (
    <>
      {/* Desktop TopAppBar */}
      <header className="hidden md:flex bg-white/80 backdrop-blur-xl fixed top-0 left-72 right-0 z-50 justify-between items-center px-8 h-20 shadow-[0_4px_20px_rgba(0,0,0,0.05)] border-b border-outline-variant">
        <div className="text-2xl font-black tracking-tighter text-primary uppercase">Architect</div>
        <div className="flex-1 max-w-md mx-8">
          <div className="relative group">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant group-focus-within:text-primary transition-colors">
              search
            </span>
            <input
              className="w-full bg-surface-container-lowest neo-input border-none rounded-full py-2.5 pl-12 pr-4 text-sm text-on-surface placeholder:text-on-surface-variant focus:ring-0 transition-all outline-none"
              placeholder="Search sales, clients, or properties..."
              type="text"
            />
          </div>
        </div>
        <div className="flex items-center gap-6">
          <button className="text-on-surface-variant hover:text-on-surface transition-colors relative">
            <span className="material-symbols-outlined">notifications</span>
            <span className="absolute top-0 right-0 w-2 h-2 bg-primary rounded-full" />
          </button>
          <button className="text-on-surface-variant hover:text-on-surface transition-colors">
            <span className="material-symbols-outlined">chat_bubble</span>
          </button>
          <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-primary/20 hover:border-primary transition-colors cursor-pointer bg-gradient-to-br from-primary to-primary-container flex items-center justify-center text-white font-bold text-sm">
            AM
          </div>
        </div>
      </header>

      {/* Mobile TopBar */}
      <header className="md:hidden fixed top-0 w-full z-50 flex justify-between items-center px-6 h-20 bg-white/80 backdrop-blur-xl shadow-[0_4px_20px_rgba(0,0,0,0.05)] border-b border-black/5">
        <h1 className="text-2xl font-black tracking-tighter text-primary uppercase">Architect</h1>
        <div className="flex gap-4">
          <button className="text-on-surface-variant hover:bg-black/5 p-2 rounded-full transition-all duration-300">
            <span className="material-symbols-outlined">notifications</span>
          </button>
        </div>
      </header>

      <main className="flex-1 w-full pt-20 md:pt-28 pb-24 md:pb-8 px-4 md:px-8 overflow-y-auto h-screen bg-surface">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-on-surface to-on-surface-variant mb-2">
              Vendas
            </h2>
            <p className="text-on-surface-variant text-sm uppercase tracking-widest font-medium">
              Sales Management Portfolio
            </p>
          </div>
          <div className="flex items-center gap-4 self-start lg:self-auto">
            <div className="glass-panel rounded-2xl p-1 flex items-center shadow-sm">
              {filters.map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    filter === f
                      ? 'bg-white text-primary font-bold shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowNewSale(true)}
              className="px-6 py-3 bg-primary text-on-primary font-bold rounded-2xl shadow-[0_4px_12px_rgba(0,154,166,0.2)] hover:shadow-[0_8px_16px_rgba(0,154,166,0.3)] transition-all active:scale-95 flex items-center gap-2"
            >
              <span className="material-symbols-outlined font-bold">add</span>
              Nova Venda
            </button>
          </div>
        </div>

        {/* Metrics Bento */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="glass-panel rounded-3xl p-6 relative overflow-hidden group">
            <div className="absolute -right-10 -top-10 w-40 h-40 bg-primary/10 rounded-full blur-3xl group-hover:bg-primary/20 transition-all duration-500" />
            <div className="flex items-center justify-between mb-4 relative z-10">
              <span className="text-on-surface-variant text-xs font-bold uppercase tracking-widest">Total Volume (Mês)</span>
              <span className="material-symbols-outlined text-primary bg-primary/10 p-2 rounded-xl">trending_up</span>
            </div>
            <div className="text-4xl font-black tracking-tighter text-on-surface relative z-10 mb-2">
              {loading ? '—' : formatCurrency(totalVolume)}
            </div>
            <div className="text-sm font-medium text-primary flex items-center gap-1 relative z-10">
              <span className="material-symbols-outlined text-sm">arrow_upward</span>
              +12.5% vs last month
            </div>
          </div>
          <div className="glass-panel rounded-3xl p-6 relative overflow-hidden group">
            <div className="absolute -right-10 -top-10 w-40 h-40 bg-secondary/10 rounded-full blur-3xl group-hover:bg-secondary/20 transition-all duration-500" />
            <div className="flex items-center justify-between mb-4 relative z-10">
              <span className="text-on-surface-variant text-xs font-bold uppercase tracking-widest">Vendas Concluídas</span>
              <span className="material-symbols-outlined text-secondary bg-secondary/10 p-2 rounded-xl">task_alt</span>
            </div>
            <div className="text-4xl font-black tracking-tighter text-on-surface relative z-10 mb-2">
              {loading ? '—' : concluded.length}
            </div>
            <div className="text-sm font-medium text-secondary flex items-center gap-1 relative z-10">
              <span className="material-symbols-outlined text-sm">arrow_upward</span>
              +3 units closed
            </div>
          </div>
          <div className="glass-panel rounded-3xl p-6 relative overflow-hidden group">
            <div className="absolute -right-10 -top-10 w-40 h-40 bg-error/10 rounded-full blur-3xl group-hover:bg-error/20 transition-all duration-500" />
            <div className="flex items-center justify-between mb-4 relative z-10">
              <span className="text-on-surface-variant text-xs font-bold uppercase tracking-widest">Comissões Pendentes</span>
              <span className="material-symbols-outlined text-error bg-error/10 p-2 rounded-xl">hourglass_empty</span>
            </div>
            <div className="text-4xl font-black tracking-tighter text-on-surface relative z-10 mb-2">
              {loading ? '—' : formatCurrency(pendingCommission)}
            </div>
            <div className="text-sm font-medium text-on-surface-variant flex items-center gap-1 relative z-10">
              Across {pendingCount} pending deals
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-[2.5rem] p-6 lg:p-8 relative overflow-hidden shadow-xl border border-outline-variant/50">
          <div className="absolute top-0 left-1/4 w-1/2 h-full bg-primary/5 blur-[100px] pointer-events-none" />
          <div className="flex items-center justify-between mb-8 relative z-10">
            <h3 className="text-2xl font-bold tracking-tight text-on-surface">Recent Transactions</h3>
            <button className="text-on-surface-variant hover:text-on-surface transition-colors flex items-center gap-2 text-sm font-medium">
              <span className="material-symbols-outlined">filter_list</span>
              Advanced Filters
            </button>
          </div>
          <div className="overflow-x-auto relative z-10 pb-4">
            {loading ? (
              <div className="space-y-4">
                {[0,1,2,3].map((i) => (
                  <div key={i} className="h-16 bg-slate-100 rounded-2xl animate-pulse" />
                ))}
              </div>
            ) : (
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                  <tr className="border-b border-outline-variant">
                    <th className="py-4 px-4 text-on-surface-variant text-xs font-bold uppercase tracking-widest w-1/6">Date</th>
                    <th className="py-4 px-4 text-on-surface-variant text-xs font-bold uppercase tracking-widest w-1/4">Client</th>
                    <th className="py-4 px-4 text-on-surface-variant text-xs font-bold uppercase tracking-widest w-1/4">Property</th>
                    <th className="py-4 px-4 text-on-surface-variant text-xs font-bold uppercase tracking-widest w-1/6">Value</th>
                    <th className="py-4 px-4 text-on-surface-variant text-xs font-bold uppercase tracking-widest text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {paginatedSales.map((sale) => (
                    <SaleRow key={sale.id} sale={sale} />
                  ))}
                  {paginatedSales.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-16 text-center text-on-surface-variant">
                        Nenhuma venda encontrada.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
          {/* Pagination */}
          <div className="mt-6 flex items-center justify-between border-t border-outline-variant pt-4">
            <div className="text-xs font-medium text-on-surface-variant tracking-wider uppercase">
              Showing {Math.min((page - 1) * perPage + 1, sales.length)}–{Math.min(page * perPage, sales.length)} of {sales.length} deals
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="w-8 h-8 rounded-full bg-surface-container-lowest hover:bg-surface-variant flex items-center justify-center transition-colors text-on-surface-variant hover:text-on-surface disabled:opacity-40"
              >
                <span className="material-symbols-outlined text-sm">chevron_left</span>
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                    p === page
                      ? 'bg-primary/10 text-primary font-bold shadow-sm'
                      : 'bg-surface-container-lowest hover:bg-surface-variant text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages || totalPages === 0}
                className="w-8 h-8 rounded-full bg-surface-container-lowest hover:bg-surface-variant flex items-center justify-center transition-colors text-on-surface-variant hover:text-on-surface disabled:opacity-40"
              >
                <span className="material-symbols-outlined text-sm">chevron_right</span>
              </button>
            </div>
          </div>
        </div>
      </main>

      {showNewSale && (
        <NewSaleModal
          onClose={() => setShowNewSale(false)}
          onSuccess={loadSales}
        />
      )}
    </>
  )
}
