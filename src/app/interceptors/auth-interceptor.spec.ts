import { TestBed } from '@angular/core/testing';
import { HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { of } from 'rxjs';

import { authInterceptor } from './auth-interceptor';
import { environment } from '../../environments/environment';

describe('authInterceptor', () => {
  const interceptor: HttpInterceptorFn = (req, next) =>
    TestBed.runInInjectionContext(() => authInterceptor(req, next));

  beforeEach(() => {
    TestBed.configureTestingModule({});
    localStorage.setItem('clienteToken', 'token-de-teste');
  });

  afterEach(() => {
    localStorage.removeItem('clienteToken');
  });

  it('should be created', () => {
    expect(interceptor).toBeTruthy();
  });

  it('deve anexar o cabecalho Authorization em requisicoes para a propria API', (done) => {
    const req = new HttpRequest('GET', `${environment.apiURL}/pecas`);

    interceptor(req, (interceptedReq) => {
      expect(interceptedReq.headers.get('Authorization')).toBe('Bearer token-de-teste');
      done();
      return of();
    });
  });

  it('nao deve anexar o cabecalho Authorization em requisicoes para dominios externos', (done) => {
    const req = new HttpRequest('GET', 'https://opencep.com/v1/01001000');

    interceptor(req, (interceptedReq) => {
      expect(interceptedReq.headers.get('Authorization')).toBeNull();
      done();
      return of();
    });
  });
});
