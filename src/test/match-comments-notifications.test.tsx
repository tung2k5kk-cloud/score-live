import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthContext, type AuthContextValue } from '@/features/auth/authContext'
import { MatchCommentsSection } from '@/features/comments/components/MatchCommentsSection'
import { NotificationsPopover } from '@/features/notifications/components/NotificationsPopover'

const { mockSupabase, mockToast } = vi.hoisted(() => ({
  mockSupabase: {
    from: vi.fn(),
  },
  mockToast: {
    error: vi.fn(),
    success: vi.fn(),
  },
}))

vi.mock('@/lib/supabase', () => ({ supabase: mockSupabase }))
vi.mock('sonner', () => ({ toast: mockToast }))

type CommentRow = {
  id: string
  match_id: string
  user_id: string
  content: string
  created_at: string
  profiles: { username: string; role: 'user' | 'mod' | 'admin' } | null
}

function setupSupabaseMocks(options: {
  comments?: CommentRow[]
  commentsError?: { code: string; message: string } | null
  insertedComment?: CommentRow
  userRole?: 'user' | 'mod' | 'admin'
  notifications?: Array<{
    id: string
    title: string
    body: string
    match_id: string | null
    is_read: boolean
    created_at: string
  }>
}) {
  const commentOrder = vi.fn().mockResolvedValue({
    data: options.commentsError ? null : (options.comments ?? []),
    error: options.commentsError ?? null,
  })
  const commentEq = vi.fn(() => ({ order: commentOrder }))
  const commentSelect = vi.fn(() => ({ eq: commentEq }))

  const insertSingle = vi.fn().mockResolvedValue({
    data: options.insertedComment ?? null,
    error: null,
  })
  const insertSelect = vi.fn(() => ({ single: insertSingle }))
  const commentInsert = vi.fn(() => ({ select: insertSelect }))

  const deleteEq = vi.fn().mockResolvedValue({ error: null })
  const commentDelete = vi.fn(() => ({ eq: deleteEq }))

  const profileSingle = vi.fn().mockResolvedValue({
    data: { role: options.userRole ?? 'user' },
    error: null,
  })
  const profileEq = vi.fn(() => ({ single: profileSingle }))
  const profileSelect = vi.fn(() => ({ eq: profileEq }))

  const notifLimit = vi.fn().mockResolvedValue({
    data: options.notifications ?? [],
    error: null,
  })
  const notifOrder = vi.fn(() => ({ limit: notifLimit }))
  const notifEq = vi.fn(() => ({ order: notifOrder }))
  const notifSelect = vi.fn(() => ({ eq: notifEq }))
  const notifUpdateIn = vi.fn().mockResolvedValue({ error: null })
  const notifUpdate = vi.fn(() => ({ in: notifUpdateIn }))

  mockSupabase.from.mockImplementation((table: string) => {
    if (table === 'match_comments') {
      return {
        select: commentSelect,
        insert: commentInsert,
        delete: commentDelete,
      }
    }
    if (table === 'profiles') {
      return { select: profileSelect }
    }
    if (table === 'notifications') {
      return { select: notifSelect, update: notifUpdate }
    }
    return {}
  })

  return { commentInsert, deleteEq, notifUpdate, notifUpdateIn }
}

function renderComments(authOverrides: Partial<AuthContextValue> = {}) {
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
        <MatchCommentsSection matchId="mci-liv" matchTitle="Manchester City vs Liverpool" />
      </MemoryRouter>
    </AuthContext.Provider>,
  )
}

describe('Tầng C — Bình luận theo trận & Thông báo', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('khách chưa đăng nhập thấy danh sách bình luận và lời nhắc đăng nhập', async () => {
    setupSupabaseMocks({
      comments: [
        {
          id: 'c1',
          match_id: 'mci-liv',
          user_id: 'u-other',
          content: 'Trận này quá hay!',
          created_at: '2026-12-07T10:00:00Z',
          profiles: { username: 'haaland_fan', role: 'user' },
        },
      ],
    })

    renderComments()

    expect(await screen.findByText('Trận này quá hay!')).toBeInTheDocument()
    expect(screen.getByText('@haaland_fan')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Đăng nhập để bình luận' })).toHaveAttribute(
      'href',
      '/login',
    )
    expect(screen.queryByLabelText('Nội dung bình luận')).not.toBeInTheDocument()
  })

  it('user chưa xác minh email không được nhập bình luận', async () => {
    setupSupabaseMocks({ comments: [] })

    renderComments({
      user: { id: 'u1', email: 'unverified@scorelive.vn', email_confirmed_at: null } as never,
    })

    expect(
      await screen.findByText(/Bạn cần xác minh email trước khi gửi bình luận/i),
    ).toBeInTheDocument()
    expect(screen.queryByLabelText('Nội dung bình luận')).not.toBeInTheDocument()
  })

  it('user đã xác minh gửi bình luận hợp lệ (validate Zod) và xóa bình luận của mình', async () => {
    const user = userEvent.setup()
    const { commentInsert, deleteEq } = setupSupabaseMocks({
      comments: [],
      insertedComment: {
        id: 'c-new',
        match_id: 'mci-liv',
        user_id: 'u1',
        content: 'Man City ghi bàn đẹp quá!',
        created_at: '2026-12-07T10:05:00Z',
        profiles: { username: 'score_fan', role: 'user' },
      },
    })

    renderComments({
      user: {
        id: 'u1',
        email: 'fan@scorelive.vn',
        email_confirmed_at: '2026-12-07T09:00:00Z',
      } as never,
    })

    // Gửi rỗng -> báo lỗi Zod
    await user.click(screen.getByRole('button', { name: /Gửi bình luận/i }))
    expect(await screen.findByText('Vui lòng nhập nội dung bình luận')).toBeInTheDocument()
    expect(commentInsert).not.toHaveBeenCalled()

    // Gửi hợp lệ -> thêm vào danh sách
    await user.type(screen.getByLabelText('Nội dung bình luận'), 'Man City ghi bàn đẹp quá!')
    await user.click(screen.getByRole('button', { name: /Gửi bình luận/i }))

    await waitFor(() =>
      expect(commentInsert).toHaveBeenCalledWith({
        match_id: 'mci-liv',
        user_id: 'u1',
        content: 'Man City ghi bàn đẹp quá!',
      }),
    )
    expect(await screen.findByText('Man City ghi bàn đẹp quá!')).toBeInTheDocument()
    expect(mockToast.success).toHaveBeenCalledWith('Đã đăng bình luận')

    // Xóa bình luận của mình
    await user.click(screen.getByRole('button', { name: 'Xóa bình luận' }))
    await waitFor(() => expect(deleteEq).toHaveBeenCalledWith('id', 'c-new'))
    expect(screen.queryByText('Man City ghi bàn đẹp quá!')).not.toBeInTheDocument()
  })

  it('tài khoản mod được phép xóa bình luận của người khác', async () => {
    const user = userEvent.setup()
    const { deleteEq } = setupSupabaseMocks({
      userRole: 'mod',
      comments: [
        {
          id: 'c-spam',
          match_id: 'mci-liv',
          user_id: 'u-other',
          content: 'Bình luận spam',
          created_at: '2026-12-07T10:00:00Z',
          profiles: { username: 'other_user', role: 'user' },
        },
      ],
    })

    renderComments({
      user: {
        id: 'u-mod',
        email: 'mod@scorelive.vn',
        email_confirmed_at: '2026-12-07T09:00:00Z',
      } as never,
    })

    expect(await screen.findByText('Bình luận spam')).toBeInTheDocument()
    const deleteBtn = await screen.findByRole('button', { name: 'Xóa bình luận' })
    await user.click(deleteBtn)
    await waitFor(() => expect(deleteEq).toHaveBeenCalledWith('id', 'c-spam'))
  })

  it('hiển thị thông báo hướng dẫn gọn gàng nếu bảng match_comments chưa chạy SQL migration', async () => {
    setupSupabaseMocks({
      commentsError: { code: 'PGRST205', message: 'table not found' },
    })

    renderComments()
    expect(
      await screen.findByText(/002_match_comments_notifications\.sql/i),
    ).toBeInTheDocument()
  })

  it('NotificationsPopover tải thông báo cá nhân và đánh dấu tất cả đã đọc', async () => {
    const user = userEvent.setup()
    const { notifUpdate, notifUpdateIn } = setupSupabaseMocks({
      notifications: [
        {
          id: 'n1',
          title: 'Trận Vietnam vs Thailand sắp bắt đầu',
          body: 'Bóng lăn lúc 20:00 hôm nay',
          match_id: 'vn-th',
          is_read: false,
          created_at: '2026-12-07T10:00:00Z',
        },
      ],
    })

    render(
      <AuthContext.Provider
        value={{
          user: { id: 'u1', email: 'fan@scorelive.vn' } as never,
          session: {} as never,
          loading: false,
          signOut: vi.fn(),
        }}
      >
        <NotificationsPopover />
      </AuthContext.Provider>,
    )

    await user.click(screen.getByRole('button', { name: 'Thông báo' }))
    expect(await screen.findByText('Trận Vietnam vs Thailand sắp bắt đầu')).toBeInTheDocument()
    expect(screen.getByText('Thông báo (1)')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Đánh dấu đã đọc/i }))
    await waitFor(() => expect(notifUpdate).toHaveBeenCalledWith({ is_read: true }))
    expect(notifUpdateIn).toHaveBeenCalledWith('id', ['n1'])
    expect(screen.getByText('Thông báo (0)')).toBeInTheDocument()
  })
})
