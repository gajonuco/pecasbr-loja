---
name: resumo-pr
description: Redige a descrição do PR a partir do diff real e dos testes executados, usando o template de PR deste repositório. Use quando o mantenedor pedir a descrição, o resumo ou o fechamento de uma tarefa pronta para PR.
---

# Resumo de PR

Produz a descrição do PR com base em evidência. O formato vem de `.github/pull_request_template.md`; esta skill diz como preenchê-lo.

## Passos
1. Reúna a evidência: `git branch --show-current`, `git log main..HEAD --oneline` e `git diff main...HEAD --stat`. O número da issue vem do nome da branch (`feature/<nº>-<slug>`) e se refere ao `pecasbr-api`; se não houver, pergunte.
2. Leia `.github/pull_request_template.md` e preencha todas as seções, na ordem.
3. Testes: informe só o que foi executado nesta conversa (`npm run build`, `npm test -- --watch=false --browsers=ChromeHeadless`), com o resultado real. Compare falhas de teste com a `main` antes de atribuí-las a esta mudança. Se nada foi rodado, escreva "não executado" e ofereça rodar.
4. Se a mudança alterou algo visível na tela, peça (ou anexe, se tiver) captura de tela antes/depois.
5. Impacto: a mudança depende de algo no `pecasbr-api`? Já está implantado lá? Texto novo entrou em `pt.json` e `es.json`?
6. Explique o que mudou e por quê. Não liste arquivo por arquivo: o diff já mostra.
7. Use `Closes gajonuco/pecasbr-api#<nº>` só se este PR conclui a issue sozinho; caso a dupla de repositórios ainda precise de outro PR, use `Refs gajonuco/pecasbr-api#<nº>` e diga qual falta.
8. Mostre o texto e espere aprovação. Criar ou editar o PR só se o mantenedor pedir, e a branch precisa já estar publicada por ele (`git push`).

## Cuidados
- Separe o que foi visto (diff, saída de comando) do que é inferência, e marque a inferência.
- Sem segredos, tokens ou dados pessoais no texto.
