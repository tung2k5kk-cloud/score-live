import type { ReactNode } from 'react'
import { Footer } from './Footer'
import { Header } from './Header'

/** Shared dark-cosmic page shell with ambient neon glows, header, and footer. */
export function MainLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-[#080b20] text-slate-100">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-0 bg-[radial-gradient(ellipse_at_top_left,rgba(56,189,248,0.16),transparent_45%),radial-gradient(ellipse_at_top_right,rgba(236,72,153,0.14),transparent_45%),radial-gradient(ellipse_at_bottom,rgba(99,102,241,0.14),transparent_50%)]"
      />
      <Header />
      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        {children}
      </main>
      <Footer />
    </div>
  )
}
