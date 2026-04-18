'use client'

import TopBar from '@/components/layout/TopBar'

export default function ProjectsPage() {
  return (
    <>
      <TopBar />
      <div className="p-6 md:p-10 mt-20 md:mt-0 max-w-7xl mx-auto w-full">
        <h2 className="text-4xl md:text-5xl font-black tracking-tight text-on-surface mb-4">Projects</h2>
        <p className="text-on-surface-variant">Empreendimentos e portfólio — em breve.</p>
      </div>
    </>
  )
}
