# Acompanhamento da modernização

## Referências recuperáveis

| Referência Git local | Conteúdo |
| --- | --- |
| `signflow-original-2026-11-29` | `4ec3f5c`, a branch principal original, com manifesto e CI |
| `signflow-app-base-2026-09-24` | `aa0342f`, aplicação histórica de `origin/improve/reliability-and-documentation` |
| `modernizacao/signflow-2026` | Trabalho atual. O worktree irmão `signflow-base` mantém a aplicação histórica separada. |

## Feito

- Clone, inventário do notebook e reprodução da branch principal e da aplicação histórica.
- Recuperação do frontend, APIs, editor, certificados, assets, schema, testes e licença GPL-2.0 do histórico do próprio projeto.
- Estação local com Web Worker, cópia com registro visual, comprovante SHA-256 e comparação de integridade. Limites de entrada, prazo da tarefa, liberação de URLs temporárias e foco de teclado.
- Motor compartilhado de assinatura CMS/RSA com arquivo PKCS#12, usado no fluxo existente e em linha de comando sem Supabase. A saída em disco usa criação exclusiva. Arquivos com assinatura existente são recusados pelo motor de regravação quando sua estrutura de assinatura é detectada.
- Atualização do Next.js, PDF.js, Zod e Vitest. O worker do PDF.js agora vem da mesma versão da biblioteca, gerado no prebuild, em vez de ficar congelado no Git.
- Atribuição do titular pelo usuário autenticado em rotas de documento. Filtragem explícita por proprietário na exclusão e na alteração após assinatura. API local sem operações de conta ou storage. O lote processa documentos em série, associa cada resposta ao ID real e mantém o filtro de titular na atualização.
- CI bloqueia falhas de verificação e roda testes de navegador. O fluxo de release voltou a bloquear falhas de testes, lint e tipos.

## Validação da versão 2.0 no notebook

| Medida | Resultado final |
| --- | --- |
| Instalação limpa | npm ci passou, com 465 pacotes instalados em 73,8 s |
| Build de produção | Passou em 77,7 s sem configuração do Supabase, com cache de build |
| Lint e tipos | ESLint passou com 460 avisos e zero erros. Validação de tipos passou no build. |
| Vitest | 46 testes passaram em 10 arquivos. Relógio externo de 10,9 s. |
| Playwright | 3 testes passaram no Chrome. Geração, downloads, SHA-256 offline, divergência, teclado, axe em 375 px e bloqueio de APIs no modo local. |
| Assinatura por certificado | Teste validou SHA-256 do ByteRange e assinatura RSA do CMS. CLI gerou PDF com certificado temporário, rejeitou senha errada e preservou saída existente. |
| npm audit | Zero alertas, contra 19 do manifesto da main original. |
| Dependências da base histórica para 2.0 | 743 → 554 registros no lock. 24 → 21 dependências diretas de produção. 629 → 465 pacotes instalados no Windows. |
| Local em execução | 127.0.0.1:3171. Inicialização informada pelo Next.js em 829 ms. Prontidão HTTP saudável. |

### Comparação HTTP

Cada linha usa 30 amostras após 5 aquecimentos, na mesma sessão de comparação. Servidores em loopback. HTML sem compressão medida pelo conteúdo retornado; JS da saída do build do Next.js. O cenário não mede Internet, carregamento visual, Supabase ou CPU do processo.

| Página | HTML | JS inicial reportado | p50 | p95 |
| --- | ---: | ---: | ---: | ---: |
| / histórica | 141.716 bytes | 111 kB | 11,45 ms | 17,74 ms |
| / atual | 141.307 bytes | 112 kB | 12,29 ms | 17,20 ms |
| /local atual | 29.839 bytes | 106 kB | 7,27 ms | 9,41 ms |

A rota / ficou praticamente estável. /local entrega um fluxo diferente e mais enxuto, sem página equivalente na base histórica. O tempo de build moderno com cache não permite inferir quanto um build frio melhorou. Os tamanhos de PDF e latência de processamento precisam de uma amostra maior.

## Linha de base

Notebook Windows 11 Pro Insider, build 26320, Intel i7-8550U (4 núcleos, 8 lógicos), 7,87 GiB utilizáveis (1,38 GiB livres no primeiro inventário), SSD de 447,1 GiB com 179,2 GiB livres. Git 2.56.0, Node 24.22.1, npm 11.19.1. Docker CLI foi localizado fora do PATH. O daemon do Docker Desktop não estava disponível.

| Medida | main original | Base histórica |
| --- | --- | --- |
| Instalação | 646 pacotes, 71,8 s | 629 pacotes, 82,9 s |
| Build | Falhou em 10,7 s por falta de `app/` | Passou em 92,9 s com configuração de build fictícia |
| Testes | Nenhum encontrado | 40 passaram em 8,77 s de relógio |
| Lint | Sem entrada de aplicação | 457 avisos, zero erros |
| Alertas npm audit | 19 ocorrências, 9 críticas | Não medido nesta árvore |
| Servidor de produção | Inexistente | Ready em 1,162 s. Em `/`, 141.716 bytes de HTML, p50 12,38 ms, p95 17,33 ms |
| UI cloud | Inexistente | Sem autenticação ou storage reais no ambiente de baseline |

As instalações originais ocorreram com carga e estados de cache diferentes. Os tempos observados são descritivos. O tamanho de HTML não inclui JS, fontes ou transferências comprimidas. A medição HTTP usa 5 aquecimentos e 30 requisições sequenciais ao servidor de loopback.

## Auditoria defensiva e prioridades

| Pri. | Gravidade | Achado e área | Impacto / esforço | Situação |
| --- | --- | --- | --- | --- |
| P0 | Crítica | `main` sem aplicação. Dependências originais com alertas críticos. | Disponibilidade e cadeia de dependências / médio | Código recuperado. Dependências reavaliadas com lock reproduzível. |
| P0 | Alta | Exclusão e editor usavam cliente anônimo herdado. Identidade e escopo inconsistentes entre APIs. | Isolamento e integridade / médio | Rotas de assinatura visual e exclusão usam sessão validada e filtro de titular. Demais rotas precisam de matriz completa de autorização em staging. |
| P0 | Alta | Fluxos de storage retornam URLs públicas ou links de longa duração. RLS histórica e rotas de validação têm contratos divergentes. | Confidencialidade / alto | Aberto para implantação cloud. Exige bucket privado, links curtos e migração verificada. |
| P0 | Alta | Migrações históricas conflitantes, incluindo scripts de reset. A gravação de banco e storage não é uma transação única. | Perda de dados e inconsistência / alto | Aberto. Nenhuma migração executada. Antes de produção, gerar baseline coerente em staging e validar recuperação. |
| P0 | Alta | A identidade do titular e a confiança no certificado são conceitos diferentes. Fluxos legados exibem alegações que precisam de revisão de evidências. | Confiança no documento / alto | Novo fluxo distingue visual, integridade e CMS. Não há validação de cadeia, revogação, carimbo de tempo ou ICP-Brasil neste ciclo. |
| P0 | Alta | Proteção por senha simulada em metadados. Rota avançada não produzia CMS. Falhas na marca visual podiam gravar um estado assinado. | Confidencialidade e integridade / médio | Opção de senha removida das interfaces e rejeitada pela API. Motor CMS aplica o PKCS#12 antes de persistir. A rota visual retorna erro quando a assinatura não é aplicada. Testes locais cobrem o motor e as recusas. A integração cloud está pendente. |
| P1 | Alta | Disparo HTTP de webhook era código sem consumidores identificados e sem política de saída. | Agravaria a superfície de rede se conectado / médio | Dispatcher removido após busca de referências. CRUD histórico permanece. Entrega de webhook está pendente. |
| P1 | Média | Vários fluxos PDF acessam módulos pesados e alguns endpoints carregam arquivos inteiros. | RAM, latência, disponibilidade / alto | Worker sob demanda e limite local. Faltam limites centralizados e fila no cloud. |
| P1 | Média | Cron de limpeza herdado precisa de cobertura de falhas parciais, consistência e testes com armazenamento. | Arquivos órfãos / médio | Segredo do endpoint continua obrigatório. Middleware deixou de exigir sessão de usuário em chamada de cron. |
| P2 | Média | SaaS histórico tem avisos de lint, layout amplo e auditoria de acessibilidade incompleta. | Manutenção e UX / alto | Estação local responsiva testada separadamente. Rotas antigas seguem pendentes. |

Escopo revisto localmente por inspeção de código, dependências e testes. O Codex Security contém um rascunho com dois achados da base histórica; a auditoria ampla permanece em aberto. Sem análise de infraestrutura remota, exercício ofensivo, verificação de todas as políticas ou avaliação jurídica. A fonte principal destes achados são `middleware.ts`, `app/api/documents/`, `app/api/sign/`, `lib/services/documentStorage.ts`, `supabase/migrations/` e os manifestos.

## Decisões e pesquisa

- [Documenso](https://docs.documenso.com/) e [OpenSign](https://www.opensignlabs.com/self-hosted-esignature) serviram de referência para trilha de atividade, certificado da instância e operação independente. Adotar uma dessas plataformas implicaria substituir o produto, revisar licenciamento e administrar serviços adicionais. Nenhum código foi copiado.
- [node-signpdf](https://github.com/vbuch/node-signpdf) documenta as limitações de `placeholder-plain` e o caminho com PDF-LIB. A migração reduz dependências e adiciona teste de assinatura CMS com verificação real de resumo e RSA, usando certificado efêmero.
- [PDF-LIB](https://pdf-lib.js.org/docs/api/classes/pdfdocument) cobre a edição da cópia. O modo local aproveita a dependência existente e Web Crypto. O backend histórico continua em Next.js e Supabase. Trocar todo o stack antes de validar os fluxos remotos aumentaria o custo de migração sem evidência de ganho no notebook.
- O PDF e o comprovante do modo local não são gravados pelo aplicativo. O comprovante só permite verificar integridade quando a impressão SHA-256 vem de uma fonte confiável. A data vem do relógio do dispositivo.
- Nenhum valor real de Supabase, e-mail ou certificado de usuário foi configurado para esta etapa. O teste de certificado usa um par de chaves criado só durante o teste.

## Remoções em relação à base histórica

- `public/pdf.worker.min.mjs` rastreado, substituído por cópia gerada do pacote instalado.
- `lib/supabase.ts` e `@supabase/auth-helpers-nextjs`, cliente legado sem importações encontradas. Os demais clientes Supabase foram mantidos.
- `lib/webhooks/webhook-service.ts`, sem importações, disparos ou carregamento dinâmico encontrado. A API de configuração histórica permanece.
- `@signpdf/placeholder-plain` e suas dependências PDFKit 0.10/CryptoJS antigo. Substituição por `@signpdf/placeholder-pdf-lib`.
- `pdfkit`, `@types/pdfkit`, `@pdf-lib/fontkit`, `@vitejs/plugin-react`, `@testing-library/react`, `@testing-library/jest-dom` e `happy-dom` sem consumidores funcionais após a mudança para testes Node e Chrome.
- Controles de senha de PDF que não criptografavam o arquivo, código de validação redundante da senha no fluxo avançado e logs de erro internos removidos da resposta dessa rota.
- Pré-conexão ao Google Fonts e badges regulatórios genéricos no rodapé principal. Documentação histórica continua disponível no Git.

## Pendências de evolução

- Provisionar Supabase de desenvolvimento isolado. Validar cadastro, sessão, RLS, lote, organizações, templates, callback, storage privado e exclusão expirada com usuários distintos.
- Criar migração limpa e backup/restauração testados com dados sintéticos. Substituir os scripts de correção/reset por migrações incrementais com política de rollback.
- Validar CMS em leitores externos e adicionar cadeia, revogação, política temporal e validação de vários signatários antes de alegações regulatórias.
- Medir PDFs reais com diferentes tamanhos e complexidades, RAM de pico, concorrência, tempo de assinatura e bundles cloud. Configurar limite de tamanho antes de parse multipart, métricas de falha, limites distribuídos e tarefas com retry idempotente.
- Revisar auditoria e privacidade de todos os fluxos históricos antes de publicar. Monitorar advisories no CI, testar upgrades em PR pequeno e revisar alertas antes de qualquer release.
