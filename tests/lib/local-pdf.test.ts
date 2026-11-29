// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { PDFDocument, PDFName } from 'pdf-lib'
import { checkPdfSize, preparePdf, verifyPdf } from '@/lib/local-pdf'

async function sample(signed = false) {
  const pdf = await PDFDocument.create()
  pdf.addPage()
  if (signed) pdf.context.register(pdf.context.obj({ Type: PDFName.of('Sig') }))
  return Uint8Array.from(await pdf.save()).buffer
}

describe('estação local de PDFs', () => {
  it('preserva o original e acrescenta uma página com recibo verificável', async () => {
    const original = await sample()
    const originalCopy = original.slice(0)
    const { output, receipt } = await preparePdf(original, 'João da Silva', new Date('2026-01-01T12:00:00Z'))
    expect(original).toEqual(originalCopy)
    expect((await PDFDocument.load(output)).getPageCount()).toBe(2)
    expect(receipt.originalPages).toBe(1)
    expect(receipt.createdAt).toBe('2026-01-01T12:00:00.000Z')
    expect(await verifyPdf(original, receipt.originalSha256)).toBe(true)
    expect(await verifyPdf(output, receipt.outputSha256.toUpperCase())).toBe(true)
    const changed = output.slice(0)
    new Uint8Array(changed)[changed.byteLength - 1] ^= 1
    expect(await verifyPdf(changed, receipt.outputSha256)).toBe(false)
  })

  it('rejeita um arquivo inválido, um hash malformado e um documento marcado com assinatura digital', async () => {
    await expect(preparePdf(new TextEncoder().encode('not-pdf').buffer, 'Ana')).rejects.toThrow(/cabeçalho/)
    await expect(verifyPdf(await sample(), 'short')).rejects.toThrow(/64 caracteres/)
    await expect(preparePdf(await sample(true), 'Ana')).rejects.toThrow(/assinatura digital/)
    await expect(preparePdf(await sample(), 'Ana\nSilva')).rejects.toThrow(/nome/)
    expect(() => checkPdfSize(10 * 1024 * 1024 + 1)).toThrow(/10 MB/)
  })
})
