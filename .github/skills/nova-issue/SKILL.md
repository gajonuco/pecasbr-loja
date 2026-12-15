---
name: nova-issue
description: Escreve o rascunho de uma issue a partir de um pedido ou de um plano aprovado para a loja, usando os templates deste repositório, e cria a issue no pecasbr-api. Use quando o mantenedor pedir para criar, escrever ou rascunhar uma issue.
---

# Nova issue

Transforma um pedido em issue pronta para revisão. As issues deste projeto vivem no `pecasbr-api`, mesmo quando a mudança é só de frontend — esta skill usa os templates da loja como formato, mas a issue é criada no repositório da API.

## Passos
1. Escolha o template: `.github/ISSUE_TEMPLATE/bug.md` para defeito, `.github/ISSUE_TEMPLATE/tarefa.md` para o resto. Leia o arquivo e mantenha as seções dele.
2. Preencha com fatos. Confirme no código deste repositório (e no `pecasbr-api`, quando a mudança tocar o contrato) os caminhos e nomes que citar. O que não puder confirmar vira pergunta, não afirmação.
3. Título no imperativo, em português, até uns 70 caracteres, sem prefixo de tipo. Indique no corpo (seção "Escopo" ou "Impacto provável") que é uma mudança de frontend (`pecasbr-loja`).
4. Mantenha o escopo para um PR pequeno. Se o texto pedir mais que isso, ou mudar os dois repositórios, proponha dividir em issues ligadas (uma delas pode ser "Refs" da outra).
5. Mostre o rascunho completo (título e corpo) e espere aprovação.
6. Só depois de aprovado, crie a issue em `gajonuco/pecasbr-api` pelo GitHub MCP/`gh`, se disponível; senão entregue título e corpo para o mantenedor colar. Não defina responsáveis nem labels sem pedido. Informe o número da issue criada — ele será usado no nome da branch dos dois repositórios.

## Cuidados
- O repositório é público. Nunca inclua segredos, dados pessoais nem valores de configuração real.
- Para falha de segurança, descreva só o suficiente para priorizar (área e impacto, sem passo a passo de exploração) e sugira registrá-la em um aviso de segurança privado do repositório, em vez de usar o template de bug público.
