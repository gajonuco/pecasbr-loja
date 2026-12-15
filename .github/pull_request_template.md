## O quê e por quê
<!-- 1 a 3 frases: o problema e a solução. A lista de arquivos o diff já mostra. -->

Closes/Refs gajonuco/pecasbr-api#

## O que mudou
-

## Como foi validado
- [ ] `npm run build` passou (resultado:)
- [ ] `npm test -- --watch=false --browsers=ChromeHeadless` (resultado, comparado com a `main`:)
- Teste manual (desktop e celular):
- Captura de tela (se houve mudança visual):

## Impacto
- Depende de mudança no `pecasbr-api`: sim/não. Se sim, já está implantada?
- Área sensível (`interceptors/`, `guards/`, checkout, pagamento, cache do service worker): sim/não. Se sim, qual?
- i18n (`pt.json`/`es.json`) atualizado, se houve texto novo: sim/não/não se aplica

## Riscos e fora de escopo
-

## Checklist
- [ ] CI verde (build obrigatório; testes ainda não bloqueiam — ver issue de testes quebrados)
- [ ] Sem segredos, `console.log` ou token novo logado
- [ ] Revisado em layout mobile
