"use client";
import {useRotaMonitorada} from "@/lib/useRotaMonitorada";
export default function ControlesTrajeto({controle,ativo}:{controle:ReturnType<typeof useRotaMonitorada>;permiteEditar:boolean;ativo:boolean}){
 return <div className="space-y-3">{controle.erro&&<p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{controle.erro}</p>}
 {ativo&&controle.rota?.foraRota&&<div role="alert" className="rounded-xl border-2 border-red-600 bg-red-600 p-5 font-bold text-white"><p className="text-lg">Atenção: você saiu da rota planejada!</p><p className="mt-2 text-sm font-medium">Pare em local seguro e confira o trajeto. Distância aproximada da rota: {Math.round(controle.rota.distanciaRotaMetros??0)} m.</p></div>}
 <div className="rounded-xl border border-blue-200 bg-blue-50 p-4"><h3 className="font-bold text-blue-950">Percurso automático</h3><p className="mt-2 text-sm text-blue-900">Coleta, entrega e linha azul são preparadas automaticamente. Não é necessário marcar pontos no mapa.</p><p className="mt-2 text-xs text-slate-600">{controle.pontos.length>1?"Percurso salvo e compartilhado com o Operacional. O alerta de desvio considera duas posições confiáveis a mais de 300 m da rota.":"Aguardando os pontos do atendimento para calcular o percurso."}</p></div></div>;
}
