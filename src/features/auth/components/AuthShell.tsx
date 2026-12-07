import type { ReactNode } from 'react'
import { MainLayout } from '@/components/layout/MainLayout'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

type AuthShellProps = {
  title: string
  description: string
  children: ReactNode
}

/** Centered dark-neon glass card wrapper shared by all authentication pages. */
export function AuthShell({ title, description, children }: AuthShellProps) {
  return (
    <MainLayout>
      <div className="mx-auto flex min-h-[calc(100vh-11rem)] max-w-md items-center justify-center py-6">
        <Card className="w-full border border-sky-400/25 bg-[#121738]/90 shadow-[0_0_36px_rgba(56,189,248,0.12)] backdrop-blur-md">
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl font-bold text-white">{title}</CardTitle>
            <CardDescription className="text-slate-300">{description}</CardDescription>
          </CardHeader>
          <CardContent>{children}</CardContent>
        </Card>
      </div>
    </MainLayout>
  )
}
