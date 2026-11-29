import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { NextRequest } from 'next/server'

const mocked = vi.hoisted(() => ({ getUser: vi.fn(), from: vi.fn(), logAudit: vi.fn() }))
vi.mock('@/lib/supabase/server', () => ({
  createSupabaseServerClient: async () => ({ auth: { getUser: mocked.getUser }, from: mocked.from }),
}))
vi.mock('@/lib/audit', () => ({ logAudit: mocked.logAudit, extractIpFromRequest: vi.fn() }))

import { DELETE } from '@/app/api/documents/delete/route'
import { POST } from '@/app/api/documents/sign/route'

const request = () => new Request('https://example.test/api/documents/delete?id=example') as NextRequest

beforeEach(() => {
  vi.resetAllMocks()
})

describe('autorização nas rotas de documentos', () => {
  it('bloqueia leitura para exclusão e processamento de formulário de usuários sem sessão', async () => {
    mocked.getUser.mockResolvedValue({ data: { user: null }, error: null })
    const formData = vi.fn()
    expect((await DELETE(request())).status).toBe(401)
    expect((await POST({ formData } as unknown as NextRequest)).status).toBe(401)
    expect(mocked.from).not.toHaveBeenCalled()
    expect(formData).not.toHaveBeenCalled()
  })

  it('filtra pelo titular antes de revelar o documento ou remover bytes', async () => {
    mocked.getUser.mockResolvedValue({ data: { user: { id: 'owner' } }, error: null })
    const chain = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: null, error: null }),
      delete: vi.fn(),
    }
    mocked.from.mockReturnValue(chain)
    expect((await DELETE(request())).status).toBe(404)
    expect(chain.eq.mock.calls).toEqual([['id', 'example'], ['user_id', 'owner']])
    expect(chain.delete).not.toHaveBeenCalled()
  })
})
