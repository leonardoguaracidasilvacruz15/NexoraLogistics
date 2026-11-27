"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { consultar } from "@/lib/consulta";
import { botao, campo } from "@/Componentes/Interface/PainelPagina";
type Estado={podeSolicitar:boolean;impedimento:string|null;estorno:null|{id:number;status:string;motivoEstorno:string;historico:{observacao:string}[]}};
export default function EstornoCliente({contratacaoId}:{contratacaoId:number}) {
  const [dados,setDados]=useState<Estado|null>(null),[motivo,setMotivo]=useState(""),[erro,setErro]=useState(""),[salvando,setSalvando]=useState(false);
  const ocupado=useRef(false);const rota="/cliente/contratacoes/"+contratacaoId+"/estorno";
  useEffect(()=>{const c=new AbortController();const carregar=()=>consultar<Estado>(rota,{signal:c.signal}).then(d=>{if(!c.signal.aborted){setDados(d);setErro("");}}).catch(e=>{if(!c.signal.aborted)setErro(e instanceof Error?e.message:"Falha ao consultar estorno.");});
    setDados(null);setMotivo("");void carregar();const timer=window.setInterval(()=>void carregar(),15000);
    return()=>{c.abort();window.clearInterval(timer);};},[rota]);
  async function solicitar(){if(ocupado.current)return;if(motivo.trim().length<10){setErro("Descreva o motivo com pelo menos 10 caracteres.");return;}
    ocupado.current=true;setSalvando(true);setErro("");
    try{await consultar(rota,{method:"POST",body:JSON.stringify({motivo:motivo.trim()})});setDados(await consultar<Estado>(rota));}
    catch(e){setErro(e instanceof Error?e.message:"Não foi possível solicitar.");}finally{ocupado.current=false;setSalvando(false);}}
  return <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5"><h3 className="font-bold">Reembolso do pagamento simulado</h3>
    {erro&&<p role="alert" className="mt-3 text-red-700">{erro}</p>}
    {!dados&&!erro&&<p className="mt-3">Consultando…</p>}
    {dados?.estorno?<><p role="status" className="mt-3 font-semibold">{dados.estorno.status==="ESTORNO_CONFIRMADO"?"Estorno fictício confirmado. A Ordem de Serviço não será liberada.":dados.estorno.status==="REJEITADO"?"Solicitação rejeitada pelo Financeiro.":"Estorno solicitado. Aguarde a análise do Financeiro; a OS está bloqueada durante a análise."}</p>
      <p className="mt-2 whitespace-pre-wrap">{dados.estorno.historico.at(-1)?.observacao}</p><Link href="/PerfilCliente/Reembolsos" className="mt-4 inline-block text-sm font-semibold text-blue-700">Ver histórico completo do reembolso →</Link></>
      :dados?.podeSolicitar?<><p className="mt-3 text-slate-600">Você pode solicitar a devolução fictícia integral antes da liberação da OS. Nenhum dinheiro real será devolvido.</p>
        <label className="mt-4 block">Motivo<textarea className={campo+" mt-2"} value={motivo} onChange={e=>setMotivo(e.target.value)} minLength={10} maxLength={1000}/></label>
        <button className={botao+" mt-3"} disabled={salvando} onClick={()=>void solicitar()}>{salvando?"Enviando…":"Solicitar estorno fictício integral"}</button></>:dados&&<p className="mt-3 text-slate-600">{dados.impedimento}</p>}
  </section>;
}
