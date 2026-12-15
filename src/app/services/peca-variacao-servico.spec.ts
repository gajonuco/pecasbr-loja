import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

import { PecaVariacaoServico } from './peca-variacao-servico';

describe('PecaVariacaoServico', () => {
  let service: PecaVariacaoServico;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(PecaVariacaoServico);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
