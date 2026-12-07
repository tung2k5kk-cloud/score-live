import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import gitignoreRaw from '../../.gitignore?raw'
import vercelRaw from '../../vercel.json?raw'
import { AuthContext, type AuthContextValue } from '@/features/auth/authContext'
import { HomePage } from '@/features/home/HomePage'

vi.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: vi.fn(),
      onAuthStateChange: vi.fn(),
      signOut: vi.fn(),
    },
  },
}))

function renderHome(authOverrides: Partial<AuthContextValue> = {}) {
  const value: AuthContextValue = {
    user: null,
    session: null,
    loading: false,
    signOut: vi.fn(),
    ...authOverrides,
  }
  return render(
    <AuthContext.Provider value={value}>
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    </AuthContext.Provider>,
  )
}

describe('Bước 1.5 — Khởi tạo dự án & Layout ScoreLive', () => {
  it('hiển thị đầy đủ Header, khu vực Dashboard ScoreLive và Footer', () => {
    renderHome()

    expect(screen.getByText('SCORELIVE')).toBeInTheDocument()
    expect(screen.getByText('Live')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Đăng nhập' })).toHaveAttribute('href', '/login')
    expect(screen.getByRole('link', { name: 'Đăng ký' })).toHaveAttribute('href', '/register')

    expect(screen.getByText('League Center')).toBeInTheDocument()
    expect(screen.getByText('Top Tournaments')).toBeInTheDocument()
    expect(screen.getByText('Match Momentum')).toBeInTheDocument()
    expect(screen.getByText('Live Events')).toBeInTheDocument()
    expect(screen.getByText('Stats Hub')).toBeInTheDocument()
    expect(screen.getByText(/ScoreLive\. Theo dõi tỷ số/i)).toBeInTheDocument()
  })

  it('cho phép chuyển tab INTERACTIVE và LEAGUE CENTER trên Header', async () => {
    const user = userEvent.setup()
    renderHome()

    const leagueTab = screen.getByRole('button', { name: 'LEAGUE CENTER' })
    await user.click(leagueTab)
    expect(leagueTab.className).toContain('ring-sky-400/50')
  })

  it('cấu hình .gitignore chặn .env* (trừ .env.example) và vercel.json rewrite SPA', () => {
    expect(gitignoreRaw).toContain('.env*')
    expect(gitignoreRaw).toContain('!.env.example')
    expect(gitignoreRaw).toContain('node_modules')
    expect(gitignoreRaw).toContain('dist')

    const vercelConfig = JSON.parse(vercelRaw) as {
      rewrites: Array<{ source: string; destination: string }>
    }
    expect(vercelConfig.rewrites).toEqual([{ source: '/(.*)', destination: '/' }])
  })
})
