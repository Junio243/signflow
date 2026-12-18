# SignFlow 2.0

Estação de PDFs para executar no notebook. Prepare um registro visual, confira a integridade de uma cópia ou assine com um certificado PKCS#12 pela linha de comando.

## Instalação no Windows

Use Node.js 22.12 ou mais recente. O CI usa Node 24.

```powershell
npm ci
npm run build
npm run start:local
```

Abra [127.0.0.1:3000/local](http://127.0.0.1:3000/local). Para desenvolvimento com atualização ao editar, use `npm run dev:local`. Para outra porta, por exemplo, use `npm run start:local -- --port 3179`.

## Uso

- **Preparar PDF.** Selecione um arquivo de até 10 MB e 100 páginas e informe o nome. Baixe a cópia com uma página de registro visual e, separadamente, o comprovante JSON. A data registrada vem do relógio local.
- **Conferir integridade.** Informe o PDF e o valor de `outputSha256` do comprovante. Use `originalSha256` se estiver conferindo o original. A origem do hash precisa ser confiável.
- **Assinar com certificado.** Se você já tem seu próprio .p12 ou .pfx, use PowerShell 7 e forneça um caminho de saída novo. O comando limita o PDF a 20 MB e o certificado a 1 MB. Use caminhos entre aspas.

```powershell
( Read-Host -MaskInput 'Senha do certificado' ) | npm run --silent sign:p12 -- 'entrada.pdf' 'certificado.p12' 'assinado.pdf'
```

O registro visual fica separado da assinatura digital CMS. O modo de conferência SHA-256 mede igualdade dos bytes. O CLI permite assinar com um certificado fornecido pelo operador, e a confiança no certificado segue a entidade emissora e a política do leitor. Armazene o certificado em local protegido. O modo local não funciona como serviço de verificação de ICP-Brasil.

### Demonstração rápida: conferir a cópia

1. Abra `/local`. Em **Preparar PDF**, selecione um PDF de exemplo e informe um nome fictício. Quando o resultado estiver pronto, clique em **Baixar PDF** e **Baixar comprovante**.
2. Em **Conferir integridade**, selecione o PDF baixado. Cole o valor `outputSha256` do comprovante JSON e clique em **Conferir PDF**. O PDF deve corresponder ao hash informado.
3. Selecione o PDF original e confira de novo com o mesmo `outputSha256`. O resultado deve indicar que não corresponde, porque a cópia preparada ganhou uma página de registro visual. Para conferir o original, use `originalSha256`.

Essa conferência compara os bytes do PDF. Ela não verifica a identidade de quem assinou nem a validade de um certificado.

## Desenvolvimento e testes

```powershell
npm run lint
npm run type-check
npm test
npm run build
npm run test:e2e
```

No Windows o teste de navegador usa o Chrome instalado. No CI ele usa Chromium pelo Playwright. A aplicação local e as APIs de conta têm modos diferentes. Sem configuração Supabase, `GET /api/health` retorna o estado local e as APIs legadas de conta e dados respondem 503. Com configuração, o status reflete uma consulta limitada ao backend.

A interface em `app/local` carrega o módulo PDF no worker quando acionado. `lib/local-pdf.ts` trata edição visual e SHA-256. `lib/p12-pdf.mjs` contém o motor CMS usado pelo CLI e pelo servidor. As rotas históricas, editor, autenticação e infraestrutura Supabase permanecem em `app`, `components`, `lib` e `supabase`.

### Ambiente com conta e armazenamento

Aponte `.env.local` para um projeto isolado e utilize [.env.example](.env.example) como referência. Antes de ativar o modo cloud, revise [o schema](supabase/schema.sql), [as políticas](supabase/policies.sql) e [as migrações históricas](supabase/migrations/). Parte do histórico é material de recuperação com resets. O plano de aplicação e rollback ainda depende da revisão de banco em staging. Confira os riscos de autorização, storage e confiança do certificado no [acompanhamento](docs/MODERNIZACAO.md).

### Recuperação

Para abrir uma cópia separada da aplicação histórica, execute `git worktree add --detach ../signflow-recuperado signflow-app-base-2026-09-24`. Para abrir a branch principal tal como recebida, use `git worktree add --detach ../signflow-main-original signflow-original-2026-11-29`. Isso preserva a pasta de modernização. As duas tags e o código de modernização são locais.

Licença do projeto histórico em [LICENSE](LICENSE).
