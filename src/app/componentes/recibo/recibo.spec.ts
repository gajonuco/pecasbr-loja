import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';

import { Recibo } from './recibo';

describe('Recibo', () => {
  let component: Recibo;
  let fixture: ComponentFixture<Recibo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Recibo],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([]), provideTranslateService()]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Recibo);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
