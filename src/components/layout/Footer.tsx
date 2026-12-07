import { Link } from 'react-router-dom'

/** Application footer displayed at the bottom of every page. */
export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#080b20]/90">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-slate-400 sm:flex-row sm:px-6">
        <p>© {new Date().getFullYear()} ScoreLive. Theo dõi tỷ số &amp; thống kê bóng đá trực tiếp.</p>
        <div className="flex items-center gap-4">
          <Link to="/terms" className="transition hover:text-sky-300">
            Điều khoản sử dụng
          </Link>
          <Link to="/privacy" className="transition hover:text-sky-300">
            Chính sách riêng tư
          </Link>
        </div>
      </div>
    </footer>
  )
}
