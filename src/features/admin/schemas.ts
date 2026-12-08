import { z } from 'zod'

export const adminMatchUpdateSchema = z.object({
  status: z.enum(['live', 'upcoming', 'finished']),
  minute_label: z.string().trim().min(1, 'Vui lòng nhập phút hoặc trạng thái'),
  home_score: z.number().int().min(0, 'Tỷ số không âm'),
  away_score: z.number().int().min(0, 'Tỷ số không âm'),
  home_possession: z.number().int().min(0, 'Từ 0 đến 100').max(100, 'Từ 0 đến 100'),
})

export const adminAddEventSchema = z.object({
  minute: z.number().int().min(0, 'Phút từ 0').max(130, 'Tối đa 130'),
  type: z.enum(['goal', 'yellow_card', 'red_card', 'substitution']),
  team: z.enum(['home', 'away']),
  player: z.string().trim().min(1, 'Vui lòng nhập tên cầu thủ'),
})

export type AdminMatchUpdateValues = z.infer<typeof adminMatchUpdateSchema>
export type AdminAddEventValues = z.infer<typeof adminAddEventSchema>
