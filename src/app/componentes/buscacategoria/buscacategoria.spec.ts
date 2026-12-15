import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';

import { Buscacategoria } from './buscacategoria';

describe('Buscacategoria', () => {
  let component: Buscacategoria;
  let fixture: ComponentFixture<Buscacategoria>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Buscacategoria],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([]), provideTranslateService()]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Buscacategoria);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
