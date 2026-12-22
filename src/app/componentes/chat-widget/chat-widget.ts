import { Component, signal } from '@angular/core';
import { AgenteService } from '../../services/agente-service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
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

@Component({
  selector: 'app-chat-widget',
  imports: [CommonModule, FormsModule],
  templateUrl: './chat-widget.html',
  styleUrl: './chat-widget.css',
})
export class ChatWidget {
  aberto = signal(false)
  carregando = signal(false)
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
    this.carregando.set(true);

    this.agenteService.enviarMensagem(this.sessionId, texto).subscribe({
      next: (resposta) => {
        if (resposta.acaoSugerida) {
          // O "Digitando..." continua até o resultado da ação ser respondido.
          this.executarAcaoSugerida(resposta.acaoSugerida);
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
    this.mensagens.update(msgs => [...msgs, { autor: 'agente', texto }]);
    this.carregando.set(false);
  }

  private executarAcaoSugerida(acao: AcaoSugerida): void {
    switch (acao.tipo) {
      case 'ADICIONAR_CARRINHO':
        this.executarAdicao(acao);
        break;
      case 'REMOVER_CARRINHO':
        this.executarRemocao(acao);
        break;
      default:
        this.responder('Ainda não consigo executar essa operação.');
    }
  }

  private executarRemocao(acao: AcaoSugerida): void {
    const resultado = this.carrinhoService.removerItem(
      acao.pecaId, acao.quantidade, acao.cor, acao.tamanho);

    this.enviarResultadoAcao({
      tipo: 'REMOVER_CARRINHO',
      sucesso: resultado.status === 'removido',
      detalhe: this.descreverRemocao(resultado)
    });
  }

  private descreverRemocao(resultado: ResultadoRemocao): string {
    switch (resultado.status) {
      case 'removido':
        return resultado.quantidadeRestante > 0
          ? `${resultado.quantidadeRemovida} unidade(s) de ${resultado.nome} removida(s) do carrinho; restam ${resultado.quantidadeRestante}`
          : `${resultado.nome} removido do carrinho`;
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

  private executarAdicao(acao: AcaoSugerida): void {
    this.pecaService.getPecaPeloId(acao.pecaId).subscribe({
      next: (peca) => {
        if (acao.cor && acao.tamanho) {
          this.variacaoServico.listar(acao.pecaId).subscribe({
            next: (variacoes) => {
              const variacao = variacoes.find(
                v => v.cor === acao.cor && v.tamanho === acao.tamanho
              );
              this.finalizarAdicao(peca, acao, variacao);
            },
            error: () => this.reportarFalha(acao, 'Não foi possível confirmar a variação do produto.')
          });
        } else {
          this.finalizarAdicao(peca, acao, undefined);
        }
      },
      error: () => this.reportarFalha(acao, 'Não foi possível encontrar o produto.')
    });
  }

  private finalizarAdicao(peca: Peca, acao: AcaoSugerida, variacao: PecaVariacao | undefined): void {
    this.carrinhoService.adicionarItem(
      peca, acao.quantidade ?? 1, variacao, acao.cor ?? undefined, acao.tamanho ?? undefined);

    const detalhesVariacao = [acao.cor, acao.tamanho].filter(Boolean).join(', ');
    const detalhe = detalhesVariacao
      ? `${peca.nome} (${detalhesVariacao}) adicionado ao carrinho`
      : `${peca.nome} adicionado ao carrinho`;

    this.enviarResultadoAcao({ tipo: 'ADICIONAR_CARRINHO', sucesso: true, detalhe });
  }

  private reportarFalha(acao: AcaoSugerida, motivo: string): void {
    this.enviarResultadoAcao({ tipo: acao.tipo, sucesso: false, detalhe: motivo });
  }

  private enviarResultadoAcao(resultadoAcao: ResultadoAcao): void {
    this.carregando.set(true);
    this.agenteService.enviarResultadoAcao(this.sessionId, resultadoAcao).subscribe({
      // Sem texto do agente (ou sem resposta), mostra o que de fato aconteceu.
      next: (resposta) => this.responder(resposta.resposta?.trim() || resultadoAcao.detalhe),
      error: () => this.responder(resultadoAcao.detalhe)
    });
  }
}
