import { readFile, stat, writeFile } from 'node:fs/promises'
import { createInterface } from 'node:readline'
import { addP12Placeholder, signWithP12 } from '../lib/p12-pdf.mjs'

async function readBounded(file, maxBytes) {
  const info = await stat(file)
  if (!info.isFile() || info.size < 1 || info.size > maxBytes) throw new Error('Arquivo ausente ou acima do limite.')
  const bytes = await readFile(file)
  if (bytes.length > maxBytes) throw new Error('Arquivo acima do limite.')
  return bytes
}

async function main() {
  const [input, certificate, output, extra] = process.argv.slice(2)
  if (!input || !certificate || !output || extra || process.stdin.isTTY) {
    throw new Error('Uso: envie a senha pela entrada padrão e informe PDF, certificado .p12/.pfx e caminho novo para saída.')
  }
  const lines = createInterface({ input: process.stdin, crlfDelay: Infinity })
  let password
  try {
    for await (const line of lines) {
      password = line
      break
    }
  } finally {
    lines.close()
  }
  if (password === undefined || password.length > 1024) throw new Error('Entrada de senha inválida.')

  const [pdf, p12] = await Promise.all([readBounded(input, 20 * 1024 * 1024), readBounded(certificate, 1024 * 1024)])
  if (pdf.subarray(0, 5).toString('ascii') !== '%PDF-') throw new Error('O arquivo de entrada precisa ser PDF.')
  try {
    const placeholder = await addP12Placeholder(pdf, {
      name: 'SignFlow', location: '', contactInfo: '', reason: 'Assinatura digital de documento',
    })
    const signed = await signWithP12(placeholder, p12, password)
    await writeFile(output, signed, { flag: 'wx' })
  } finally {
    p12.fill(0)
  }
  console.log('PDF assinado e gravado.')
}

main().catch((error) => {
  if (error.code === 'EEXIST') console.error('Já existe um arquivo de saída. Escolha outro caminho.')
  else console.error(error instanceof Error ? error.message : 'Não foi possível assinar o PDF.')
  process.exitCode = 1
})
