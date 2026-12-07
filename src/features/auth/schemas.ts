import { z } from 'zod'

const username = z
  .string()
  .min(3, 'Tên hiển thị tối thiểu 3 ký tự')
  .max(20, 'Tên hiển thị tối đa 20 ký tự')
  .regex(/^[a-zA-Z0-9_]+$/, 'Chỉ dùng chữ không dấu, số và dấu gạch dưới')

const password = z
  .string()
  .min(8, 'Mật khẩu tối thiểu 8 ký tự')
  .regex(/[A-Za-z]/, 'Cần có ít nhất 1 chữ cái')
  .regex(/[0-9]/, 'Cần có ít nhất 1 chữ số')

export const registerSchema = z
  .object({
    username,
    email: z.string().email('Email không hợp lệ'),
    password,
    confirmPassword: z.string(),
    acceptTerms: z.literal(true, { error: 'Bạn cần đồng ý điều khoản' }),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Mật khẩu nhập lại không khớp',
  })

export const loginSchema = z.object({
  email: z.string().email('Email không hợp lệ'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu'),
})

export const forgotSchema = z.object({
  email: z.string().email('Email không hợp lệ'),
})

export const resetSchema = z
  .object({ password, confirmPassword: z.string() })
  .refine((v) => v.password === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Mật khẩu nhập lại không khớp',
  })

export const updateProfileSchema = z.object({
  username,
})

export type RegisterValues = z.infer<typeof registerSchema>
export type LoginValues = z.infer<typeof loginSchema>
export type ForgotValues = z.infer<typeof forgotSchema>
export type ResetValues = z.infer<typeof resetSchema>
export type UpdateProfileValues = z.infer<typeof updateProfileSchema>
