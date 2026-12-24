import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Peca } from '../model/Peca';
import { PecaVariacao } from '../model/PecaVariacao';
import { ItemPedido } from '../model/ItemPedido';
import { Pedido } from '../model/Pedido';

export type ResultadoRemocao =
  | { status: 'removido'; nome: string; quantidadeRemovida: number; quantidadeRestante: number }
  | { status: 'variacao_ambigua' | 'variacao_nao_encontrada'; nome: string; variacoes: string[] }
  | { status: 'nao_encontrado' | 'quantidade_invalida' };

@Injectable({
  providedIn: 'root'
})
export class CarrinhoService {
  private numberOfItens: BehaviorSubject<number>;

  constructor() {
    this.numberOfItens = new BehaviorSubject<number>(this.lerPedido()?.itensPedido.length ?? 0);
  }

  public getNumberOfItens() {
    return this.numberOfItens.asObservable();
  }

  public atualizarQuantidade(qtd: number) {
    this.numberOfItens.next(qtd);
  }

  public lerPedido(): Pedido | null {
    const carrinhoString = localStorage.getItem('AdicionarCarrinho');
    return carrinhoString ? JSON.parse(carrinhoString) : null;
  }

  public adicionarItem(
    peca: Peca,
    quantidade: number,
    variacao?: PecaVariacao,
    cor?: string,
    tamanho?: string
  ): ItemPedido {
    const pedido: Pedido = this.lerPedido()
      ?? Object.assign(new Pedido(), { itensPedido: [], valorTotal: 0 });

    const item = new ItemPedido();
    item.qtdtItem = quantidade;
    item.precoUnitario = peca.precoPromo > 0 ? peca.precoPromo : peca.preco;
    item.precoTotal = item.precoUnitario * item.qtdtItem;
    item.peca = peca;
    item.variacao = variacao;
    item.hexCodeEscolhido = variacao?.hexCode ?? '';
    item.corEscolhida = cor;
    item.tamanhoEscolhido = tamanho;

    pedido.itensPedido.push(item);
    pedido.valorTotal = (pedido.valorTotal ?? 0) + item.precoTotal;

    this.salvar(pedido);

    return item;
  }

  /**
   * Remove um produto do carrinho, total ou parcialmente. Sem quantidade,
   * remove tudo o que houver da variação encontrada. Se cor e tamanho não
   * bastarem para identificar uma única variação, nada é alterado.
   */
  public removerItem(
    pecaId: number,
    quantidade?: number | null,
    cor?: string | null,
    tamanho?: string | null
  ): ResultadoRemocao {
    if (quantidade != null && quantidade <= 0) {
      return { status: 'quantidade_invalida' };
    }

    const pedido = this.lerPedido();
    const doProduto = pedido?.itensPedido.filter(item => item.peca.id === pecaId) ?? [];
    if (!pedido || doProduto.length === 0) {
      return { status: 'nao_encontrado' };
    }

    const nome = doProduto[0].peca.nome;
    const candidatos = doProduto.filter(item =>
      this.confere(item.corEscolhida, cor) && this.confere(item.tamanhoEscolhido, tamanho));

    if (candidatos.length === 0) {
      return { status: 'variacao_nao_encontrada', nome, variacoes: this.descreverVariacoes(doProduto) };
    }

    const variacoes = this.descreverVariacoes(candidatos);
    if (variacoes.length > 1) {
      return { status: 'variacao_ambigua', nome, variacoes };
    }

    // A mesma variação pode ocupar mais de uma linha (adicionada duas vezes).
    const disponivel = candidatos.reduce((total, item) => total + item.qtdtItem, 0);
    const quantidadeRemovida = Math.min(quantidade ?? disponivel, disponivel);
    let falta = quantidadeRemovida;

    for (const item of candidatos) {
      const retirar = Math.min(falta, item.qtdtItem);
      item.qtdtItem -= retirar;
      item.precoTotal = item.precoUnitario * item.qtdtItem;
      falta -= retirar;
    }

    pedido.itensPedido = pedido.itensPedido.filter(item => item.qtdtItem > 0);
    this.recalcularTotal(pedido);
    this.salvar(pedido);

    return {
      status: 'removido',
      nome,
      quantidadeRemovida,
      quantidadeRestante: disponivel - quantidadeRemovida
    };
  }

  /** Remove exatamente a linha escolhida na tela do carrinho. */
  public removerLinha(indice: number): ItemPedido | undefined {
    const pedido = this.lerPedido();
    if (!pedido) {
      return undefined;
    }

    const [removido] = pedido.itensPedido.splice(indice, 1);
    this.recalcularTotal(pedido);
    this.salvar(pedido);

    return removido;
  }

  private confere(valorDoItem?: string, filtro?: string | null): boolean {
    return !filtro?.trim() || this.normalizar(valorDoItem) === this.normalizar(filtro);
  }

  private normalizar(valor?: string): string {
    return (valor ?? '').trim().toLocaleLowerCase('pt-BR');
  }

  private descreverVariacoes(itens: ItemPedido[]): string[] {
    const descricoes = itens.map(item => [
      item.corEscolhida ? `cor ${item.corEscolhida}` : '',
      item.tamanhoEscolhido ? `tamanho ${item.tamanhoEscolhido}` : ''
    ].filter(Boolean).join(', ') || 'sem variação');

    return [...new Set(descricoes)];
  }

  private recalcularTotal(pedido: Pedido): void {
    pedido.valorTotal = pedido.itensPedido.reduce((total, item) => total + item.precoTotal, 0);
  }

  private salvar(pedido: Pedido): void {
    localStorage.setItem('AdicionarCarrinho', JSON.stringify(pedido));
    this.atualizarQuantidade(pedido.itensPedido.length);
  }

    /** Uma linha de texto por produto e variação, com as unidades somadas. */
  public descreverItens(): string[] {
    const quantidades = new Map<string, number>();

    for (const item of this.lerPedido()?.itensPedido ?? []) {
      const variacao = [item.corEscolhida, item.tamanhoEscolhido].filter(Boolean).join(', ');
      const descricao = variacao ? `${item.peca.nome} (${variacao})` : item.peca.nome;
      quantidades.set(descricao, (quantidades.get(descricao) ?? 0) + item.qtdtItem);
    }

    return [...quantidades].map(([descricao, quantidade]) => `${quantidade}x ${descricao}`);
  }

  /** Remove todos os itens em uma única gravação. */
  public esvaziar(): void {
    const pedido = this.lerPedido();
    if (!pedido) {
      return;
    }

    pedido.itensPedido = [];
    pedido.valorTotal = 0;
    this.salvar(pedido);
  }
}
