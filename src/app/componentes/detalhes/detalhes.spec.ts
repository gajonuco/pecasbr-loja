import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';

import { Detalhes } from './detalhes';

describe('Detalhes', () => {
  let component: Detalhes;
  let fixture: ComponentFixture<Detalhes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Detalhes],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([]), provideTranslateService()]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Detalhes);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
