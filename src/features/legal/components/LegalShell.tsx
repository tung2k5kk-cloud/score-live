import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { MainLayout } from '@/components/layout/MainLayout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

type LegalShellProps = {
  title: string
  updatedAt: string
  children: ReactNode
}

/** Shared dark-neon glass container for ScoreLive legal and policy pages. */
export function LegalShell({ title, updatedAt, children }: LegalShellProps) {
  return (
    <MainLayout>
      <div className="mx-auto max-w-3xl py-4">
        <Card className="border border-sky-400/25 bg-[#121738]/90 shadow-[0_0_32px_rgba(56,189,248,0.1)] backdrop-blur-md">
          <CardHeader className="border-b border-white/10 pb-4">
            <CardTitle className="text-xl font-bold text-white">{title}</CardTitle>
            <CardDescription className="text-xs text-slate-400">
              Cập nhật lần cuối: {updatedAt}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5 pt-5 text-sm leading-relaxed text-slate-200">
            {children}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs">
              <Link to="/" className="font-medium text-sky-300 hover:underline">
                ← Quay lại trang chủ ScoreLive
              </Link>
              <Link to="/register" className="font-medium text-pink-300 hover:underline">
                Đi tới trang Đăng ký →
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  )
}
