import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight, FileCheck2, Fingerprint, FolderOpen, Lock, PenLine } from 'lucide-react'
import styles from './home.module.css'

const workflows = [
  { icon: FolderOpen, title: 'Prepare seu PDF', description: 'Adicione um registro visual à cópia do documento. O arquivo original permanece com você.', href: '/local', label: 'Abrir estação' },
  { icon: Fingerprint, title: 'Confira a integridade', description: 'Compare o PDF com um código SHA-256 para saber se os bytes correspondem à versão esperada.', href: '/local#conferir', label: 'Conferir um PDF' },
  { icon: FileCheck2, title: 'Explore a validação', description: 'Conheça a página que um destinatário recebe para consultar um documento compartilhado.', href: '/validate/demo', label: 'Ver demonstração' },
]

const institutionalLinks = [
  { href: '/about', label: 'Sobre o SignFlow' },
  { href: '/privacy', label: 'Política de privacidade' },
  { href: '/contato', label: 'Entre em contato' },
]

export default function HomePage() {
  return (
    <div className={styles.home}>
      <section className={styles.hero} aria-labelledby="signflow-intro">
        <div className={styles.shell + ' ' + styles.heroGrid}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}><PenLine size={16} aria-hidden="true" /> Assinatura e validação de PDFs</p>
            <h1 id="signflow-intro">Documentos que inspiram <em>confiança.</em></h1>
            <p className={styles.intro}>Prepare, assine e confira documentos em PDF. Um fluxo claro para quem envia e para quem recebe.</p>
            <div className={styles.actions}>
              <Link href="/local" prefetch={false} className={styles.primary}>Abrir estação de PDFs <ArrowRight size={18} aria-hidden="true" /></Link>
              <Link href="/validate/demo" prefetch={false} className={styles.secondary}>Ver demonstração <ArrowUpRight size={17} aria-hidden="true" /></Link>
            </div>
            <p className={styles.privacy}><Lock size={15} aria-hidden="true" /> Na estação local, o PDF é processado no seu navegador.</p>
          </div>
          <div className={styles.heroVisual}>
            <Image
              src="/brand/documentos-signflow.webp"
              alt="Profissional revisando um documento em papel em sua mesa de trabalho"
              width={1440}
              height={1152}
              priority
              sizes="(max-width: 900px) 94vw, 565px"
              className={styles.heroPhoto}
            />
          </div>
        </div>
      </section>

      <section id="funcionalidades" className={styles.workflow} aria-labelledby="workflow-title">
        <div className={styles.shell}>
          <div id="beneficios" className={styles.sectionHeading}>
            <p className={styles.eyebrow}>Ferramentas</p>
            <h2 id="workflow-title">Do preparo à conferência.</h2>
          </div>
          <div className={styles.workflowGrid}>
            {workflows.map(({ icon: Icon, title, description, href, label }) => (
              <article key={title} className={styles.workflowItem}>
                <span className={styles.icon}><Icon size={24} strokeWidth={1.65} aria-hidden="true" /></span>
                <h3>{title}</h3>
                <p>{description}</p>
                <Link href={href} prefetch={false} className={styles.textLink}>{label} <ArrowUpRight size={16} aria-hidden="true" /></Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="institucional" className={styles.institutional} aria-labelledby="institutional-title">
        <div className={styles.shell + ' ' + styles.institutionalGrid}>
          <div id="seguranca" className={styles.institutionalCopy}>
            <p className={styles.eyebrow}>Institucional</p>
            <h2 id="institutional-title">Sobre o SignFlow.</h2>
            <p>O SignFlow é uma plataforma brasileira criada para simplificar o preparo e a conferência de documentos. Uma assinatura visual, uma assinatura com certificado e uma verificação de integridade têm funções diferentes. O produto apresenta cada uma delas separadamente.</p>
            <ul>
              {institutionalLinks.map(({ href, label }) => (
                <li key={href}><Link href={href} prefetch={false}>{label} <ArrowUpRight size={17} aria-hidden="true" /></Link></li>
              ))}
            </ul>
          </div>
          <Image
            src="/brand/revisao-documentos.webp"
            alt="Duas pessoas revisando documentos em uma mesa de reunião"
            width={1440}
            height={960}
            sizes="(max-width: 900px) 94vw, 520px"
            className={styles.institutionalPhoto}
          />
        </div>
      </section>
    </div>
  )
}
