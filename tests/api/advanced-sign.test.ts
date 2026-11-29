import { describe, expect, it, vi } from 'vitest'
import type { NextRequest } from 'next/server'

const mocks = vi.hoisted(() => ({ from: vi.fn(), download: vi.fn() }))
vi.mock('@/lib/supabaseAdmin', () => ({
  getSupabaseAdmin: () => ({
    auth: { getUser: async () => ({ data: { user: { id: 'owner' } }, error: null }) },
    from: mocks.from,
    storage: { from: () => ({ download: mocks.download }) },
  }),
}))

import { POST } from '@/app/api/sign/advanced/route'

describe('contrato da assinatura avançada', () => {
  it('rejeita a opção antiga de criptografia sem gravar um PDF supostamente protegido', async () => {
    const request = new Request('https://example.test/api/sign/advanced', {
      method: 'POST',
      headers: { authorization: 'Bearer test-token', 'content-type': 'application/json' },
      body: JSON.stringify({
        certificate_id: 'cert', certificate_password: 'test', document_name: 'test.pdf',
        document_base64: 'JVBERi0xLjcK', signature_position: {}, qr_code_config: {},
        pdf_protection: { enabled: true, password: 'test' },
      }),
    }) as NextRequest
    const response = await POST(request)
    expect(response.status).toBe(422)
    expect(mocks.from).not.toHaveBeenCalled()
    expect(mocks.download).not.toHaveBeenCalled()
  })
})
