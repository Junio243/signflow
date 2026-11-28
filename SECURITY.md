# Política de Segurança

## Versões Suportadas

Atualmente fornecemos atualizações de segurança para as seguintes versões:

| Versão | Suportada |
|--------|-----------|
| 1.x.x  | ✅ Sim    |
| < 1.0  | ❌ Não    |

## Reportando Vulnerabilidades

**NÃO abra issues públicas para vulnerabilidades de segurança.**

Se você descobrir uma vulnerabilidade de segurança, por favor reporte de forma responsável:

### 📧 Email Privado
Envie detalhes para: **security@signflow.com**

### 🔐 O que incluir
- Descrição da vulnerabilidade
- Passos para reproduzir (se possível)
- Impacto potencial
- Versão afetada
- Qualquer proof-of-concept (sem dados reais)

### ⏱️ Tempo de Resposta
- **Confirmação**: dentro de 48 horas
- **Avaliação inicial**: dentro de 7 dias
- **Correção**: depende da severidade (crítico: 72h, alto: 7 dias, médio: 30 dias)

## Divulgação Responsável

Seguimos o modelo de **divulgação coordenada**:
1. Você reporta privadamente
2. Nós confirmamos e investigamos
3. Nós desenvolvemos e testamos a correção
4. Nós lançamos a correção (patch release)
5. Nós divulgamos publicamente com crédito (se desejado)

## Programa de Bug Bounty

Atualmente não temos um programa formal de bug bounty, mas:
- Creditamos pesquisadores no `SECURITY_HALL_OF_FAME.md`
- Oferecemos swag/merch do SignFlow para achados válidos

## Melhores Práticas de Segurança Implementadas

- ✅ Content Security Policy (CSP) rigoroso
- ✅ Row Level Security (RLS) no Supabase
- ✅ Autenticação via Supabase Auth (email/password + magic links)
- ✅ Rate limiting em APIs sensíveis
- ✅ Security headers (HSTS, X-Frame-Options, etc.)
- ✅ Auditoria de ações críticas
- ✅ Validação de entrada em todas as rotas
- ✅ Sanitização de erros em produção
- ✅ Assinatura HMAC em webhooks
- ✅ Sessões seguras com expiração

## Contato

- **Email**: security@signflow.com
- **PGP Key**: Disponível em https://signflow.com/security/pgp-key.asc

---

*Obrigado por ajudar a manter o SignFlow seguro! 🛡️*