import { performance } from 'node:perf_hooks'

const input = new URL(process.argv[2] ?? 'http://127.0.0.1:3000/local')
if (!['localhost', '127.0.0.1', '[::1]'].includes(input.hostname)) {
  throw new Error('Use um endereço local para o benchmark.')
}
const warmup = 5
const samples = 30
const values = []
let bytes = 0
for (let i = 0; i < warmup + samples; i++) {
  const startedAt = performance.now()
  const response = await fetch(input, { redirect: 'manual' })
  if (!response.ok) throw new Error(`HTTP ${response.status} em ${input}`)
  bytes = (await response.arrayBuffer()).byteLength
  if (i >= warmup) values.push(performance.now() - startedAt)
}
values.sort((a, b) => a - b)
const quantile = (p) => Number(values[Math.ceil(p * values.length) - 1].toFixed(2))
console.log(JSON.stringify({ path: input.pathname, samples, htmlBytes: bytes, p50Ms: quantile(0.5), p95Ms: quantile(0.95) }))
