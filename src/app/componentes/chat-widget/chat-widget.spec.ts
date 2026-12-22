import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { ChatWidget } from './chat-widget';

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

  it('informa a falha da remoção e sai do estado "Digitando..."', () => {
    component.mensagemAtual = 'remova a calça';
    component.enviar();

    http.expectOne(req => req.url.endsWith('/agente/mensagem')).flush({
      resposta: null,
      acaoSugerida: { tipo: 'REMOVER_CARRINHO', pecaId: 1, quantidade: null }
    });

    const confirmacao = http.expectOne(req => req.url.endsWith('/agente/mensagem'));
    expect(confirmacao.request.body.resultadoAcao.tipo).toBe('REMOVER_CARRINHO');
    expect(confirmacao.request.body.resultadoAcao.sucesso).toBeFalse();
    confirmacao.flush({ resposta: 'Essa calça não está no seu carrinho.' });

    expect(component.carregando()).toBeFalse();
    expect(component.mensagens().at(-1)!.texto).toBe('Essa calça não está no seu carrinho.');
    http.verify();
  });

  it('não fica preso quando a API não devolve texto nem ação', () => {
    component.mensagemAtual = 'oi';
    component.enviar();

    http.expectOne(req => req.url.endsWith('/agente/mensagem')).flush({ resposta: '' });

    expect(component.carregando()).toBeFalse();
  });
});
