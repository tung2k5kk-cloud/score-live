import { Button } from '@/components/ui/button'

/** Top navigation bar with brand logo and guest auth action buttons. */
export function Header() {
  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <a href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="inline-flex size-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
            SL
          </span>
          <span className="text-lg">ScoreLive</span>
        </a>

        <div className="flex items-center gap-2">
          <Button type="button" variant="outline">
            Đăng nhập
          </Button>
          <Button type="button">Đăng ký</Button>
        </div>
      </div>
    </header>
  )
}
