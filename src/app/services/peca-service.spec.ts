import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

import { PecaService } from './peca-service';

describe('PecaService', () => {
  let service: PecaService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(PecaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
