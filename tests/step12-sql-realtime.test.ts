import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const rootDir = path.resolve(import.meta.dirname, '..')

describe('Tầng D — Hợp đồng SQL bảng matches, phân quyền Admin/Mod và Realtime', () => {
  it('003_matches_realtime.sql tạo matches, RLS cho admin/mod, seed dữ liệu và bật supabase_realtime', () => {
    const sql = fs.readFileSync(
      path.join(rootDir, 'supabase', 'migrations', '003_matches_realtime.sql'),
      'utf-8',
    )
    const normalized = sql.replace(/\s+/g, ' ').toLowerCase()

    expect(normalized).toContain('create or replace function public.is_staff()')
    expect(normalized).toContain('create table public.matches')
    expect(normalized).toContain('alter table public.matches enable row level security')
    expect(normalized).toContain('create policy "matches_select_all"')
    expect(normalized).toContain('create policy "matches_staff_update"')
    expect(normalized).toContain('public.is_staff()')
    expect(normalized).toContain('insert into public.matches')
    expect(normalized).toContain("'mci-liv'")
    expect(normalized).toContain('alter publication supabase_realtime add table public.matches')
    expect(normalized).toContain('alter publication supabase_realtime add table public.match_comments')
  })
})
