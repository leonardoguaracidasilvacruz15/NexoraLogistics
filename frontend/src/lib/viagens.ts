export type Ponto = { latitude: number; longitude: number };
export type Horarios = { chegadaOrigem: string | null; saidaOrigem: string | null; chegadaDestino: string | null; saidaDestino: string | null };
export type Pontos = { origemLatitude: number; origemLongitude: number; destinoLatitude: number; destinoLongitude: number };
export type Acompanhamento = { servicoId: number; contratacaoId: number; status: string; etapa: string; origemEndereco: string; destinoEndereco: string; pontos: Pontos | null; destinoPonto?:Ponto|null; avisoLocalizacao?:string|null; horarios: Horarios };
export const marcos = [
  { campo: 'chegadaOrigem', codigo: 'CHEGADA_ORIGEM', titulo: 'Chegada à coleta', botao: 'Cheguei à coleta' },
  { campo: 'saidaOrigem', codigo: 'SAIDA_ORIGEM', titulo: 'Saída da coleta', botao: 'Saí da coleta' },
  { campo: 'chegadaDestino', codigo: 'CHEGADA_DESTINO', titulo: 'Chegada à entrega', botao: 'Cheguei à entrega' },
  { campo: 'saidaDestino', codigo: 'SAIDA_DESTINO', titulo: 'Saída da entrega', botao: 'Saí da entrega e concluí' },
] as const;
export const etapas: Record<string,string> = { AGUARDANDO_COLETA: 'A caminho da coleta', NA_COLETA: 'No local de coleta', EM_TRANSPORTE: 'Em transporte', NO_DESTINO: 'No local de entrega', ENTREGA_CONCLUIDA: 'Entrega concluída' };
export function proximoMarco(h: Horarios) { return marcos.find(m => !h[m.campo]); }
export function coordenadaValida(latitude: unknown, longitude: unknown): boolean {
 return typeof latitude === 'number' && Number.isFinite(latitude) && Math.abs(latitude) <= 90 && typeof longitude === 'number' && Number.isFinite(longitude) && Math.abs(longitude) <= 180;
}
