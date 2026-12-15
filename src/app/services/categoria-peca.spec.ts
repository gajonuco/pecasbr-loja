import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

import { CategoriaPecaService } from './categoria-peca';

describe('CategoriaPeca', () => {
  let service: CategoriaPecaService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(CategoriaPecaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
