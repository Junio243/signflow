# Guia de Contribuição

Obrigado por considerar contribuir para o SignFlow! 🎉

## 🚀 Como Contribuir

### 1. Tipos de Contribuição Bem-Vindas
- 🐛 **Correção de bugs**
- ✨ **Novas funcionalidades**
- 📚 **Melhorias na documentação**
- 🔒 **Melhorias de segurança**
- ♻️ **Refatoração/performance**
- 🧪 **Testes**
- 🌍 **Traduções (PT/EN/ES)**

### 2. Antes de Começar
- Verifique se já existe uma [issue](https://github.com/Junio243/signflow/issues) para o que você quer fazer
- Para features grandes, abra uma issue primeiro para discutir
- Fork o repositório e crie uma branch descritiva

## 🛠️ Setup do Ambiente

```bash
# 1. Clone seu fork
git clone https://github.com/SEU_USUARIO/signflow.git
cd signflow

# 2. Adicione upstream
git remote add upstream https://github.com/Junio243/signflow.git

# 3. Instale dependências
npm install

# 4. Configure variáveis de ambiente
cp .env.example .env.local
# Edite .env.local com suas credenciais Supabase

# 5. Execute o banco (SQL no Supabase Dashboard)
# database/schema.sql

# 6. Inicie desenvolvimento
npm run dev
```

## 📝 Padrões de Código

### Commits (Conventional Commits)
```
<type>(<scope>): <descrição curta>

[corpo opcional]

[rodapé opcional]
```

**Types:**
- `feat`: Nova funcionalidade
- `fix`: Correção de bug
- `docs`: Documentação
- `style`: Formatação (sem mudança de lógica)
- `refactor`: Refatoração
- `test`: Testes
- `chore`: Manutenção (deps, configs, etc.)
- `perf`: Performance
- `security`: Segurança

**Exemplos:**
```
feat(auth): adicionar login com magic link
fix(editor): corrigir posicionamento de assinatura em PDFs paisagem
docs(readme): atualizar instruções de deploy
chore(deps): atualizar next.js para 15.5.10
```

### Branch Naming
```
<type>/<descrição-curta>
feat/magic-link-login
fix/pdf-landscape-signature
docs/deploy-instructions
```

### Code Style
- **ESLint**: `npm run lint` (auto-fix: `npm run lint -- --fix`)
- **TypeScript**: `npm run type-check`
- **Prettier**: Integrado no ESLint
- **Imports**: Ordenados (externos → internos → relatives)

## 🧪 Testes

```bash
# Rodar todos os testes
npm test

# Modo watch
npm run test:watch

# Com coverage
npm run test:coverage
```

**Requisitos:**
- Novas features **devem** ter testes
- Bug fixes **devem** ter teste de regressão
- Cobertura mínima: 80% (statements/branches/functions/lines)

## 🔄 Fluxo de Pull Request

1. **Crie branch** a partir de `main`
2. **Desenvolva** com commits atômicos
3. **Teste localmente** (`npm test && npm run lint && npm run type-check && npm run build`)
4. **Push** para seu fork
5. **Abra PR** contra `Junio243/signflow:main`
6. **Preencha** o template de PR completamente
7. **Aguarde** review (automático + humano)

### Critérios de Merge
- ✅ Todos os checks passam (CI)
- ✅ Pelo menos 1 approval
- ✅ Sem conflitos com `main`
- ✅ CHANGELOG.md atualizado (se user-facing)
- ✅ Documentação atualizada (se aplicável)

## 🌍 Internacionalização

O SignFlow suporta **PT-BR, EN, ES**.

### Adicionando Textos
1. Adicione em `lib/i18n/translations.ts`
2. Use as chaves: `pt`, `en`, `es`
3. Teste com `npm run dev` trocando idioma no seletor

### Novos Idiomas
1. Adicione locale em `lib/i18n/translations.ts`
2. Atualize `middleware.ts` (locale detection)
3. Adicione bandeira no seletor
4. Traduza todas as chaves existentes

## 🔒 Segurança

- **NUNCA** commite secrets (.env, chaves, tokens)
- Use `.env.local` (gitignored)
- Report vulnerabilidades em **security@signflow.com** (ver `SECURITY.md`)

## 📦 Release Process

Releases são feitos via **GitHub Actions** na tag `v*`:

```bash
# Local (para testar)
npm version patch|minor|major
git push origin main --tags

# CI fará:
# 1. Build + test
# 2. Create GitHub Release
# 3. Deploy Vercel (auto)
```

## 🏷️ Labels das Issues

| Label | Significado |
|-------|-------------|
| `bug` | Bug confirmado |
| `enhancement` | Feature request |
| `documentation` | Docs |
| `good first issue` | Bom para iniciantes |
| `help wanted` | Precisa de ajuda |
| `security` | Relacionado a segurança |
| `i18n` | Internacionalização |
| `breaking-change` | Quebra compatibilidade |

## 💬 Comunicação

- **Issues**: Bugs, features, dúvidas técnicas
- **Discussions**: Perguntas gerais, ideias, showcase
- **Email**: security@signflow.com (apenas vulnerabilidades)

## 📄 Licença

Ao contribuir, você concorda que suas contribuições serão licenciadas sob **GPL-2.0** (mesma licença do projeto).

---

**Dúvidas? Abra uma [Discussion](https://github.com/Junio243/signflow/discussions) ou [Issue](https://github.com/Junio243/signflow/issues/new/choose)!**