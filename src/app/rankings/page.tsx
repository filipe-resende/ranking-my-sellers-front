'use client'

import { useEffect, useState } from 'react'
import { getRanking } from '@/services'
import { RankedSeller } from '@/types'

type Period = 'Mensal' | 'Trimestral' | 'Anual'

function formatCurrency(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`
  if (value >= 1_000) return `$${(value / 1_000).toFixed(0)}k`
  return `$${value}`
}

function PodiumCard({
  seller,
  rank,
}: {
  seller: RankedSeller
  rank: 1 | 2 | 3
}) {
  const styles = {
    1: {
      wrapper: 'glass-card rounded-3xl p-8 gold-glow order-1 md:order-2 flex flex-col items-center text-center relative md:-translate-y-4',
      badge: 'absolute -top-8 bg-white border border-[rgba(255,215,0,0.6)] w-16 h-16 rounded-full flex items-center justify-center text-2xl font-black text-[#d4af37] shadow-[0_8px_20px_rgba(255,215,0,0.3)]',
      imgBorder: 'border-4 border-[#d4af37]/60',
      imgSize: 'w-24 h-24',
      nameClass: 'text-2xl font-bold text-on-surface mb-1',
      roleClass: 'text-sm text-[#00696e] mb-5 uppercase tracking-widest font-semibold',
      valueClass: 'text-3xl font-black text-[#d4af37] tracking-tighter mb-2',
      boxClass: 'w-full bg-white/80 rounded-2xl p-5 ghost-border shadow-[inset_0_2px_4px_rgba(255,255,255,0.9)]',
      showTrend: true,
    },
    2: {
      wrapper: 'glass-card rounded-3xl p-6 silver-glow order-2 md:order-1 flex flex-col items-center text-center relative mt-8 md:mt-0',
      badge: 'absolute -top-6 bg-white border border-[rgba(192,192,192,0.5)] w-12 h-12 rounded-full flex items-center justify-center text-lg font-black text-[#888888] shadow-[0_4px_10px_rgba(192,192,192,0.3)]',
      imgBorder: 'border-2 border-[silver]/50',
      imgSize: 'w-20 h-20',
      nameClass: 'text-xl font-bold text-on-surface mb-1',
      roleClass: 'text-sm text-on-surface-variant mb-4 uppercase tracking-widest',
      valueClass: 'text-2xl font-black text-[#7a7a7a] tracking-tight',
      boxClass: 'w-full bg-white/60 rounded-2xl p-4 ghost-border shadow-[inset_0_2px_4px_rgba(255,255,255,0.8)]',
      showTrend: false,
    },
    3: {
      wrapper: 'glass-card rounded-3xl p-6 bronze-glow order-3 flex flex-col items-center text-center relative mt-8 md:mt-0',
      badge: 'absolute -top-6 bg-white border border-[rgba(205,127,50,0.5)] w-12 h-12 rounded-full flex items-center justify-center text-lg font-black text-[#b06a24] shadow-[0_4px_10px_rgba(205,127,50,0.2)]',
      imgBorder: 'border-2 border-[#cd7f32]/50',
      imgSize: 'w-20 h-20',
      nameClass: 'text-xl font-bold text-on-surface mb-1',
      roleClass: 'text-sm text-on-surface-variant mb-4 uppercase tracking-widest',
      valueClass: 'text-2xl font-black text-[#b06a24] tracking-tight',
      boxClass: 'w-full bg-white/60 rounded-2xl p-4 ghost-border shadow-[inset_0_2px_4px_rgba(255,255,255,0.8)]',
      showTrend: false,
    },
  }

  const s = styles[rank]

  return (
    <div className={s.wrapper}>
      <div className={s.badge}>{rank}</div>
      <div className={`${rank === 1 ? 'relative mb-4' : 'mb-4'}`}>
        {rank === 1 && (
          <div className="absolute inset-0 bg-[rgba(255,215,0,0.3)] blur-xl rounded-full" />
        )}
        <div
          className={`${s.imgSize} rounded-full ${s.imgBorder} flex items-center justify-center text-white font-bold text-xl relative z-10`}
          style={{ background: seller.team.color }}
        >
          {seller.initials}
        </div>
      </div>
      <h3 className={s.nameClass}>{seller.name}</h3>
      <p className={s.roleClass}>{seller.role}</p>
      <div className={s.boxClass}>
        <div className="text-sm text-on-surface-variant mb-1 uppercase tracking-wide">Total Volume</div>
        <div className={s.valueClass}>{formatCurrency(seller.totalVolume)}</div>
        {s.showTrend && (
          <div className="text-xs text-[#b5952f] flex items-center justify-center gap-1 font-medium mt-2">
            <span className="material-symbols-outlined text-[14px]">trending_up</span>
            +12% vs last quarter
          </div>
        )}
      </div>
    </div>
  )
}

function LeaderboardRow({ seller }: { seller: RankedSeller }) {
  return (
    <div className="glass-card rounded-2xl p-4 flex items-center gap-4 hover:bg-white/80 transition-colors cursor-pointer group ghost-border shadow-sm">
      <div className="w-8 text-center text-on-surface-variant font-bold text-lg group-hover:text-[#00696e] transition-colors">
        {seller.rank}
      </div>
      <div
        className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-sm"
        style={{ background: seller.team.color }}
      >
        {seller.initials}
      </div>
      <div className="flex-1">
        <h4 className="font-bold text-on-surface text-lg">{seller.name}</h4>
        <p className="text-xs text-on-surface-variant uppercase tracking-wide">{seller.team.name}</p>
      </div>
      <div className="text-right hidden md:block px-6 border-r border-outline-variant/50">
        <div className="text-xs text-on-surface-variant mb-1">Conv. Rate</div>
        <div className="font-bold text-[#615b71]">{seller.conversionRate}%</div>
      </div>
      <div className="text-right">
        <div className="text-xs text-on-surface-variant mb-1">Volume</div>
        <div className="font-bold text-[#00696e] text-xl tracking-tight">{formatCurrency(seller.totalVolume)}</div>
      </div>
    </div>
  )
}

export default function RankingsPage() {
  const [ranking, setRanking] = useState<RankedSeller[]>([])
  const [period, setPeriod] = useState<Period>('Trimestral')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    getRanking().then((data) => {
      setRanking(data)
      setLoading(false)
    })
  }, [period])

  const top3 = ranking.slice(0, 3)
  const rest = ranking.slice(3)

  return (
    <main className="flex-1 md:ml-0 pt-24 md:pt-12 px-6 md:px-12 pb-24 min-h-screen">
      {/* Header & Filters */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
        <div>
          <h2 className="text-4xl md:text-5xl font-black tracking-tighter text-on-surface mb-2">Agent Rankings</h2>
          <p className="text-on-surface-variant font-medium tracking-wide">Elite Performance Matrix</p>
        </div>
        <div className="flex bg-white/50 rounded-2xl p-1 ghost-border shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)]">
          {(['Mensal', 'Trimestral', 'Anual'] as Period[]).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-6 py-2 rounded-xl text-sm transition-colors ${
                period === p
                  ? 'font-bold bg-[#00dce5] text-white shadow-[0_4px_10px_rgba(0,220,229,0.3)]'
                  : 'font-semibold text-on-surface-variant hover:text-on-surface hover:bg-white/50'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {[0, 1, 2].map((i) => (
            <div key={i} className="glass-card rounded-3xl p-8 h-64 animate-pulse ghost-border" />
          ))}
        </div>
      ) : (
        <>
          {/* Top 3 Podium */}
          {top3.length >= 3 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 items-end">
              <PodiumCard seller={top3[1]} rank={2} />
              <PodiumCard seller={top3[0]} rank={1} />
              <PodiumCard seller={top3[2]} rank={3} />
            </div>
          )}

          {/* Leaderboard */}
          {rest.length > 0 && (
            <div className="bg-white/50 rounded-[2.5rem] p-4 md:p-8 ambient-shadow ghost-border backdrop-blur-xl">
              <h3 className="text-xl font-bold mb-6 text-on-surface px-2">
                The Vanguard{' '}
                <span className="text-on-surface-variant text-sm font-normal ml-2">
                  Positions 4-{ranking.length}
                </span>
              </h3>
              <div className="flex flex-col gap-3">
                {rest.map((seller) => (
                  <LeaderboardRow key={seller.id} seller={seller} />
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Mobile bottom padding */}
      <div className="h-24 md:hidden" />
    </main>
  )
}
