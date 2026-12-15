import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';

import { BuscaPalavraChave } from './busca-palavra-chave';

describe('BuscaPalavraChave', () => {
  let component: BuscaPalavraChave;
  let fixture: ComponentFixture<BuscaPalavraChave>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BuscaPalavraChave],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([]), provideTranslateService()]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BuscaPalavraChave);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
