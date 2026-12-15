import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

import { AgenteService } from './agente-service';

describe('AgenteService', () => {
  let service: AgenteService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(AgenteService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
