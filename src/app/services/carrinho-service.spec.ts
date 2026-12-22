import { TestBed } from '@angular/core/testing';

import { CarrinhoService } from './carrinho-service';
import { Peca } from '../model/Peca';

describe('CarrinhoService', () => {
  let service: CarrinhoService;

  const calca = { id: 1, nome: 'Calça', preco: 100, precoPromo: 0 } as Peca;

  beforeEach(() => {
    localStorage.removeItem('AdicionarCarrinho');
    TestBed.configureTestingModule({});
    service = TestBed.inject(CarrinhoService);
  });

  afterEach(() => localStorage.removeItem('AdicionarCarrinho'));

  const tamanhos = () => service.lerPedido()!.itensPedido.map(item => item.tamanhoEscolhido);

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('remove a linha inteira quando a quantidade não é informada', () => {
    service.adicionarItem(calca, 2, undefined, 'Preta', 'G');

    const resultado = service.removerItem(1);

    expect(resultado.status).toBe('removido');
    expect(service.lerPedido()!.itensPedido.length).toBe(0);
    expect(service.lerPedido()!.valorTotal).toBe(0);
  });

  it('decrementa a quantidade e recalcula o total na remoção parcial', () => {
    service.adicionarItem(calca, 3, undefined, 'Preta', 'G');

    service.removerItem(1, 1);

    const item = service.lerPedido()!.itensPedido[0];
    expect(item.qtdtItem).toBe(2);
    expect(item.precoTotal).toBe(200);
    expect(service.lerPedido()!.valorTotal).toBe(200);
  });

  it('remove uma variação sem afetar a outra', () => {
    service.adicionarItem(calca, 1, undefined, 'Preta', 'G');
    service.adicionarItem(calca, 1, undefined, 'Preta', 'GG');

    service.removerItem(1, null, 'preta', 'gg');

    expect(tamanhos()).toEqual(['G']);
  });

  it('não altera nada quando a variação é ambígua', () => {
    service.adicionarItem(calca, 1, undefined, 'Preta', 'G');
    service.adicionarItem(calca, 1, undefined, 'Preta', 'GG');

    const resultado = service.removerItem(1);

    expect(resultado.status).toBe('variacao_ambigua');
    expect(tamanhos()).toEqual(['G', 'GG']);
  });

  it('soma as linhas da mesma variação', () => {
    service.adicionarItem(calca, 1, undefined, 'Preta', 'G');
    service.adicionarItem(calca, 2, undefined, 'Preta', 'G');

    service.removerItem(1, 2);

    expect(service.lerPedido()!.itensPedido.length).toBe(1);
    expect(service.lerPedido()!.itensPedido[0].qtdtItem).toBe(1);
  });

  it('informa quando o produto ou a variação não está no carrinho', () => {
    expect(service.removerItem(1).status).toBe('nao_encontrado');

    service.adicionarItem(calca, 1, undefined, 'Preta', 'G');

    expect(service.removerItem(1, null, 'Preta', 'P').status).toBe('variacao_nao_encontrada');
    expect(service.removerItem(99).status).toBe('nao_encontrado');
    expect(tamanhos()).toEqual(['G']);
  });
});
