import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const rootDir = path.resolve(import.meta.dirname, '..')

describe('Tầng C — Hợp đồng SQL & RLS cho match_comments và notifications', () => {
  it('002_match_comments_notifications.sql dùng profiles(id) làm khóa ngoại và bật RLS đầy đủ', () => {
    const sql = fs.readFileSync(
      path.join(rootDir, 'supabase', 'migrations', '002_match_comments_notifications.sql'),
      'utf-8',
    )
    const normalized = sql.replace(/\s+/g, ' ').toLowerCase()

    expect(normalized).toContain('create or replace function public.is_email_confirmed()')
    expect(normalized).toContain('create table public.match_comments')
    expect(normalized).toContain('references public.profiles(id) on delete cascade')
    expect(normalized).toContain('alter table public.match_comments enable row level security')
    expect(normalized).toContain('create policy "match_comments_insert_verified"')
    expect(normalized).toContain('public.is_email_confirmed()')
    expect(normalized).toContain('create policy "match_comments_delete_own_or_staff"')

    expect(normalized).toContain('create table public.notifications')
    expect(normalized).toContain('alter table public.notifications enable row level security')
    expect(normalized).toContain('revoke update on public.notifications from authenticated, anon')
    expect(normalized).toContain('grant update (is_read) on public.notifications to authenticated')
  })
})
