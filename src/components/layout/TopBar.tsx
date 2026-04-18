'use client'

export default function TopBar() {
  return (
    <>
      {/* Mobile TopBar */}
      <header className="md:hidden fixed top-0 w-full z-50 flex justify-between items-center px-6 h-20 bg-white/80 backdrop-blur-xl shadow-[0_4px_20px_rgba(148,163,184,0.1)] border-b border-white/50">
        <div className="text-xl font-black tracking-tighter text-on-surface uppercase">Architect</div>
        <div className="flex items-center gap-4">
          <button className="text-on-surface-variant hover:text-on-surface hover:bg-white/50 p-2 rounded-full transition-all duration-300">
            <span className="material-symbols-outlined">notifications</span>
          </button>
          <div className="w-10 h-10 rounded-full overflow-hidden border border-white/50 shadow-sm bg-gradient-to-br from-primary to-primary-container flex items-center justify-center text-white font-bold text-sm">
            AM
          </div>
        </div>
      </header>

      {/* Desktop TopBar */}
      <header className="hidden md:flex sticky top-0 w-full z-40 justify-between items-center px-10 h-24 bg-surface/60 backdrop-blur-md">
        <div className="relative w-96 neomorph-inner rounded-full overflow-hidden flex items-center px-4 py-1">
          <span className="material-symbols-outlined text-on-surface-variant">search</span>
          <input
            className="w-full bg-transparent border-none text-on-surface placeholder:text-on-surface-variant/70 focus:ring-0 py-2 text-sm outline-none"
            placeholder="Search properties, clients..."
            type="text"
          />
        </div>
        <div className="flex items-center gap-6">
          <div className="flex gap-2">
            <button className="w-12 h-12 rounded-full neomorph-button flex items-center justify-center text-on-surface-variant hover:text-primary transition-all">
              <span className="material-symbols-outlined">chat_bubble</span>
            </button>
            <button className="w-12 h-12 rounded-full neomorph-button flex items-center justify-center text-on-surface-variant hover:text-primary transition-all relative">
              <span className="absolute top-3 right-3 w-2 h-2 bg-primary rounded-full shadow-[0_0_5px_rgba(0,220,229,0.5)]"></span>
              <span className="material-symbols-outlined">notifications</span>
            </button>
          </div>
          <div className="flex items-center gap-4 pl-6 border-l border-slate-200">
            <div className="text-right">
              <p className="text-sm font-semibold text-on-surface">Alex Mercer</p>
              <p className="text-xs text-on-surface-variant">Senior Broker</p>
            </div>
            <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white shadow-[0_4px_10px_rgba(148,163,184,0.3)] bg-gradient-to-br from-primary to-primary-container flex items-center justify-center text-white font-bold">
              AM
            </div>
          </div>
        </div>
      </header>
    </>
  )
}
