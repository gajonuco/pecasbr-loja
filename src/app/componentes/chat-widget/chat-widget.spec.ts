import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { ChatWidget } from './chat-widget';
import { TEMPO_LIMITE_AGENTE_MS } from '../../services/agente-service';

describe('ChatWidget', () => {
  let component: ChatWidget;
  let fixture: ComponentFixture<ChatWidget>;
  let http: HttpTestingController;

  beforeEach(async () => {
    localStorage.removeItem('AdicionarCarrinho');
    await TestBed.configureTestingModule({
      imports: [ChatWidget],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ChatWidget);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('avisa que a conversa é registrada', () => {
    component.alternarAberto();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.chat-aviso').textContent).toContain('90 dias');
  });

  it('informa a falha da remoção e sai do estado "Digitando..."', () => {
    component.mensagemAtual = 'remova a calça';
    component.enviar();

    http.expectOne(req => req.url.endsWith('/agente/mensagem')).flush({
      resposta: null,
      acaoSugerida: { tipo: 'REMOVER_CARRINHO', pecaId: 1, quantidade: null }
    });

    const confirmacao = http.expectOne(req => req.url.endsWith('/agente/mensagem'));
    expect(confirmacao.request.body.resultadosAcao[0].tipo).toBe('REMOVER_CARRINHO');
    expect(confirmacao.request.body.resultadosAcao[0].sucesso).toBeFalse();
    confirmacao.flush({ resposta: 'Essa calça não está no seu carrinho.' });

    expect(component.carregando()).toBeFalse();
    expect(component.mensagens().at(-1)!.texto).toBe('Essa calça não está no seu carrinho.');
    http.verify();
  });

  const peca = { id: 1, nome: 'Camiseta', preco: 50, precoPromo: 0 };
  const linha = (tamanho: string, quantidade: number) => ({
    qtdtItem: quantidade, precoUnitario: 50, precoTotal: 50 * quantidade, peca,
    corEscolhida: 'Preta', tamanhoEscolhido: tamanho
  });
  const gravarCarrinho = () => localStorage.setItem('AdicionarCarrinho',
    JSON.stringify({ itensPedido: [linha('G', 1), linha('GG', 2)], valorTotal: 150 }));
  const itensNoCarrinho = () => JSON.parse(localStorage.getItem('AdicionarCarrinho')!).itensPedido;
  const mensagemApi = () => http.expectOne(req => req.url.endsWith('/agente/mensagem'));

  function pedirEsvaziamento(): void {
    component.mensagemAtual = 'remova todos os produtos';
    component.enviar();
    mensagemApi().flush({
      resposta: null,
      acoesSugeridas: [{ tipo: 'ESVAZIAR_CARRINHO', pecaId: null }]
    });
  }

  it('adiciona todas as variações pedidas na mesma mensagem', () => {
    component.mensagemAtual = 'quero uma G e uma GG';
    component.enviar();
    const adicao = (tamanho: string) =>
      ({ tipo: 'ADICIONAR_CARRINHO', pecaId: 1, quantidade: 1, cor: 'Preta', tamanho });
    mensagemApi().flush({ resposta: null, acoesSugeridas: [adicao('G'), adicao('gg')] });

    for (let i = 0; i < 2; i++) {
      http.expectOne(req => req.url.endsWith('/peca/1')).flush(peca);
      http.expectOne(req => req.url.endsWith('/1/variacoes'))
        .flush([{ cor: 'Preta', tamanho: 'G' }, { cor: 'Preta', tamanho: 'GG' }]);
    }

    const confirmacao = mensagemApi();
    expect(confirmacao.request.body.resultadosAcao.length).toBe(2);
    confirmacao.flush({ resposta: 'Adicionei as duas.' });
    expect(itensNoCarrinho().map((i: any) => i.tamanhoEscolhido)).toEqual(['G', 'GG']);
    http.verify();
  });

  it('lista os itens e só remove todos depois da confirmação', () => {
    gravarCarrinho();
    component.alternarAberto();
    pedirEsvaziamento();
    fixture.detectChanges();

    expect(component.mensagens().at(-1)!.texto).toContain('1x Camiseta (Preta, G)');
    expect(component.mensagens().at(-1)!.texto).toContain('2x Camiseta (Preta, GG)');
    expect(itensNoCarrinho().length).toBe(2);
    expect(component.carregando()).toBeFalse();

    fixture.nativeElement.querySelector('.chat-confirmar').click();

    expect(itensNoCarrinho().length).toBe(0);
    const confirmacao = mensagemApi();
    expect(confirmacao.request.body.resultadosAcao[0].sucesso).toBeTrue();
    confirmacao.flush({ resposta: 'Carrinho esvaziado.' });
    expect(component.confirmacaoPendente()).toBeNull();
    http.verify();
  });

  it('não remove nada quando o cliente responde que não', () => {
    gravarCarrinho();
    pedirEsvaziamento();

    component.mensagemAtual = 'não';
    component.enviar();

    expect(itensNoCarrinho().length).toBe(2);
    expect(mensagemApi().request.body.resultadosAcao[0].sucesso).toBeFalse();
  });

  it('mantém a confirmação aberta quando a resposta não é clara', () => {
    gravarCarrinho();
    pedirEsvaziamento();

    component.mensagemAtual = 'quanto custa?';
    component.enviar();

    expect(component.confirmacaoPendente()).not.toBeNull();
    expect(itensNoCarrinho().length).toBe(2);
    http.expectNone(req => req.url.endsWith('/agente/mensagem'));
  });

  it('informa que o carrinho já está vazio sem pedir confirmação', () => {
    pedirEsvaziamento();

    expect(component.confirmacaoPendente()).toBeNull();
    expect(mensagemApi().request.body.resultadosAcao[0].detalhe).toBe('O carrinho já está vazio.');
  });

  it('libera o chat quando a API demora demais', fakeAsync(() => {
    component.mensagemAtual = 'oi';
    component.enviar();
    const requisicao = mensagemApi();

    tick(TEMPO_LIMITE_AGENTE_MS);

    expect(requisicao.cancelled).toBeTrue();
    expect(component.carregando()).toBeFalse();
    expect(component.mensagens().at(-1)!.texto).toContain('Não consegui processar');
  }));

  it('não fica preso quando a API não devolve texto nem ação', () => {
    component.mensagemAtual = 'oi';
    component.enviar();

    http.expectOne(req => req.url.endsWith('/agente/mensagem')).flush({ resposta: '' });

    expect(component.carregando()).toBeFalse();
  });
});
