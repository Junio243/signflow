import { PDFDict, PDFDocument, PDFName } from 'pdf-lib'
import { pdflibAddPlaceholder } from '@signpdf/placeholder-pdf-lib'
import { P12Signer } from '@signpdf/signer-p12'
import { SignPdf } from '@signpdf/signpdf'

const signature = PDFName.of('Sig')
const byteRange = PDFName.of('ByteRange')
const contents = PDFName.of('Contents')

export async function addP12Placeholder(bytes, metadata) {
  const pdfDoc = await PDFDocument.load(bytes, { updateMetadata: false, throwOnInvalidObject: true })
  if (pdfDoc.getPageCount() < 1 || pdfDoc.getPageCount() > 1000) {
    throw new Error('O PDF deve conter entre 1 e 1.000 páginas.')
  }
  for (const [, object] of pdfDoc.context.enumerateIndirectObjects()) {
    if (object instanceof PDFDict &&
        (object.get(PDFName.of('Type')) === signature || (object.has(byteRange) && object.has(contents)))) {
      throw new Error('O PDF já contém assinatura digital. Regravar o arquivo invalidaria a assinatura existente.')
    }
  }
  pdflibAddPlaceholder({ ...metadata, pdfDoc })
  return Buffer.from(await pdfDoc.save({ useObjectStreams: false }))
}

export function signWithP12(placeholder, certificate, passphrase) {
  return new SignPdf().sign(placeholder, new P12Signer(certificate, { passphrase }))
}
