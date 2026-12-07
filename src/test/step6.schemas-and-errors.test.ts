import { describe, expect, it } from 'vitest'
import { mapAuthError } from '@/features/auth/mapAuthError'
import {
  forgotSchema,
  loginSchema,
  registerSchema,
  resetSchema,
  updateProfileSchema,
} from '@/features/auth/schemas'

describe('Bước 6 — Zod Schemas & Hàm dịch lỗi tiếng Việt (mapAuthError)', () => {
  describe('registerSchema', () => {
    const validPayload = {
      username: 'score_fan_01',
      email: 'fan@scorelive.vn',
      password: 'Password1',
      confirmPassword: 'Password1',
      acceptTerms: true as const,
    }

    it('chấp nhận dữ liệu hợp lệ', () => {
      expect(registerSchema.safeParse(validPayload).success).toBe(true)
    })

    it('từ chối username quá ngắn, quá dài, có dấu cách hoặc ký tự đặc biệt', () => {
      expect(registerSchema.safeParse({ ...validPayload, username: 'ab' }).success).toBe(false)
      expect(
        registerSchema.safeParse({ ...validPayload, username: 'a'.repeat(21) }).success,
      ).toBe(false)
      expect(
        registerSchema.safeParse({ ...validPayload, username: 'fan bongda' }).success,
      ).toBe(false)
      expect(
        registerSchema.safeParse({ ...validPayload, username: 'nguyễn_văn' }).success,
      ).toBe(false)
    })

    it('từ chối email không hợp lệ và mật khẩu yếu', () => {
      expect(registerSchema.safeParse({ ...validPayload, email: 'not-email' }).success).toBe(false)
      expect(registerSchema.safeParse({ ...validPayload, password: 'short1' }).success).toBe(false)
      expect(
        registerSchema.safeParse({ ...validPayload, password: 'onlyletters' }).success,
      ).toBe(false)
      expect(registerSchema.safeParse({ ...validPayload, password: '12345678' }).success).toBe(
        false,
      )
    })

    it('từ chối khi mật khẩu nhập lại không khớp hoặc chưa đồng ý điều khoản', () => {
      const mismatch = registerSchema.safeParse({
        ...validPayload,
        confirmPassword: 'Password2',
      })
      expect(mismatch.success).toBe(false)
      if (!mismatch.success) {
        expect(mismatch.error.issues[0]?.message).toBe('Mật khẩu nhập lại không khớp')
      }

      const terms = registerSchema.safeParse({
        ...validPayload,
        acceptTerms: false,
      })
      expect(terms.success).toBe(false)
      if (!terms.success) {
        expect(terms.error.issues[0]?.message).toBe('Bạn cần đồng ý điều khoản')
      }
    })
  })

  describe('loginSchema, forgotSchema, resetSchema, updateProfileSchema', () => {
    it('kiểm tra loginSchema', () => {
      expect(loginSchema.safeParse({ email: 'a@b.com', password: 'x' }).success).toBe(true)
      expect(loginSchema.safeParse({ email: 'a@b.com', password: '' }).success).toBe(false)
      expect(loginSchema.safeParse({ email: 'bad', password: 'x' }).success).toBe(false)
    })

    it('kiểm tra forgotSchema và resetSchema', () => {
      expect(forgotSchema.safeParse({ email: 'a@b.com' }).success).toBe(true)
      expect(forgotSchema.safeParse({ email: 'bad' }).success).toBe(false)

      expect(
        resetSchema.safeParse({ password: 'Password1', confirmPassword: 'Password1' }).success,
      ).toBe(true)
      expect(
        resetSchema.safeParse({ password: 'Password1', confirmPassword: 'Password2' }).success,
      ).toBe(false)
    })

    it('kiểm tra updateProfileSchema', () => {
      expect(updateProfileSchema.safeParse({ username: 'vip_user_9' }).success).toBe(true)
      expect(updateProfileSchema.safeParse({ username: 'a!' }).success).toBe(false)
    })
  })

  describe('mapAuthError', () => {
    it('dịch chính xác các thông báo lỗi Supabase sang tiếng Việt', () => {
      expect(mapAuthError('Invalid login credentials')).toBe('Email hoặc mật khẩu không đúng')
      expect(mapAuthError('Email not confirmed')).toBe(
        'Bạn chưa xác minh email. Hãy kiểm tra hộp thư',
      )
      expect(mapAuthError('Email rate limit exceeded')).toBe(
        'Bạn thao tác quá nhanh, vui lòng thử lại sau ít phút',
      )
      expect(mapAuthError('Too many requests')).toBe(
        'Bạn thao tác quá nhanh, vui lòng thử lại sau ít phút',
      )
      expect(mapAuthError('Password should be at least 8 characters')).toBe(
        'Mật khẩu chưa đủ mạnh',
      )
      expect(mapAuthError('New password should be different from the old password')).toBe(
        'Mật khẩu mới phải khác mật khẩu cũ',
      )
      expect(mapAuthError('Cannot reuse same password')).toBe(
        'Mật khẩu mới phải khác mật khẩu cũ',
      )
      expect(mapAuthError('Unexpected server error')).toBe('Đã có lỗi xảy ra, vui lòng thử lại')
    })
  })
})
