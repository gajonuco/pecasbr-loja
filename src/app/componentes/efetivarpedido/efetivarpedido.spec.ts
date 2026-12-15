import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';

import { Efetivarpedido } from './efetivarpedido';

describe('Efetivarpedido', () => {
  let component: Efetivarpedido;
  let fixture: ComponentFixture<Efetivarpedido>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Efetivarpedido],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([]), provideTranslateService()]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Efetivarpedido);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
