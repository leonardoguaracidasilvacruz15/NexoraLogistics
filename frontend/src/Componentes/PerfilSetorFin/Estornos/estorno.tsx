"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { consultar, dataHora } from "@/lib/consulta";
import PainelPagina, { Aviso, botao, campo } from "@/Componentes/Interface/PainelPagina";
type Estorno = {id:number;clienteId:number;clienteNome:string;clienteCpf:string;clienteEmail:string;clienteTelefone:string;
  pedidoId:number;valorSolicitado:number;status:string;motivoEstorno:string;origemPedido:string;
  historico:{data:string;status:string;observacao:string}[]};
const nome = (status:string) => status === "SOLICITACAO_RECEBIDA" ? "Aguardando análise" : status === "ESTORNO_CONFIRMADO" ? "Estorno simulado confirmado" : "Rejeitado";
export default function Estornos() {
  const [lista,setLista]=useState<Estorno[]>([]),[id,setId]=useState<number|null>(null);
  const [busca,setBusca]=useState(""),[erro,setErro]=useState(""),[sucesso,setSucesso]=useState("");
  const [carregando,setCarregando]=useState(true),[salvando,setSalvando]=useState(false),[revisao,setRevisao]=useState(0);
  const [observacao,setObservacao]=useState("");const ocupado=useRef(false);
  useEffect(()=>{const timer=window.setInterval(()=>setRevisao(r=>r+1),15000);return()=>window.clearInterval(timer);},[]);
  useEffect(()=>{const c=new AbortController();consultar<Estorno[]>("/financeiro/estornos",{signal:c.signal})
    .then(d=>{if(!c.signal.aborted){setLista(d);setId(atual=>d.some(e=>e.id===atual)?atual:d[0]?.id??null);setErro("");}})
    .catch(e=>{if(!c.signal.aborted)setErro(e instanceof Error?e.message:"Falha na consulta.");})
    .finally(()=>{if(!c.signal.aborted)setCarregando(false);});return()=>c.abort();},[revisao]);
  const selecionado=lista.find(e=>e.id===id);
  async function decidir(confirmar:boolean){
    if(!selecionado||ocupado.current)return;
    if(!confirmar&&observacao.trim().length<10){setErro("Informe o motivo da rejeição com pelo menos 10 caracteres.");return;}
    if(confirmar&&!window.confirm("Confirmar devolução fictícia integral? A Ordem de Serviço desta contratação ficará bloqueada."))return;
    ocupado.current=true;setSalvando(true);setErro("");setSucesso("");
    try{await consultar("/financeiro/estornos/"+selecionado.id+(confirmar?"/confirmar":"/rejeitar"),
      {method:"POST",...(!confirmar?{body:JSON.stringify({observacao:observacao.trim()})}:{})});
      setObservacao("");setSucesso(confirmar?"Estorno fictício registrado no Fluxo de Caixa e no Balanço.":"Solicitação rejeitada. A liberação da OS volta a ficar disponível.");setRevisao(r=>r+1);
    }catch(e){setErro(e instanceof Error?e.message:"Não foi possível concluir.");}finally{ocupado.current=false;setSalvando(false);}
  }
  return <PainelPagina titulo="Estornos" descricao="Devoluções fictícias integrais solicitadas pelo Cliente antes da liberação da OS. Nenhum dinheiro real é movimentado." voltar="/PerfilSetorFin">
    {erro&&<Aviso>{erro}</Aviso>}{sucesso&&<p role="status" className="mb-5 rounded-xl bg-green-50 p-4 text-green-800">{sucesso}</p>}
    <div className="mb-5 flex gap-3"><input className={campo} aria-label="Buscar estorno" placeholder="Buscar cliente ou contratação" value={busca} onChange={e=>setBusca(e.target.value)}/><button className={botao} onClick={()=>setRevisao(r=>r+1)}>Atualizar</button></div>
    <div className="grid gap-5 lg:grid-cols-[340px_minmax(0,1fr)]">
      <section className="rounded-2xl bg-white p-5 shadow-sm">{carregando?<p>Carregando…</p>:lista.length===0?<p>Nenhuma solicitação de estorno.</p>:lista.filter(e=>(e.clienteNome+" "+e.clienteCpf+" "+e.pedidoId).toLowerCase().includes(busca.toLowerCase())).map(e=><button key={e.id} className={"mb-3 w-full rounded-xl border p-4 text-left "+(id===e.id?"border-blue-500 bg-blue-50":"border-slate-200")} onClick={()=>{setId(e.id);setObservacao("");setSucesso("");}}><strong>{e.clienteNome}</strong><p>Contratação #{e.pedidoId}</p><p>{nome(e.status)}</p></button>)}</section>
      <section className="rounded-2xl bg-white p-6 shadow-sm">{selecionado?<>
        <h2 className="text-xl font-bold">Contratação #{selecionado.pedidoId}</h2><p className="mt-2 text-blue-700">{nome(selecionado.status)}</p>
        <p className="mt-5">{selecionado.clienteNome} — {selecionado.clienteCpf}</p><p>{selecionado.clienteEmail}</p><p>{selecionado.clienteTelefone}</p><p className="mt-3">{selecionado.origemPedido}</p>
        <p className="mt-5 text-2xl font-bold">{Number(selecionado.valorSolicitado).toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}</p>
        <p className="mt-4 whitespace-pre-wrap">{selecionado.motivoEstorno}</p>
        {selecionado.status==="SOLICITACAO_RECEBIDA"&&<div className="mt-6 border-t pt-5">
          <button className={botao} disabled={salvando} onClick={()=>void decidir(true)}>Confirmar estorno fictício integral</button>
          <label className="mt-5 block">Motivo da rejeição (se aplicável)<textarea className={campo+" mt-2"} maxLength={1000} value={observacao} onChange={e=>setObservacao(e.target.value)}/></label>
          <button className="mt-3 rounded-xl border border-red-300 px-4 py-2 font-semibold text-red-700 disabled:opacity-50" disabled={salvando} onClick={()=>void decidir(false)}>Rejeitar solicitação</button>
        </div>}
        <Link className="mt-5 inline-block font-semibold text-blue-700" href={"/PerfilSetorFin/Tickets?estornoId="+selecionado.id+"&clienteId="+selecionado.clienteId+"&contratacaoId="+selecionado.pedidoId}>Conversar com o Cliente pelo Ticket</Link>
        <h3 className="mt-7 font-bold">Histórico</h3>{selecionado.historico.map((h,i)=><div key={i} className="mt-3 rounded-xl bg-slate-50 p-4"><p className="font-semibold">{nome(h.status)} — {dataHora(h.data)}</p><p className="mt-2 whitespace-pre-wrap">{h.observacao}</p></div>)}
        <div className="mt-6 flex gap-4"><Link className="text-blue-700" href="/PerfilSetorFin/FluxoCaixa">Fluxo de Caixa</Link><Link className="text-blue-700" href="/PerfilSetorFin/BalancoPatrimonial">Balanço Patrimonial</Link></div>
      </>:<p>Selecione uma solicitação.</p>}</section>
    </div>
  </PainelPagina>;
}
