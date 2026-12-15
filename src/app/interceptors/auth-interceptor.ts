import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../../environments/environment';


export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('clienteToken');

  if (!token || !req.url.startsWith(environment.apiURL)) {
    return next(req);
  }

  const reqAutenticada = req.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`
    }
  });

  return next(reqAutenticada);
};
