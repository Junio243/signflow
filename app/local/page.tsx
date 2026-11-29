import type { Metadata } from 'next'
import LocalWorkspace from './workspace'

export const metadata: Metadata = {
  title: 'Estação local de PDFs',
  description: 'Adicione uma assinatura visual e confira a integridade de PDFs no próprio navegador.',
}

export default function LocalPage() {
  return <LocalWorkspace />
}
