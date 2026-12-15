import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

import { IntegracaoAsaas } from './integracao-asaas';

describe('IntegracaoAsaas', () => {
  let service: IntegracaoAsaas;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(IntegracaoAsaas);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
