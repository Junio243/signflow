import { PDFDict, PDFDocument, PDFName, StandardFonts, rgb } from 'pdf-lib'

export const MAX_PDF_BYTES = 10 * 1024 * 1024
export const MAX_PDF_PAGES = 100
const HASH_PATTERN = /^[a-f0-9]{64}$/i

export function checkPdfSize(size: number) {
  if (!Number.isSafeInteger(size) || size < 5 || size > MAX_PDF_BYTES) {
    throw new Error('Escolha um PDF de até 10 MB.')
  }
}

function checkPdfHeader(bytes: ArrayBuffer) {
  checkPdfSize(bytes.byteLength)
  if (new TextDecoder().decode(bytes.slice(0, 5)) !== '%PDF-') {
    throw new Error('O arquivo selecionado não tem um cabeçalho PDF válido.')
  }
}

export async function sha256(bytes: ArrayBuffer) {
  const hash = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(hash), (value) => value.toString(16).padStart(2, '0')).join('')
}

export async function verifyPdf(bytes: ArrayBuffer, expectedHash: string) {
  checkPdfHeader(bytes)
  const expected = expectedHash.trim()
  if (!HASH_PATTERN.test(expected)) {
    throw new Error('Informe uma impressão SHA-256 com 64 caracteres hexadecimais.')
  }
  return await sha256(bytes) === expected.toLowerCase()
}

export async function preparePdf(bytes: ArrayBuffer, signerName: string, now = new Date()) {
  checkPdfHeader(bytes)
  const name = signerName.normalize('NFC').trim().replace(/ +/g, ' ')
  if (!/^[\p{L}][\p{L} .'’-]{0,79}$/u.test(name)) {
    throw new Error('Informe um nome de até 80 caracteres, sem números ou quebras de linha.')
  }

  let pdf: PDFDocument
  try {
    pdf = await PDFDocument.load(bytes, { updateMetadata: false, throwOnInvalidObject: true })
  } catch {
    throw new Error('Não foi possível ler o PDF. Confira se ele está íntegro e sem senha.')
  }

  const pages = pdf.getPageCount()
  if (pages < 1 || pages > MAX_PDF_PAGES) {
    throw new Error('Use um PDF de 1 a 100 páginas.')
  }

  const signatureName = PDFName.of('Sig')
  for (const [, object] of pdf.context.enumerateIndirectObjects()) {
    if (!(object instanceof PDFDict)) continue
    if (object.get(PDFName.of('Type')) === signatureName ||
        (object.has(PDFName.of('ByteRange')) && object.has(PDFName.of('Contents')))) {
      throw new Error('O PDF contém uma assinatura digital. Use a ferramenta de conferência para manter o arquivo intacto.')
    }
  }

  const font = await pdf.embedFont(StandardFonts.Helvetica)
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold)
  try {
    bold.encodeText(name)
  } catch {
    throw new Error('Este PDF usa uma fonte que não suporta algum caractere do nome informado.')
  }
  const originalSha256 = await sha256(bytes)
  const createdAt = now.toISOString()
  const page = pdf.addPage([595, 842])
  const dark = rgb(0.06, 0.12, 0.20)
  const muted = rgb(0.26, 0.34, 0.43)
  const draw = (value: string, y: number) => page.drawText(value, { x: 55, y, size: 11, font, color: muted })
  page.drawText('Registro de assinatura visual', { x: 55, y: 750, size: 24, font: bold, color: dark })
  draw('SignFlow Local', 719)
  page.drawLine({ start: { x: 55, y: 692 }, end: { x: 540, y: 692 }, thickness: 1, color: muted })
  draw('Nome informado pelo operador', 652)
  const nameSize = Math.min(22, 485 / bold.widthOfTextAtSize(name, 1))
  page.drawText(name, { x: 55, y: 615, size: nameSize, font: bold, color: dark })
  draw('Horário do dispositivo (UTC)', 568)
  draw(createdAt, 548)
  draw('SHA-256 do PDF original', 506)
  draw(originalSha256, 486)
  draw('Registro visual. Não contém certificado digital ou comprovação de identidade.', 412)
  draw('Guarde o comprovante separado para conferir a integridade da cópia.', 390)

  const output = Uint8Array.from(await pdf.save()).buffer
  checkPdfSize(output.byteLength)
  return {
    output,
    receipt: {
      format: 'signflow-local-v1',
      originalPages: pages,
      createdAt,
      originalSha256,
      outputSha256: await sha256(output),
    },
  }
}

