"use client";
import {useRef,useState} from "react";
import Link from "next/link";
import {Truck} from "lucide-react";
import {useConsultaPeriodica} from "@/lib/useConsultaPeriodica";
import {consultar,dataHora} from "@/lib/consulta";
import {type Chamado,nomeReboque} from "@/Componentes/PerfilMotorista/servicos/ReboquesMotorista";
export default function PainelChamadoReboque({id,origem}:{id:number;origem:"central"|"operacional"|"motorista"}){
 const [revisao,setRevisao]=useState(0),[salvando,setSalvando]=useState(false),[erro,setErro]=useState("");const trava=useRef(false);
 const path=origem==="motorista"?`/motorista/atendimentos/${id}/reboque-servico`:`/${origem}/ocorrencias/${id}/reboque-servico`;
 const {data,erro:erroConsulta}=useConsultaPeriodica<{chamado:Chamado|null}>(path+"?revisao="+revisao);const c=data?.chamado;
 async function publicar(){if(trava.current)return;trava.current=true;setSalvando(true);setErro("");try{await consultar(path,{method:"POST"});setRevisao(r=>r+1);}catch(e){setErro(e instanceof Error?e.message:"Não foi possível disponibilizar o reboque.");}finally{trava.current=false;setSalvando(false);}}
 return <section className="my-5 rounded-xl border border-violet-200 bg-violet-50 p-4 text-slate-800" aria-label="Aceite do serviço de reboque"><h3 className="flex items-center gap-2 font-bold text-violet-950"><Truck size={20}/>Serviço de reboque</h3>{(erro||erroConsulta)&&<p role="alert" className="mt-3 text-sm text-red-700">{erro||erroConsulta}</p>}
 {!data&&!erroConsulta&&<p className="mt-3 text-sm text-slate-600">Consultando andamento…</p>}{data&&!c&&<><p className="mt-3 text-sm text-violet-900">Aguardando disponibilização pelo Operacional para os motoristas habilitados.</p>{origem==="operacional"&&<><button type="button" disabled={salvando} onClick={()=>void publicar()} className="mt-4 rounded-xl bg-violet-700 px-4 py-3 text-sm font-bold text-white disabled:opacity-50">{salvando?"Disponibilizando…":"Disponibilizar serviço de reboque"}</button><Link href="/PerfilSetorOper/motorista" className="mt-3 block text-sm font-semibold text-violet-700">Gerenciar motoristas habilitados →</Link></>}</>}
 {c&&<><p className="mt-3 font-semibold text-violet-800">{nomeReboque(c.status)}</p><p className="mt-2 text-sm text-slate-700">Responsável: {c.motoristaNome??"Aguardando aceite de um motorista habilitado"}</p><dl className="mt-3 space-y-2 text-xs text-slate-600"><div>Disponibilizado: {dataHora(c.criadoEm)}</div>{c.aceitoEm&&<div>Aceito: {dataHora(c.aceitoEm)}</div>}{c.iniciadoEm&&<div>Atendimento iniciado: {dataHora(c.iniciadoEm)}</div>}{c.concluidoEm&&<div>Concluído: {dataHora(c.concluidoEm)}</div>}</dl></>}
 <button type="button" className="mt-4 text-sm font-semibold text-violet-700" onClick={()=>setRevisao(r=>r+1)}>Atualizar andamento do reboque</button></section>;
}
