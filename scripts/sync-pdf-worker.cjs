const { copyFileSync } = require('node:fs')
const { join } = require('node:path')

copyFileSync(
  require.resolve('pdfjs-dist/legacy/build/pdf.worker.min.mjs'),
  join(__dirname, '..', 'public', 'pdf.worker.min.mjs'),
)
