/** Maps Supabase Auth error messages to user-friendly Vietnamese text. */
export function mapAuthError(message: string): string {
  const m = message.toLowerCase()
  if (m.includes('invalid login credentials')) return 'Email hoặc mật khẩu không đúng'
  if (m.includes('email not confirmed')) return 'Bạn chưa xác minh email. Hãy kiểm tra hộp thư'
  if (m.includes('rate limit') || m.includes('too many')) {
    return 'Bạn thao tác quá nhanh, vui lòng thử lại sau ít phút'
  }
  if (m.includes('same password') || m.includes('different from the old password')) {
    return 'Mật khẩu mới phải khác mật khẩu cũ'
  }
  if (m.includes('password should be')) return 'Mật khẩu chưa đủ mạnh'
  return 'Đã có lỗi xảy ra, vui lòng thử lại'
}
