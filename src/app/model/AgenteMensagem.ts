export interface AgenteMensagemRequest {
  sessionId: string;
  mensagem?: string;
  resultadoAcao?: ResultadoAcao;
}

export interface AgenteMensagemResponse {
  resposta: string;
  acaoSugerida?: AcaoSugerida;
}

export type TipoAcaoAgente = 'ADICIONAR_CARRINHO' | 'REMOVER_CARRINHO';

export interface AcaoSugerida {
  tipo: TipoAcaoAgente;
  pecaId: number;
  // Na remoção, ausente ou null significa remover o item inteiro.
  quantidade?: number | null;
  cor?: string | null;
  tamanho?: string | null;
}

export interface ResultadoAcao {
  tipo: TipoAcaoAgente;
  sucesso: boolean;
  detalhe: string;
}
