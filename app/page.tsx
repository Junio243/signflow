import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight, FileCheck2, Fingerprint, FolderOpen, Lock } from 'lucide-react'
import styles from './home.module.css'

const workflows = [
  { icon: FolderOpen, title: 'Prepare seu PDF', description: 'Adicione um registro visual à cópia do documento. O arquivo original permanece com você.', href: '/local', label: 'Abrir estação' },
  { icon: Fingerprint, title: 'Confira a integridade', description: 'Compare o PDF com um código SHA-256 para saber se os bytes correspondem à versão esperada.', href: '/local#conferir', label: 'Conferir um PDF' },
  { icon: FileCheck2, title: 'Consulte uma demonstração', description: 'Veja como o destinatário consulta as informações de um documento compartilhado.', href: '/validate/demo', label: 'Ver demonstração' },
]

const institutionalLinks = [
  { href: '/about', label: 'Sobre o SignFlow' },
  { href: '/privacy', label: 'Política de privacidade' },
  { href: '/contato', label: 'Entre em contato' },
]

export default function HomePage() {
  return (
    <div className={styles.home + ' ' + styles.productHome}>
      <section className={styles.productHero} aria-labelledby="signflow-intro">
        <div className={styles.shell + ' ' + styles.productGrid}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>Assinatura e validação de PDFs</p>
            <h1 id="signflow-intro">Assine documentos.<br />Confira cada versão.</h1>
            <p className={styles.productIntro}>Prepare um PDF, adicione um registro visual e confira sua integridade. Quem recebe pode consultar a validação do documento compartilhado.</p>
            <div className={styles.actions}>
              <Link href="/local" prefetch={false} className={styles.productPrimary}>Abrir estação de PDFs <ArrowRight size={19} aria-hidden="true" /></Link>
              <Link href="/validate/demo" prefetch={false} className={styles.productSecondary}>Ver demonstração <ArrowUpRight size={17} aria-hidden="true" /></Link>
            </div>
            <p className={styles.privacy}><Lock size={15} aria-hidden="true" /> Na estação local, o PDF é processado no seu navegador.</p>
          </div>
          <div className={styles.productScene}>
            <Image
              src="/brand/documentos-signflow.webp"
              alt="Uma pessoa assinando um contrato em papel"
              width={1440}
              height={1152}
              priority
              sizes="(max-width: 850px) 92vw, 560px"
              className={styles.productPhoto}
            />
            <div className={styles.documentObject} aria-hidden="true">
              <span className={styles.documentEdge} />
              <span className={styles.documentFace}>
                <FileCheck2 size={25} strokeWidth={1.65} />
                <strong>PDF</strong>
                <i /><i /><i />
              </span>
            </div>
            <div className={styles.productPanel}>
              <p>O que você quer fazer?</p>
              <ul>
                {workflows.map(({ icon: Icon, href, title }) => (
                  <li key={href}>
                    <Link href={href} prefetch={false}>
                      <span className={styles.panelIcon}><Icon size={19} strokeWidth={1.75} aria-hidden="true" /></span>
                      <span>{title}</span>
                      <ArrowUpRight size={16} className={styles.panelArrow} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section id="funcionalidades" className={styles.workflow} aria-labelledby="workflow-title">
        <div className={styles.shell}>
          <div id="beneficios" className={styles.sectionHeading}>
            <p className={styles.eyebrow}>Ferramentas</p>
            <h2 id="workflow-title">Encontre a ferramenta certa para cada etapa.</h2>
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
            <p>O SignFlow é uma plataforma brasileira para preparar, assinar e conferir documentos. Entenda como funcionam o registro visual, a assinatura com certificado e a verificação de integridade.</p>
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
