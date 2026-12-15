# 0001 - Token do cliente em localStorage

## Status
Proposto

## Contexto
A autenticação do cliente no `pecasbr-api` (ver ADR 0003 daquele repositório) retorna um JWT em `POST /cliente/cadastro` e `POST /cliente/login`. O frontend precisa guardar esse token entre navegações e anexá-lo às requisições autenticadas.

## Decisão
O token é salvo em `localStorage`, na chave `clienteToken` (`AuthService.salvarSessao`). O `authInterceptor` lê essa chave e adiciona `Authorization: Bearer <token>` a toda requisição HTTP feita pela aplicação. O `authGuard` apenas verifica se a chave existe (`AuthService.estaLogado`), sem validar o conteúdo do token. A sessão é encerrada (`AuthService.logout`) quando `GET /cliente/me` responde `401` ou `403` (`inicializarSessao`).

## Alternativas consideradas
Esta é uma análise feita agora, a partir do código existente — não há registro de que as alternativas abaixo tenham sido avaliadas quando a implementação atual foi escrita.

- **Cookie `HttpOnly` definido pelo backend**: reduz a exposição do token a JavaScript (mitiga XSS), mas exigiria que o `pecasbr-api` passasse a emitir/validar cookie (CORS com `credentials`, `SameSite`, possível necessidade de proteção CSRF), uma mudança de contrato que afeta os dois repositórios e não foi proposta até aqui.

## Consequências
- Um XSS bem-sucedido no frontend expõe o token de sessão do cliente, reaproveitável até a expiração (7 dias, ver `pecasbr-api`).
- O token fica acessível a qualquer código JavaScript executado na página. A falha concreta de o interceptor atual não restringir o destino das requisições (enviando o token a domínios de terceiros) é tratada como bug em issue própria (`gajonuco/pecasbr-api#66`) — não é consequência aceita desta decisão, e sim um desvio da decisão que deve ser corrigido.
- Sem mudança de contrato no `pecasbr-api`, migrar para cookie `HttpOnly` não é viável a curto prazo.
