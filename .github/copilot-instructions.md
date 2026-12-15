# Instruções do repositório — pecasbr-loja

Front-end (Angular 20, componentes standalone) da loja de um e-commerce de moda feminina. Consome a API REST do `pecasbr-api` (dono do contrato). Mudanças em rotas, DTOs, status de pedido ou regras de acesso vêm de lá; este repositório nunca define contrato por conta própria.

## Idioma
- Explique, comente e escreva commits e PRs em português do Brasil. Nomes de domínio ficam em português (`Peca`, `Pedido`, `Cliente`), seguindo o que já existe em `model/` e `services/`; termos técnicos, em inglês.

## Stack e comandos
- Angular 20.3 (standalone components, sem `NgModule`), TypeScript 5.9, RxJS 7, `@ngx-translate/core`, `ngx-mask`, `@angular/service-worker` (PWA).
- Node exigido pelo Angular CLI 20: `^20.19.0 || ^22.12.0 || >=24.0.0` (o "Node 18+" do README está desatualizado — não corrija o README nesta tarefa, é dívida conhecida).
- Instalar: `npm ci`. Rodar: `npm start` (proxy `/api` → `http://localhost:8080`, ver `proxy.conf.json`). Build: `npm run build` (saída em `dist/oficina_mecanica/`). Testes: `npm test -- --watch=false --browsers=ChromeHeadless`.
- Não há ESLint configurado (nem dependência, nem script) e o Prettier não está instalado apesar do bloco `prettier` em `package.json`. Não adicione lint nem reformate arquivos existentes para uma ferramenta que não roda aqui; proponha isso como issue própria, se for o caso. A checagem estática disponível hoje é o compilador (`strict`, `strictTemplates` ligados em `tsconfig.json`), via `npm run build`.
- Estilo: `.editorconfig` já define UTF-8, indentação de 2 espaços, aspas simples em `.ts` e nova linha final. Siga isso, não o Checkstyle do `pecasbr-api` (não se aplica aqui).

## Arquitetura (`src/app`)
`componentes/` (telas e UI) → `services/` (chamadas HTTP e regras de apresentação) → `model/` (tipos/interfaces). Também: `guards/` (`authGuard`), `interceptors/` (`authInterceptor`), `environments/` (`environment.ts`/`environment.prod.ts`, troca via `fileReplacements` do `angular.json`).
- Componentes e services tratam de tela, estado local e chamada HTTP. Regra de negócio de preço, estoque, frete e status de pedido é da API — não replique cálculo que a API já faz.

## Padrão alvo: use em código novo
- Componentes standalone, com `inject()` (ver `auth-guard.ts`) preferido a injeção por construtor em código novo; em arquivo existente que já usa construtor, siga o padrão dele.
- `signal` para estado local do componente (ver `ChatWidget`); `@if`/`@for` nos templates, não `*ngIf`/`*ngFor`.
- Services com `providedIn: 'root'`.
- Tipos em `model/`, sem `any`.
- Chamada à API própria sempre a partir de `environment.apiURL`, nunca URL fixa; parâmetros de query via `HttpParams`, não concatenação de string.
- Nome de arquivo sem sufixo `.component`/`.service` (ex.: `peca-service.ts`, `chat-widget.ts`), como já é o padrão do repositório.

## Internacionalização (i18n)
- Toda a interface deve existir em `pt` e `es` (`src/assets/i18n/pt.json`, `es.json`). Texto novo de tela entra nos dois arquivos; não deixe string fixa em português no template.

## Contrato com a API (`pecasbr-api`)
- Antes de mudar um tipo em `model/` ou uma chamada em `services/`, confira o controller e o DTO correspondentes no `pecasbr-api` (repositório irmão, geralmente clonado ao lado deste). Se não conseguir acessá-lo, pergunte — não presuma o formato do contrato.
- Se a tarefa exigir mudança na API (rota, DTO, enum, status, permissão), pare e avise: isso é outro PR, em outro repositório, coordenado pela issue principal (ver seção abaixo).

## Mudanças que envolvem API e loja
- Repositórios: `gajonuco/pecasbr-api` (dono do contrato) e `gajonuco/pecasbr-loja`.
- A issue principal fica no `pecasbr-api`. Leia-a antes de planejar. Se não tiver acesso, peça o texto.
- Contrato: rotas, DTOs, enums, erros e permissões. Confira no código do outro repositório; se não conseguir ler, pergunte. Nunca presuma.
- Edite apenas este repositório. O que faltar no outro vira pendência na issue (mostre o texto antes de publicar).
- Se o contrato precisar mudar, pare e avise.
- Diga no plano e no PR a ordem de implantação e se a mudança funciona com a versão atual do outro lado.

## Agente de IA (chat da loja)
- `ChatWidget` → `AgenteService` → `POST /agente/mensagem` no `pecasbr-api` (público). A API só sugere ações (`AcaoSugerida`); quem executa é este frontend, que devolve o resultado em `resultadoAcao`.
- Hoje só existe o tipo `'ADICIONAR_CARRINHO'`. Ação nova enviada pela API exige tratamento explícito aqui (sucesso e falha) antes de a API começar a enviá-la — ver dívida conhecida abaixo.

## Segurança
- Nunca coloque segredo em `environment.ts`/`environment.prod.ts`: esses arquivos vão para o bundle do navegador, são públicos.
- Nunca logue token, CPF, dados pessoais ou conteúdo de conversa do chat (`console.log`/`console.error` incluídos).
- Não use `bypassSecurityTrust*`. `[innerHTML]` só com a sanitização padrão do Angular.
- Áreas sensíveis — destaque no resumo e no PR: `interceptors/`, `guards/`, checkout (`efetivarpedido/`), geração de link de pagamento (`integracao-asaas.ts`), `ngsw-config.json` (cache de respostas de `/api/**`).

## Dívida conhecida: não replique e não corrija fora do escopo da tarefa
- Testes unitários quebrados (ver `gajonuco/pecasbr-api#67`).
- `authInterceptor` adiciona `Authorization` a toda requisição HTTP, sem checar a URL — inclusive para `https://opencep.com` (ver `gajonuco/pecasbr-api#66`; área sensível).
- Idioma padrão divergente: `app.ts`/`app.config.ts` usam `pt` como fallback, `IdiomaService` usa `es`.
- Métodos obsoletos em `ClienteService` (`buscarClientePeloCPF`, `buscarClientePeloTelefone`) mantidos só para não quebrar a compilação de `efetivarpedido.ts` (ver `TODO(#12)` no código).
- `console.log` de depuração remanescente (ex.: `destaques.ts`).
- Uso de `any` em pontos do código existente.
- `WebSocketService` implementado mas não usado por nenhum componente.
- Dependências `@angular/fire`/`firebase` instaladas sem uso no código.
- Nome interno do projeto ainda é `oficina_mecanica` (`angular.json`, `dist/oficina_mecanica`).
- `authInterceptor` registrado em `main.ts`, separado do `provideHttpClient()` de `app.config.ts` (dois registros de `provideHttpClient` no bootstrap).
Se a tarefa tocar uma dessas áreas, melhore só o trecho alterado e avise no resumo. Correção ampla vira issue própria.

## Testes
- `npm test -- --watch=false --browsers=ChromeHeadless`. No estado atual do repositório, grande parte dos testes já falha antes de qualquer mudança (ver `gajonuco/pecasbr-api#67`) — não é a sua branch quebrando-os. Compare sempre com o resultado na `main` antes de atribuir uma falha à sua mudança.
- Mudança de regra de apresentação, rota ou contrato consumido acompanha teste, no padrão dos `*.spec.ts` existentes (Karma/Jasmine, Angular `TestBed`).

## Fluxo de trabalho
- Antes de implementar algo não trivial, apresente um plano curto (arquivos afetados, risco, dependência da API, testes) e espere aprovação.
- Mudanças pequenas e focadas. Não reformate nem renomeie arquivos fora do escopo, não adicione ferramenta nova (lint, dependências) nem edite `package.json`/`angular.json`/CI sem pedido explícito.
- Indentação de 2 espaços, aspas simples em `.ts`, como no `.editorconfig`.
- Branch a partir da `main`: `feature/<nº-da-issue>-<slug>` ou `epic/<slug>`. O número da issue é o do `pecasbr-api` (issues deste projeto vivem lá) e deve ser o mesmo nas branches dos dois repositórios. Nunca commite na `main`.
- Commits em Conventional Commits, em português, sempre citando o repositório da issue: `fix(checkout): corrige cálculo do frete (refs gajonuco/pecasbr-api#28)`. Um `#28` solto apontaria para este repositório, não para a API.
- No PR: `Closes gajonuco/pecasbr-api#<nº>` só quando este PR conclui a issue sozinho. Se a issue também exige mudança na API, use `Refs gajonuco/pecasbr-api#<nº>` até o último PR da dupla, que usa `Closes`.
- PR para a `main`; o merge é do mantenedor. Só execute `git commit`, `git push`, ou crie/edite issues e PRs, quando pedido, mostrando antes o que será feito.

## Definição de pronto
`npm run build` passa; `npm test -- --watch=false --browsers=ChromeHeadless` não aumenta o número de falhas em relação à `main`; nenhum segredo, `console.log` ou token novo logado; texto novo de interface em `pt` e `es`; testes adicionados para regra/rota/contrato alterado. No fim, resuma: o que mudou, quais comandos rodou e o resultado real, se depende de mudança no `pecasbr-api`, riscos e o que ficou de fora.
