import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, timeout } from 'rxjs';
import { AgenteMensagemRequest, AgenteMensagemResponse, ResultadoAcao } from '../model/AgenteMensagem';
import { environment } from '../../environments/environment';

// Sem resposta nesse prazo, o chat é liberado com uma mensagem de erro.
export const TEMPO_LIMITE_AGENTE_MS = 60_000;

@Injectable({
  providedIn: 'root',
})
export class AgenteService {

  constructor(private http: HttpClient){}

  public enviarMensagem(sessionId: string, mensagem: string): Observable<AgenteMensagemResponse>{
    const request: AgenteMensagemRequest = { sessionId, mensagem };
    return this.enviar(request);
  }

  public enviarResultadosAcao(sessionId: string, resultadosAcao: ResultadoAcao[]): Observable<AgenteMensagemResponse>{
    const request: AgenteMensagemRequest = { sessionId, resultadosAcao };
    return this.enviar(request);
  }

  private enviar(request: AgenteMensagemRequest): Observable<AgenteMensagemResponse>{
    return this.http
      .post<AgenteMensagemResponse>(environment.apiURL+"/agente/mensagem", request)
      .pipe(timeout(TEMPO_LIMITE_AGENTE_MS));
  }
}
