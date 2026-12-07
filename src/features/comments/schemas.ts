import { z } from 'zod'

export const commentSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập nội dung bình luận')
    .max(500, 'Bình luận tối đa 500 ký tự'),
})

export type CommentValues = z.infer<typeof commentSchema>
