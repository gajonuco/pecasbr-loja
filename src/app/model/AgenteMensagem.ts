export interface AgenteMensagemRequest {
  sessionId: string;
  mensagem?: string;
  resultadosAcao?: ResultadoAcao[];
}

export interface AgenteMensagemResponse {
  resposta: string;
  acaoSugerida?: AcaoSugerida | null;
  // Todas as ações pedidas na mensagem, na ordem em que devem ser executadas.
  acoesSugeridas?: AcaoSugerida[] | null;
}

export type TipoAcaoAgente = 'ADICIONAR_CARRINHO' | 'REMOVER_CARRINHO' | 'ESVAZIAR_CARRINHO';

export interface AcaoSugerida {
  tipo: TipoAcaoAgente;
  // Null em ESVAZIAR_CARRINHO.
  pecaId: number | null;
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
