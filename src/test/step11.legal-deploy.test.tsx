import { render, screen } from '@testing-library/react'
import { MemoryRouter, RouterProvider, createMemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { Footer } from '@/components/layout/Footer'
import { AuthContext, type AuthContextValue } from '@/features/auth/authContext'
import { RegisterPage } from '@/features/auth/pages/RegisterPage'
import { PrivacyPage } from '@/features/legal/pages/PrivacyPage'
import { TermsPage } from '@/features/legal/pages/TermsPage'

vi.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      signUp: vi.fn(),
      resend: vi.fn(),
      signInWithOAuth: vi.fn(),
    },
  },
}))

const guestAuth: AuthContextValue = {
  user: null,
  session: null,
  loading: false,
  signOut: vi.fn(),
}

describe('Bước 11 — Trang Điều khoản (/terms), Chính sách (/privacy) & Chuẩn bị Deploy', () => {
  it('TermsPage hiển thị nội dung điều khoản và liên kết quay lại', () => {
    render(
      <AuthContext.Provider value={guestAuth}>
        <MemoryRouter>
          <TermsPage />
        </MemoryRouter>
      </AuthContext.Provider>,
    )

    expect(screen.getByText('Điều khoản sử dụng ScoreLive')).toBeInTheDocument()
    expect(screen.getByText('3. Quy tắc bình luận văn minh')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Quay lại trang chủ/i })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: /Đi tới trang Đăng ký/i })).toHaveAttribute(
      'href',
      '/register',
    )
  })

  it('PrivacyPage hiển thị chính sách riêng tư và liên kết quay lại', () => {
    render(
      <AuthContext.Provider value={guestAuth}>
        <MemoryRouter>
          <PrivacyPage />
        </MemoryRouter>
      </AuthContext.Provider>,
    )

    expect(screen.getByText('Chính sách riêng tư ScoreLive')).toBeInTheDocument()
    expect(screen.getByText('3. Bảo mật & Kiểm soát truy cập')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Quay lại trang chủ/i })).toHaveAttribute('href', '/')
  })

  it('RegisterPage gắn link tới /terms và /privacy ngay cạnh checkbox điều khoản', () => {
    render(
      <AuthContext.Provider value={guestAuth}>
        <MemoryRouter>
          <RegisterPage />
        </MemoryRouter>
      </AuthContext.Provider>,
    )

    expect(screen.getByRole('link', { name: 'điều khoản sử dụng' })).toHaveAttribute(
      'href',
      '/terms',
    )
    expect(screen.getByRole('link', { name: 'chính sách bảo mật' })).toHaveAttribute(
      'href',
      '/privacy',
    )
  })

  it('Footer hiển thị liên kết tới /terms và /privacy', () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>,
    )

    expect(screen.getByRole('link', { name: 'Điều khoản sử dụng' })).toHaveAttribute(
      'href',
      '/terms',
    )
    expect(screen.getByRole('link', { name: 'Chính sách riêng tư' })).toHaveAttribute(
      'href',
      '/privacy',
    )
  })

  it('Router điều hướng đúng vào /terms và /privacy', () => {
    const testRouter = createMemoryRouter(
      [
        { path: '/terms', element: <TermsPage /> },
        { path: '/privacy', element: <PrivacyPage /> },
      ],
      { initialEntries: ['/privacy'] },
    )

    render(
      <AuthContext.Provider value={guestAuth}>
        <RouterProvider router={testRouter} />
      </AuthContext.Provider>,
    )

    expect(screen.getByText('Chính sách riêng tư ScoreLive')).toBeInTheDocument()
  })
})
