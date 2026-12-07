import type { ReactNode } from 'react'
import { Footer } from './Footer'
import { Header } from './Header'

/** Shared page shell with sticky footer, header, and centered content container. */
export function MainLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-muted/20">
      <Header />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {children}
      </main>
      <Footer />
    </div>
  )
}
