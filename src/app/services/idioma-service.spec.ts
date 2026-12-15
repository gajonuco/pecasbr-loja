import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';

import { IdiomaService } from './idioma-service';

describe('IdiomaService', () => {
  let service: IdiomaService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideTranslateService()]
    });
    service = TestBed.inject(IdiomaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
