import type { Metadata } from 'next'
import './globals.css'
import Sidebar from '@/components/layout/Sidebar'
import MobileNav from '@/components/layout/MobileNav'

export const metadata: Metadata = {
  title: 'Luminous — Real Estate Elite',
  description: 'Imobi Performance Suite',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className="light">
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap"
        />
      </head>
      <body className="bg-surface text-on-surface antialiased overflow-x-hidden min-h-screen flex">
        <Sidebar />
        <div className="flex-1 md:ml-72 min-h-screen flex flex-col relative pb-20 md:pb-0">
          {children}
        </div>
        <MobileNav />
      </body>
    </html>
  )
}
