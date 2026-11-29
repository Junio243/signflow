import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, FileCheck2, Fingerprint, PenLine } from 'lucide-react'
import styles from '../../home.module.css'

export const metadata: Metadata = {
  title: 'Sobre o SignFlow',
  description: 'Conheça o SignFlow e as ferramentas de assinatura e conferência de documentos em PDF.',
}

const uses = [
  { icon: PenLine, title: 'Registro visual', description: 'Acrescenta à cópia do PDF um registro com o nome informado. O arquivo original permanece intacto.' },
  { icon: FileCheck2, title: 'Assinatura com certificado', description: 'O SignFlow oferece assinatura digital com um certificado PKCS#12 fornecido pelo operador. A confiança depende do certificado e de como ele é validado.' },
  { icon: Fingerprint, title: 'Conferência de integridade', description: 'Compara os bytes de um arquivo com um código SHA-256 obtido de uma fonte confiável.' },
]

export default function AboutPage() {
  return (
    <div className={styles.home}>
      <section className={styles.hero} aria-labelledby="about-title">
        <div className={styles.shell + ' ' + styles.heroGrid}>
          <div>
            <p className={styles.eyebrow}>Institucional</p>
            <h1 id="about-title">Sobre o SignFlow</h1>
            <p className={styles.intro}>Criamos ferramentas para que pessoas e equipes saibam como um documento foi preparado, assinado e conferido.</p>
            <div className={styles.actions}>
              <Link href="/contato" className={styles.primary}>Fale com o SignFlow <ArrowUpRight size={17} aria-hidden="true" /></Link>
              <Link href="/privacy" className={styles.secondary}>Política de privacidade</Link>
            </div>
          </div>
          <Image src="/brand/revisao-documentos.webp" width={1440} height={960} sizes="(max-width: 900px) 94vw, 565px" priority className={styles.institutionalPhoto} alt="Duas pessoas conferindo um documento em uma sala de reunião" />
        </div>
      </section>
      <section className={styles.workflow} aria-labelledby="how-title">
        <div className={styles.shell}>
          <div className={styles.sectionHeading}>
            <p className={styles.eyebrow}>Como funciona</p>
            <h2 id="how-title">Três maneiras de trabalhar com PDFs.</h2>
          </div>
          <div className={styles.workflowGrid}>
            {uses.map(({ icon: Icon, title, description }) => (
              <article key={title} className={styles.workflowItem}>
                <span className={styles.icon}><Icon size={24} strokeWidth={1.65} aria-hidden="true" /></span>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
