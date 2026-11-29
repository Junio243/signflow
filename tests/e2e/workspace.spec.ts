import { expect, test } from '@playwright/test'
import { createRequire } from 'node:module'
import { readFile } from 'node:fs/promises'
import { PDFDocument } from 'pdf-lib'

const axeScript = createRequire(process.cwd() + '/package.json').resolve('axe-core/axe.min.js')

test('prepara e baixa um PDF, confere a cópia e rejeita alteração com a página sem rede', async ({ context, page }) => {
  const pdf = await PDFDocument.create()
  pdf.addPage()
  const original = Buffer.from(await pdf.save())
  await page.goto('/local')
  const transfers: string[] = []
  page.on('request', (request) => {
    if (request.method() !== 'GET' || request.url().includes('/api/')) transfers.push(request.url())
  })
  await page.getByLabel('PDF original').setInputFiles({
    name: 'example.pdf', mimeType: 'application/pdf', buffer: original,
  })
  await page.getByLabel('Nome para o registro').fill('João da Silva')
  await page.getByRole('button', { name: 'Gerar cópia e comprovante' }).click()
  await expect(page.getByRole('status')).toHaveText('Seu PDF está pronto para baixar.')
  const pdfPromise = page.waitForEvent('download')
  await page.getByRole('link', { name: 'Baixar PDF', exact: true }).click()
  const signed = await readFile((await (await pdfPromise).path())!)
  expect((await PDFDocument.load(signed)).getPageCount()).toBe(2)

  const receiptPromise = page.waitForEvent('download')
  await page.getByRole('link', { name: 'Baixar comprovante' }).click()
  const receipt = JSON.parse(await readFile((await (await receiptPromise).path())!, 'utf8'))
  expect(receipt.outputSha256).toMatch(/^[a-f0-9]{64}$/)

  await context.setOffline(true)
  await page.getByRole('button', { name: 'Usar SHA-256 da cópia' }).click()
  await expect(page.getByLabel('Impressão SHA-256')).toHaveValue(receipt.outputSha256)
  const verifyFile = page.getByLabel('PDF para conferir')
  await verifyFile.setInputFiles({ name: 'signed.pdf', mimeType: 'application/pdf', buffer: signed })
  await page.getByRole('button', { name: 'Conferir PDF' }).click()
  await expect(page.getByRole('status')).toHaveText('O PDF corresponde à impressão digital informada.')
  const altered = Buffer.concat([signed, Buffer.from('\n')])
  await verifyFile.setInputFiles({ name: 'altered.pdf', mimeType: 'application/pdf', buffer: altered })
  await page.getByRole('button', { name: 'Conferir PDF' }).click()
  await expect(page.getByRole('status')).toHaveText('O PDF diverge da impressão digital informada.')
  expect(transfers).toEqual([])
})

test('estação local em tela estreita com controles acessíveis por teclado', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await page.goto('/local')
  await expect(page.getByRole('heading', { name: 'Estação local de PDFs' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
  await page.getByLabel('Nome para o registro').focus()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Gerar cópia e comprovante' })).toBeFocused()
  await page.addScriptTag({ path: axeScript })
  const violations = await page.evaluate(async () => {
    type Axe = { run: (target: string, options: { runOnly: string[] }) => Promise<{ violations: Array<{ id: string }> }> }
    const axe = (window as unknown as { axe: Axe }).axe
    return (await axe.run('main', { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa'] })).violations.map(({ id }) => id)
  })
  expect(violations).toEqual([])
})

test('modo local isola APIs de conta e informa prontidão', async ({ request }) => {
  const health = await request.get('/api/health')
  expect(health.status()).toBe(200)
  expect(await health.json()).toMatchObject({ status: 'healthy', mode: 'local' })
  expect((await request.delete('/api/documents/delete?id=invalid')).status()).toBe(503)
})
