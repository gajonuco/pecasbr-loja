import { Component, signal } from '@angular/core';
import { AgenteService } from '../../services/agente-service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { catchError, concatMap, defer, from, map, Observable, of, switchMap, toArray } from 'rxjs';
import { PecaService } from '../../services/peca-service';
import { PecaVariacaoServico } from '../../services/peca-variacao-servico';
import { CarrinhoService, ResultadoRemocao } from '../../services/carrinho-service';
import { AcaoSugerida, ResultadoAcao } from '../../model/AgenteMensagem';
import { PecaVariacao } from '../../model/PecaVariacao';
import { Peca } from '../../model/Peca';

interface MensagemChat {
  autor: 'cliente' | 'agente'
  texto: string;
}

interface ConfirmacaoPendente {
  itens: string[];
  concluir: (resultado: ResultadoAcao) => void;
}

const RESPOSTAS_QUE_CONFIRMAM = ['sim', 's', 'confirmo', 'confirmar', 'pode remover', 'sim pode remover'];

@Component({
  selector: 'app-chat-widget',
  imports: [CommonModule, FormsModule],
  templateUrl: './chat-widget.html',
  styleUrl: './chat-widget.css',
})
export class ChatWidget {
  aberto = signal(false)
  carregando = signal(false)
  confirmacaoPendente = signal<ConfirmacaoPendente | null>(null)
  mensagemAtual = '';
  private readonly sessionId = crypto.randomUUID();
  mensagens = signal<MensagemChat[]>([
    {
      autor: 'agente',
      texto: 'Olá! Posso te ajudar a encontrar produtos na loja. O que você procura?'
    }
  ])

  constructor(
    private agenteService: AgenteService,
    private pecaService: PecaService,
    private variacaoServico: PecaVariacaoServico,
    private carrinhoService: CarrinhoService
  ) { }
  public alternarAberto(): void {
    this.aberto.update(valor => !valor);
  }

  public enviar(): void {
    const texto = this.mensagemAtual.trim();
    if (!texto || this.carregando()) {
      return;
    }

    this.mensagens.update(msgs => [...msgs, {
      autor: 'cliente', texto
    }])
    this.mensagemAtual = '';

    if (this.confirmacaoPendente()) {
      this.interpretarConfirmacao(texto);
      return;
    }
    this.carregando.set(true);

    this.agenteService.enviarMensagem(this.sessionId, texto).subscribe({
      next: (resposta) => {
        const acoes = resposta.acoesSugeridas?.length
          ? resposta.acoesSugeridas
          : resposta.acaoSugerida ? [resposta.acaoSugerida] : [];
        if (acoes.length > 0) {
          // O "Digitando..." continua até os resultados das ações serem respondidos.
          this.executarAcoes(acoes);
          return;
        }
        this.responder(resposta.resposta?.trim()
          || 'Não consegui processar sua mensagem agora. Tente novamente.');
      },
      error: (erro) => {
        this.responder(erro.status === 429
          ? 'Estou com muitas mensagens no momento. Tente novamente em instantes.'
          : 'Não consegui processar sua mensagem agora. Tente novamente.');
      }
    })
  }

  private responder(texto: string): void {
    this.adicionarMensagemDoAgente(texto);
    this.carregando.set(false);
  }

  private adicionarMensagemDoAgente(texto: string): void {
    this.mensagens.update(msgs => [...msgs, { autor: 'agente', texto }]);
  }

  /** Executa uma ação de cada vez e só então envia todos os resultados juntos. */
  private executarAcoes(acoes: AcaoSugerida[]): void {
    from(acoes).pipe(
      concatMap(acao => this.executarAcao(acao).pipe(
        catchError(() => of(this.falha(acao, 'Não foi possível executar a operação.')))
      )),
      toArray()
    ).subscribe(resultados => this.enviarResultados(resultados));
  }

  private executarAcao(acao: AcaoSugerida): Observable<ResultadoAcao> {
    switch (acao.tipo) {
      case 'ADICIONAR_CARRINHO':
        return this.executarAdicao(acao);
      case 'REMOVER_CARRINHO':
        return defer(() => of(this.executarRemocao(acao)));
      case 'ESVAZIAR_CARRINHO':
        return this.executarEsvaziamento(acao);
      default:
        return of(this.falha(acao, 'Ainda não consigo executar essa operação.'));
    }
  }

  private executarRemocao(acao: AcaoSugerida): ResultadoAcao {
    const resultado = this.carrinhoService.removerItem(
      acao.pecaId!, acao.quantidade, acao.cor, acao.tamanho);

    return {
      tipo: 'REMOVER_CARRINHO',
      sucesso: resultado.status === 'removido',
      detalhe: this.descreverRemocao(resultado, acao)
    };
  }

  private descreverRemocao(resultado: ResultadoRemocao, acao: AcaoSugerida): string {
    switch (resultado.status) {
      case 'removido': {
        const produto = this.descreverProduto(resultado.nome, acao.cor, acao.tamanho);
        return resultado.quantidadeRestante > 0
          ? `${resultado.quantidadeRemovida} unidade(s) de ${produto} removida(s) do carrinho; restam ${resultado.quantidadeRestante}`
          : `${produto} removido do carrinho`;
      }
      case 'variacao_ambigua':
        return `Há mais de uma variação de ${resultado.nome} no carrinho (${resultado.variacoes.join('; ')}). É preciso informar qual remover`;
      case 'variacao_nao_encontrada':
        return `Essa variação de ${resultado.nome} não está no carrinho. No carrinho há: ${resultado.variacoes.join('; ')}`;
      case 'nao_encontrado':
        return 'Esse produto não está no carrinho';
      case 'quantidade_invalida':
        return 'A quantidade informada é inválida';
    }
  }

  private executarEsvaziamento(acao: AcaoSugerida): Observable<ResultadoAcao> {
    return new Observable<ResultadoAcao>(assinante => {
      const itens = this.carrinhoService.descreverItens();
      const concluir = (resultado: ResultadoAcao) => {
        assinante.next(resultado);
        assinante.complete();
      };

      if (itens.length === 0) {
        concluir(this.falha(acao, 'O carrinho já está vazio.'));
        return;
      }
      this.pedirConfirmacao({ itens, concluir });
    });
  }

  private pedirConfirmacao(pendente: ConfirmacaoPendente): void {
    this.confirmacaoPendente.set(pendente);
    this.responder(`Estes são os itens do seu carrinho:\n${this.listar(pendente.itens)}\nDeseja remover todos?`);
  }

  private interpretarConfirmacao(texto: string): void {
    const resposta = texto.toLocaleLowerCase('pt-BR').replace(/[.,!]/g, '').replace(/\s+/g, ' ').trim();

    if (RESPOSTAS_QUE_CONFIRMAM.includes(resposta)) {
      this.confirmarEsvaziamento();
    } else if (/^(não|nao|cancel)/.test(resposta)) {
      this.cancelarEsvaziamento();
    } else {
      this.adicionarMensagemDoAgente('Responda “sim” para remover todos os itens ou “não” para cancelar.');
    }
  }

  public confirmarEsvaziamento(): void {
    const pendente = this.confirmacaoPendente();
    if (!pendente) {
      return;
    }

    // O carrinho pode ter mudado na tela enquanto a confirmação estava aberta.
    const itens = this.carrinhoService.descreverItens();
    if (itens.length > 0 && itens.join('|') !== pendente.itens.join('|')) {
      this.pedirConfirmacao({ ...pendente, itens });
      return;
    }

    this.carrinhoService.esvaziar();
    this.encerrarConfirmacao(pendente, {
      tipo: 'ESVAZIAR_CARRINHO',
      sucesso: true,
      detalhe: `Todos os itens foram removidos do carrinho:\n${this.listar(pendente.itens)}`
    });
  }

  public cancelarEsvaziamento(): void {
    const pendente = this.confirmacaoPendente();
    if (!pendente) {
      return;
    }

    this.encerrarConfirmacao(pendente, {
      tipo: 'ESVAZIAR_CARRINHO',
      sucesso: false,
      detalhe: 'O cliente cancelou a remoção; nenhum item foi removido.'
    });
  }

  private encerrarConfirmacao(pendente: ConfirmacaoPendente, resultado: ResultadoAcao): void {
    this.confirmacaoPendente.set(null);
    this.carregando.set(true);
    pendente.concluir(resultado);
  }

  private executarAdicao(acao: AcaoSugerida): Observable<ResultadoAcao> {
    const pecaId = acao.pecaId!;

    return this.pecaService.getPecaPeloId(pecaId).pipe(
      switchMap(peca => {
        if (!acao.cor && !acao.tamanho) {
          return of(this.finalizarAdicao(peca, acao, undefined));
        }
        return this.variacaoServico.listar(pecaId).pipe(
          map(variacoes => this.adicionarVariacao(peca, acao, variacoes)),
          catchError(() => of(this.falha(acao, 'Não foi possível confirmar a variação do produto.')))
        );
      }),
      catchError(() => of(this.falha(acao, 'Não foi possível encontrar o produto.')))
    );
  }

  private adicionarVariacao(peca: Peca, acao: AcaoSugerida, variacoes: PecaVariacao[]): ResultadoAcao {
    const confere = (valor?: string, pedido?: string | null) =>
      !pedido || valor?.trim().toLocaleLowerCase('pt-BR') === pedido.trim().toLocaleLowerCase('pt-BR');
    const candidatas = variacoes.filter(v => confere(v.cor, acao.cor) && confere(v.tamanho, acao.tamanho));

    if (variacoes.length > 0 && candidatas.length === 0) {
      const produto = this.descreverProduto(peca.nome, acao.cor, acao.tamanho);
      return this.falha(acao, `A variação ${produto} não existe.`);
    }
    return this.finalizarAdicao(peca, acao, candidatas.length === 1 ? candidatas[0] : undefined);
  }

  private finalizarAdicao(peca: Peca, acao: AcaoSugerida, variacao: PecaVariacao | undefined): ResultadoAcao {
    const quantidade = acao.quantidade ?? 1;
    // Prefere a grafia do cadastro (ex.: "gg" pedido no chat vira "GG").
    const cor = variacao?.cor ?? acao.cor ?? undefined;
    const tamanho = variacao?.tamanho ?? acao.tamanho ?? undefined;
    this.carrinhoService.adicionarItem(peca, quantidade, variacao, cor, tamanho);

    return {
      tipo: 'ADICIONAR_CARRINHO',
      sucesso: true,
      detalhe: `${quantidade} unidade(s) de ${this.descreverProduto(peca.nome, cor, tamanho)} adicionada(s) ao carrinho`
    };
  }

  private descreverProduto(nome: string, cor?: string | null, tamanho?: string | null): string {
    const variacao = [cor, tamanho].filter(Boolean).join(', ');
    return variacao ? `${nome} (${variacao})` : nome;
  }

  private listar(itens: string[]): string {
    return itens.map(item => `• ${item}`).join('\n');
  }

  private falha(acao: AcaoSugerida, motivo: string): ResultadoAcao {
    return { tipo: acao.tipo, sucesso: false, detalhe: motivo };
  }

  private enviarResultados(resultados: ResultadoAcao[]): void {
    this.carregando.set(true);
    // Sem texto do agente (ou sem resposta), mostra o que de fato aconteceu.
    const resumo = resultados.map(resultado => resultado.detalhe).join('\n');
    this.agenteService.enviarResultadosAcao(this.sessionId, resultados).subscribe({
      next: (resposta) => this.responder(resposta.resposta?.trim() || resumo),
      error: () => this.responder(resumo)
    });
  }
}
