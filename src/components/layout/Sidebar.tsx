'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import NewSaleModal from '@/components/vendas/NewSaleModal'

const navItems = [
  { href: '/', label: 'Dashboard', icon: 'dashboard' },
  { href: '/rankings', label: 'Rankings', icon: 'leaderboard' },
  { href: '/vendas', label: 'Sales', icon: 'payments' },
  { href: '/projects', label: 'Projects', icon: 'apartment' },
  { href: '/teams', label: 'Teams', icon: 'group' },
]

export default function Sidebar() {
  const pathname = usePathname()
  const [showNewSale, setShowNewSale] = useState(false)

  return (
    <>
      <nav className="hidden md:flex bg-white/40 h-screen w-72 rounded-r-3xl border-r border-white/80 shadow-[10px_0_30px_rgba(148,163,184,0.1)] fixed left-0 top-0 flex-col py-8 px-4 z-[60] backdrop-blur-xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-12 px-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-primary-container flex items-center justify-center text-white font-bold text-xl shadow-[0_4px_15px_rgba(0,220,229,0.3)]">
            L
          </div>
          <div>
            <h1 className="text-xl font-black text-on-surface tracking-tighter">Luminous</h1>
            <p className="text-xs text-on-surface-variant tracking-widest uppercase">Real Estate Elite</p>
          </div>
        </div>

        {/* Main Nav */}
        <div className="flex-1 space-y-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-200 font-['Inter'] text-sm font-medium uppercase tracking-widest ${
                  isActive
                    ? 'bg-white/60 text-primary-container shadow-[inset_0_1px_1px_rgba(255,255,255,0.8),0_4px_6px_rgba(148,163,184,0.1)]'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-white/40'
                }`}
              >
                <span
                  className="material-symbols-outlined"
                  style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}
                >
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </Link>
            )
          })}
        </div>

        {/* Footer */}
        <div className="mt-auto space-y-4 pt-8">
          <button
            onClick={() => setShowNewSale(true)}
            className="w-full bg-gradient-to-r from-primary to-primary-container text-white py-4 rounded-2xl font-bold tracking-wide shadow-[0_10px_20px_rgba(0,220,229,0.3)] hover:shadow-[0_15px_30px_rgba(0,220,229,0.4)] active:scale-95 transition-all duration-300 flex justify-center items-center gap-2"
          >
            <span className="material-symbols-outlined">add</span>
            New Sale
          </button>
          <div className="pt-4 space-y-2 border-t border-slate-200">
            <a
              href="#"
              className="flex items-center gap-4 px-4 py-2 text-on-surface-variant hover:text-on-surface transition-colors rounded-2xl text-xs"
            >
              <span className="material-symbols-outlined text-[20px]">settings</span>
              <span className="font-['Inter'] font-medium uppercase tracking-widest">Settings</span>
            </a>
            <a
              href="#"
              className="flex items-center gap-4 px-4 py-2 text-on-surface-variant hover:text-on-surface transition-colors rounded-2xl text-xs"
            >
              <span className="material-symbols-outlined text-[20px]">help_center</span>
              <span className="font-['Inter'] font-medium uppercase tracking-widest">Support</span>
            </a>
          </div>
        </div>
      </nav>

      {showNewSale && <NewSaleModal onClose={() => setShowNewSale(false)} />}
    </>
  )
}
