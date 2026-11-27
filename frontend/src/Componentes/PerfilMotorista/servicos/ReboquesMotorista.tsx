"use client";
import Link from "next/link";
import {useRef,useState} from "react";
import {Truck,Wrench,CheckCircle2} from "lucide-react";
import {consultar,dataHora} from "@/lib/consulta";
import {useConsultaPeriodica} from "@/lib/useConsultaPeriodica";
export type Chamado={destinoPonto?:{latitude:number;longitude:number}|null;id:number;tipoServico:string;ocorrenciaId:number;origemAtendimentoId:number;solicitanteNome:string;descricao:string;localizacao:string;status:string;motoristaNome:string|null;criadoEm:string;aceitoEm:string|null;iniciadoEm:string|null;concluidoEm:string|null};
type Caixa={habilitado:boolean;impedimento:string|null;disponiveis:Chamado[];meus:Chamado[]};
export const nomeReboque=(status:string)=>({DISPONIVEL:"Aguardando aceite",ACEITO:"Aceito pelo motorista",EM_ATENDIMENTO:"Reboque em atendimento",CONCLUIDO:"Reboque concluído"}[status]??status);
export default function ReboquesMotorista(){
 const [revisao,setRevisao]=useState(0),[erro,setErro]=useState(""),[ocupado,setOcupado]=useState<number|null>(null);const trava=useRef(false);
 const {data,erro:erroConsulta}=useConsultaPeriodica<Caixa>("/motorista/reboques?revisao="+revisao);
 async function acao(c:Chamado,acao:string){if(trava.current)return;trava.current=true;setOcupado(c.id);setErro("");try{
   await consultar("/motorista/reboques/"+c.id+"/"+acao,{method:"POST"});
 }catch(e){setErro(e instanceof Error?e.message:"Não foi possível atualizar o reboque.");}
 finally{trava.current=false;setOcupado(null);setRevisao(r=>r+1);window.dispatchEvent(new Event("nexora:notificacoes"));}}
 return <section className="my-7 rounded-2xl border-2 border-violet-200 bg-violet-50 p-5 sm:p-6" aria-label="Serviços de reboque"><header className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-3"><span className="rounded-xl bg-violet-700 p-3 text-white"><Truck size={25}/></span><div><p className="text-xs font-bold uppercase tracking-wider text-violet-700">Socorro ao motorista</p><h2 className="text-xl font-bold text-violet-950">Serviços de reboque</h2></div></div><button type="button" onClick={()=>setRevisao(r=>r+1)} className="rounded-xl border border-violet-200 bg-white px-4 py-2 text-sm font-semibold text-violet-800">Atualizar reboques</button></header>
 <p className="mt-3 text-sm text-violet-900">Chamados de assistência, separados das viagens de carga. O primeiro motorista habilitado que aceitar ficará responsável.</p>
 {(erro||erroConsulta)&&<p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{erro||erroConsulta}</p>}
 {!data&&!erroConsulta?<p className="mt-4 text-sm">Consultando chamados…</p>:<>
 {data?.impedimento&&<p className="mt-4 rounded-xl bg-white/80 p-3 text-sm text-slate-600">{data.impedimento}</p>}
 {!!data?.disponiveis.length&&<h3 className="mb-3 mt-5 font-bold text-violet-950">Disponíveis para aceitar</h3>}
 <div className="mt-4 grid gap-4 md:grid-cols-2">{data?.disponiveis.map(c=><article key={c.id} className="min-w-0 rounded-xl border border-violet-200 bg-white p-5"><span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-800">REBOQUE · #{c.id}</span><h3 className="mt-3 font-bold">Socorro para {c.solicitanteNome}</h3><p className="mt-2 text-sm text-slate-600">{c.localizacao}</p><p className="mt-3 whitespace-pre-wrap break-words text-sm">{c.descricao}</p><p className="mt-3 text-xs text-slate-500">Disponibilizado em {dataHora(c.criadoEm)}</p><button type="button" disabled={ocupado!==null} onClick={()=>void acao(c,"aceitar")} className="mt-4 w-full rounded-xl bg-violet-700 px-4 py-3 text-sm font-bold text-white disabled:opacity-50">{ocupado===c.id?"Confirmando…":"Aceitar serviço de reboque"}</button></article>)}</div>
 {data?.habilitado&&!data.impedimento&&!data.disponiveis.length&&<p className="mt-4 text-sm text-violet-800">Nenhum chamado de reboque disponível no momento.</p>}
 {!!data?.meus.length&&<div className="mt-6"><h3 className="mb-3 font-bold text-violet-950">Meus atendimentos de reboque</h3><div className="grid gap-4 md:grid-cols-2">{data.meus.map(c=><article key={c.id} className="min-w-0 rounded-xl border border-violet-200 bg-white p-5"><div className="flex flex-wrap justify-between gap-2"><h4 className="font-bold">Reboque #{c.id} · {c.solicitanteNome}</h4><span className="text-xs font-bold text-violet-700">{nomeReboque(c.status)}</span></div><p className="mt-2 text-sm text-slate-600">{c.localizacao}</p><p className="mt-3 whitespace-pre-wrap break-words text-sm">{c.descricao}</p><p className="mt-3 text-xs text-slate-500">Aceito: {dataHora(c.aceitoEm??"")}{c.iniciadoEm&&<> · Iniciado: {dataHora(c.iniciadoEm)}</>}{c.concluidoEm&&<> · Concluído: {dataHora(c.concluidoEm)}</>}</p>{c.status!=="CONCLUIDO"&&<Link href="/PerfilMotorista/rotas" className="mt-4 block text-sm font-bold text-violet-700">Abrir mapa e compartilhar GPS →</Link>}{c.status!=="CONCLUIDO"&&<button type="button" disabled={ocupado!==null} onClick={()=>void acao(c,c.status==="ACEITO"?"iniciar":"concluir")} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-violet-700 px-4 py-3 text-sm font-bold text-white disabled:opacity-50">{c.status==="ACEITO"?<Wrench size={17}/>:<CheckCircle2 size={17}/>} {c.status==="ACEITO"?"Iniciar atendimento do reboque":"Concluir serviço de reboque"}</button>}</article>)}</div></div>}
 </>}
 </section>;
}
