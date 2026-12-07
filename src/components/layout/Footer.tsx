/** Application footer displayed at the bottom of every page. */
export function Footer() {
  return (
    <footer className="border-t bg-background">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:px-6">
        <p>© {new Date().getFullYear()} ScoreLive. Theo dõi tỷ số bóng đá trực tiếp.</p>
        <p>Tài liệu triển khai: AUTH_WORKFLOW.md</p>
      </div>
    </footer>
  )
}
