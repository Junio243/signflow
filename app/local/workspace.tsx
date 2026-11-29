'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowDownToLine, FileCheck2, Fingerprint, Lock } from 'lucide-react'
import type { preparePdf } from '@/lib/local-pdf'

type Receipt = Awaited<ReturnType<typeof preparePdf>>['receipt']
type Reply =
  | { ok: true; output: ArrayBuffer; receipt: Receipt }
  | { ok: true; matches: boolean }
  | { ok: false; message: string }

const field = 'w-full rounded-lg border border-slate-400 bg-white p-3 text-slate-950 outline-offset-4 focus-visible:outline-2 focus-visible:outline-teal-700 dark:border-slate-500 dark:bg-slate-950 dark:text-white'
const button = 'inline-flex items-center justify-center gap-2 rounded-lg bg-teal-800 px-4 py-3 text-sm font-semibold text-white hover:bg-teal-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700 disabled:opacity-60 dark:bg-teal-300 dark:text-teal-950'
const buttonLink = 'inline-flex items-center gap-2 rounded-lg border border-teal-800 px-3 py-2 text-sm font-semibold text-teal-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 dark:border-teal-300 dark:text-teal-200'

function useDownload(bytes: BlobPart | undefined, mime: string) {
  const [url, setUrl] = useState('')
  useEffect(() => {
    if (!bytes) {
      setUrl('')
      return
    }
    const next = URL.createObjectURL(new Blob([bytes], { type: mime }))
    setUrl(next)
    return () => URL.revokeObjectURL(next)
  }, [bytes, mime])
  return url
}

export default function LocalWorkspace() {
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState<{ message: string; error?: boolean }>()
  const [result, setResult] = useState<{ output: ArrayBuffer; receipt: Receipt }>()
  const [hash, setHash] = useState('')
  const worker = useRef<Worker | null>(null)
  const mounted = useRef(true)
  const timer = useRef<number | undefined>()
  const running = useRef(false)
  const pdfUrl = useDownload(result?.output, 'application/pdf')
  const receiptUrl = useDownload(result && JSON.stringify(result.receipt, null, 2), 'application/json')

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      window.clearTimeout(timer.current)
      worker.current?.terminate()
      worker.current = null
    }
  }, [])

  async function process(data: FormData, action: 'prepare' | 'verify') {
    if (running.current) return
    running.current = true
    setBusy(true)
    setFeedback(undefined)
    if (action === 'prepare') setResult(undefined)

    function finish(reply: Reply) {
      window.clearTimeout(timer.current)
      running.current = false
      if (!mounted.current) return
      setBusy(false)
      if (!reply.ok) {
        setFeedback({ message: reply.message, error: true })
      } else if ('matches' in reply) {
        setFeedback(reply.matches
          ? { message: 'O PDF corresponde à impressão digital informada.' }
          : { message: 'O PDF diverge da impressão digital informada.', error: true })
      } else {
        setResult({ output: reply.output, receipt: reply.receipt })
        setFeedback({ message: 'Seu PDF está pronto para baixar.' })
      }
    }

    try {
      const file = data.get('pdf')
      if (!(file instanceof File) || file.size < 5 || file.size > 10 * 1024 * 1024) {
        throw new Error('Escolha um PDF de até 10 MB.')
      }
      const bytes = await file.arrayBuffer()
      if (!mounted.current) return
      const job = worker.current ?? new Worker(new URL('./local-pdf.worker.ts', import.meta.url))
      worker.current = job
      const fail = (message: string) => {
        job.terminate()
        worker.current = null
        finish({ ok: false, message })
      }
      timer.current = window.setTimeout(() => fail('O PDF demorou demais para processar.'), 30_000)
      job.onmessage = ({ data }: MessageEvent<Reply>) => finish(data)
      job.onerror = () => fail('O navegador não conseguiu processar o PDF.')
      job.onmessageerror = () => fail('O navegador recebeu uma resposta inválida.')
      try {
        job.postMessage({ action, bytes, name: data.get('name'), expectedHash: data.get('hash') }, [bytes])
      } catch {
        fail('O navegador não conseguiu ler o arquivo.')
      }
    } catch (error) {
      finish({ ok: false, message: error instanceof Error ? error.message : 'Falha ao ler o arquivo.' })
    }
  }

  return (
    <section className="bg-[#edf6f3] text-slate-950 dark:bg-slate-950 dark:text-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-8 sm:py-16">
        <div className="mb-9 max-w-2xl">
          <p className="mb-4 flex items-center gap-2 text-sm font-medium text-teal-900 dark:text-teal-200">
            <Lock size={17} aria-hidden="true" /> Processamento no navegador
          </p>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Estação local de PDFs</h1>
          <p className="mt-4 text-base leading-7 text-slate-700 dark:text-slate-300">
            Adicione um registro visual a uma cópia do PDF ou compare um arquivo com uma impressão SHA-256. Os arquivos selecionados ficam no navegador.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <article className="rounded-2xl border border-slate-300 bg-white p-5 sm:p-7 dark:border-slate-700 dark:bg-slate-900">
            <h2 className="flex items-center gap-2 text-xl font-semibold"><FileCheck2 size={21} aria-hidden="true" /> Preparar PDF</h2>
            <p className="mb-5 mt-2 text-sm leading-6 text-slate-700 dark:text-slate-300">
              Adiciona uma página ao final com nome, horário do dispositivo e a impressão do original. É um registro visual sem certificado digital.
            </p>
            <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); void process(new FormData(event.currentTarget), 'prepare') }}>
              <label className="block text-sm font-medium">PDF original
                <input className={`mt-1 ${field}`} type="file" name="pdf" accept=".pdf,application/pdf" required />
              </label>
              <label className="block text-sm font-medium">Nome para o registro
                <input className={`mt-1 ${field}`} type="text" name="name" maxLength={80} required />
              </label>
              <button className={button} disabled={busy}>Gerar cópia e comprovante</button>
            </form>
            {result && (
              <div className="mt-5 flex flex-wrap gap-2">
                {pdfUrl && <a className={buttonLink} href={pdfUrl} download="signflow-local.pdf"><ArrowDownToLine size={16} aria-hidden="true" /> Baixar PDF</a>}
                {receiptUrl && <a className={buttonLink} href={receiptUrl} download="signflow-comprovante.json">Baixar comprovante</a>}
                <button className={buttonLink} type="button" onClick={() => setHash(result.receipt.outputSha256)}>Usar SHA-256 da cópia</button>
              </div>
            )}
          </article>
          <article id="conferir" className="scroll-mt-24 rounded-2xl border border-slate-300 bg-white p-5 sm:p-7 dark:border-slate-700 dark:bg-slate-900">
            <h2 className="flex items-center gap-2 text-xl font-semibold"><Fingerprint size={21} aria-hidden="true" /> Conferir integridade</h2>
            <p className="mb-5 mt-2 text-sm leading-6 text-slate-700 dark:text-slate-300">
              Compare o arquivo com o SHA-256 de um comprovante obtido de uma fonte confiável.
            </p>
            <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); void process(new FormData(event.currentTarget), 'verify') }}>
              <label className="block text-sm font-medium">PDF para conferir
                <input className={`mt-1 ${field}`} type="file" name="pdf" accept=".pdf,application/pdf" required />
              </label>
              <label className="block text-sm font-medium">Impressão SHA-256
                <input className={`mt-1 font-mono ${field}`} name="hash" value={hash} onChange={(event) => setHash(event.target.value)} spellCheck={false} required />
              </label>
              <button className={button} disabled={busy}>Conferir PDF</button>
            </form>
          </article>
        </div>
        <p role="status" aria-live="polite" aria-atomic="true" className={`mt-5 min-h-7 font-medium ${feedback?.error ? 'text-red-800 dark:text-red-300' : 'text-teal-900 dark:text-teal-200'}`}>
          {busy ? 'Processando PDF…' : feedback?.message}
        </p>
        <p className="mt-3 text-sm text-slate-700 dark:text-slate-300">Para preparar uma cópia, selecione um PDF de até 10 MB e 100 páginas. Guarde o original e o comprovante separadamente.</p>
      </div>
    </section>
  )
}

