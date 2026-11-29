import { preparePdf, verifyPdf } from '@/lib/local-pdf'

type Request =
  | { action: 'prepare'; bytes: ArrayBuffer; name: string }
  | { action: 'verify'; bytes: ArrayBuffer; expectedHash: string }

self.onmessage = async ({ data }: MessageEvent<Request>) => {
  try {
    if (data.action === 'verify') {
      self.postMessage({ ok: true, matches: await verifyPdf(data.bytes, data.expectedHash) })
      return
    }
    const { output, receipt } = await preparePdf(data.bytes, data.name)
    self.postMessage({ ok: true, output, receipt }, { transfer: [output] })
  } catch (error) {
    self.postMessage({ ok: false, message: error instanceof Error ? error.message : 'Falha ao processar o PDF.' })
  }
}
