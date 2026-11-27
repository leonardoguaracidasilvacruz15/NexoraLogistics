import {consultar} from "./consulta";
import type {RotaMonitorada} from "./useRotaMonitorada";
export type PosicaoOperacional={servicoId:number;contratacaoId:number|null;motoristaNome:string;motoristaTelefone:string|null;latitude:number|null;longitude:number|null;velocidade:number|null;statusServico:string;localizacaoAtualizadaEm:string|null;localizacaoRecente:boolean;localizacaoDisponivel:boolean;tipoServico:"CARGA"|"REBOQUE";chamadoReboqueId?:number;ocorrenciaId?:number;rota?:RotaMonitorada};
export async function carregarMapaOperacional(signal:AbortSignal){
 const [cargas,reboques]=await Promise.all([consultar<PosicaoOperacional[]>("/operacional/monitoramento",{signal}),consultar<(Omit<PosicaoOperacional,"servicoId">&{id:number})[]>("/operacional/reboques/monitoramento",{signal})]);
 // Negative keys distinguish tow calls from cargo service IDs only within the merged UI list.
 return [...cargas.map(p=>({...p,tipoServico:"CARGA" as const})),...reboques.map(p=>({...p,servicoId:-p.id,chamadoReboqueId:p.id,tipoServico:"REBOQUE" as const,contratacaoId:null,motoristaTelefone:null}))];
}
