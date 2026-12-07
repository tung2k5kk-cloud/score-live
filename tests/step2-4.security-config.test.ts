import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const rootDir = path.resolve(import.meta.dirname, '..')

function collectSourceFiles(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  const files: string[] = []
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (entry.name === 'test') continue
      files.push(...collectSourceFiles(fullPath))
    } else if (/\.(ts|tsx|js|jsx)$/.test(entry.name)) {
      files.push(fullPath)
    }
  }
  return files
}

describe('Bước 2 & Bước 4 — Biến môi trường, bảo mật key và SQL profiles/RLS', () => {
  it('.env.example chỉ chứa tên biến mẫu và không lộ token thật', () => {
    const envExample = fs.readFileSync(path.join(rootDir, '.env.example'), 'utf-8')
    expect(envExample).toContain('VITE_SUPABASE_URL=')
    expect(envExample).toContain('VITE_SUPABASE_ANON_KEY=')
    expect(envExample).not.toMatch(/eyJ[A-Za-z0-9_-]{10,}/)
    expect(envExample.toLowerCase()).not.toContain('service_role')
  })

  it('không có service_role key hay JWT thật bị lộ trong toàn bộ mã nguồn src/', () => {
    const sourceFiles = collectSourceFiles(path.join(rootDir, 'src'))
    expect(sourceFiles.length).toBeGreaterThan(0)

    for (const file of sourceFiles) {
      const content = fs.readFileSync(file, 'utf-8')
      expect(content.toLowerCase(), `Phát hiện service_role trong ${file}`).not.toContain(
        'service_role',
      )
      expect(content, `Phát hiện chuỗi token eyJ trong ${file}`).not.toMatch(
        /eyJ[A-Za-z0-9_-]{15,}/,
      )
    }
  })

  it('file SQL Bước 4 tạo bảng profiles, bật RLS, chặn sửa cột role và có trigger tạo hồ sơ', () => {
    const profilesSql = fs.readFileSync(
      path.join(rootDir, 'supabase', 'migrations', '001_profiles.sql'),
      'utf-8',
    )
    const normalized = profilesSql.replace(/\s+/g, ' ').toLowerCase()

    expect(normalized).toContain('create table public.profiles')
    expect(normalized).toContain('alter table public.profiles enable row level security')
    expect(normalized).toContain('create policy "profiles_select_all"')
    expect(normalized).toContain('create policy "profiles_update_own"')
    expect(normalized).toContain('revoke update on public.profiles from authenticated, anon')
    expect(normalized).toContain('grant update (username, avatar_url) on public.profiles to authenticated')
    expect(normalized).toContain('create or replace function public.handle_new_user()')
    expect(normalized).toContain('create trigger on_auth_user_created')
    expect(normalized).toContain("user_' || substr")
  })
})
