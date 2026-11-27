"use client";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { consultar, dataHora } from "@/lib/consulta";
import PainelPagina,{Aviso,botao,campo} from "@/Componentes/Interface/PainelPagina";
type Resumo={id:number;clienteId:number;clienteNome:string;contratacaoId:number|null;estornoId:number|null;assunto:string;tipo:string;status:string;ultimaMensagem:string;ultimaMensagemEm:string};
type Detalhe=Omit<Resumo,"ultimaMensagem"|"ultimaMensagemEm">&{mensagens:{id:number;remetente:string;nomeRemetente:string;mensagem:string;enviadaEm:string}[]};
const statusNome=(s:string)=>s==="RESPONDIDO"?"Resposta do Cliente":s==="AGUARDANDO_CLIENTE"?"Aguardando Cliente":s==="CONCLUIDO"?"Concluído":"Em andamento";
export default function PainelTickets({financeiro}:{financeiro:boolean}){
 const params=useSearchParams();const base=financeiro?"/financeiro/tickets":"/cliente/tickets";
 const [lista,setLista]=useState<Resumo[]>([]),[id,setId]=useState<number|null>(null),[detalhe,setDetalhe]=useState<Detalhe|null>(null);
 const [clientes,setClientes]=useState<{id:number;nome:string}[]>([]),[busca,setBusca]=useState(""),[filtro,setFiltro]=useState("TODOS");
 const [erroLista,setErroLista]=useState(""),[erroDetalhe,setErroDetalhe]=useState(""),[erroAcao,setErroAcao]=useState("");
 const [carregando,setCarregando]=useState(true),[revisao,setRevisao]=useState(0),[salvando,setSalvando]=useState(false);
 const [cliente,setCliente]=useState(params.get("clienteId")??""),[contratacao,setContratacao]=useState(params.get("contratacaoId")??"");
 const [estorno,setEstorno]=useState(params.get("estornoId")??""),[tipo,setTipo]=useState(params.get("estornoId")?"ESTORNO":"SUPORTE");
 const [assunto,setAssunto]=useState(""),[primeira,setPrimeira]=useState(""),[mensagem,setMensagem]=useState("");
 const ocupado=useRef(false),chaveNova=useRef({payload:"",chave:""}),chaveMensagem=useRef({payload:"",chave:""});
 const erro=erroAcao||erroDetalhe||erroLista;
 useEffect(()=>{const timer=window.setInterval(()=>setRevisao(r=>r+1),10000);return()=>window.clearInterval(timer);},[]);
 useEffect(()=>{const c=new AbortController();consultar<Resumo[]>(base,{signal:c.signal}).then(d=>{if(c.signal.aborted)return;setLista(d);setErroLista("");
    setId(atual=>d.some(t=>t.id===atual)?atual:d.find(t=>String(t.id)===params.get("ticket")|| (params.get("estornoId")&&String(t.estornoId)===params.get("estornoId")))?.id??d[0]?.id??null);})
   .catch(e=>{if(!c.signal.aborted)setErroLista(e instanceof Error?e.message:"Falha ao consultar tickets.");})
   .finally(()=>{if(!c.signal.aborted)setCarregando(false);});return()=>c.abort();},[base,revisao,params]);
 useEffect(()=>{if(!financeiro)return;const c=new AbortController();consultar<{id:number;nome:string}[]>("/financeiro/clientes",{signal:c.signal}).then(d=>{if(!c.signal.aborted)setClientes(d);})
   .catch(e=>{if(!c.signal.aborted)setErroLista(e instanceof Error?e.message:"Falha ao consultar clientes.");});return()=>c.abort();},[financeiro]);
 useEffect(()=>{const c=new AbortController();if(id==null){queueMicrotask(()=>{if(!c.signal.aborted)setDetalhe(null);});return()=>c.abort();}
   consultar<Detalhe>(base+"/"+id,{signal:c.signal}).then(d=>{if(!c.signal.aborted){setDetalhe(d);setErroDetalhe("");}})
    .catch(e=>{if(!c.signal.aborted)setErroDetalhe(e instanceof Error?e.message:"Falha ao consultar conversa.");});return()=>c.abort();},[base,id,revisao]);
 function chave(ref:{current:{payload:string;chave:string}},payload:unknown){const serial=JSON.stringify(payload);if(ref.current.payload!==serial)ref.current={payload:serial,chave:crypto.randomUUID()};return ref.current.chave;}
 async function abrir(e:React.FormEvent){e.preventDefault();if(ocupado.current)return;
   if(assunto.trim().length<3||!primeira.trim()){setErroAcao("Informe assunto com pelo menos 3 caracteres e a mensagem.");return;}
   const dados={...(financeiro?{clienteId:Number(cliente)}:{}),tipo,assunto:assunto.trim(),mensagem:primeira.trim(),contratacaoId:contratacao?Number(contratacao):null,estornoId:tipo==="ESTORNO"&&estorno?Number(estorno):null};
   ocupado.current=true;setSalvando(true);setErroAcao("");try{const d=await consultar<Detalhe>(base,{method:"POST",body:JSON.stringify({...dados,chave:chave(chaveNova,dados)})});
     setLista(atual=>[{...d,ultimaMensagem:d.mensagens.at(-1)?.mensagem??"",ultimaMensagemEm:d.mensagens.at(-1)?.enviadaEm??""},...atual.filter(t=>t.id!==d.id)]);setId(d.id);setDetalhe(d);setAssunto("");setPrimeira("");chaveNova.current={payload:"",chave:""};setRevisao(r=>r+1);
   }catch(e){setErroAcao(e instanceof Error?e.message:"Não foi possível abrir o ticket.");}finally{ocupado.current=false;setSalvando(false);}}
 async function enviar(){if(!detalhe||ocupado.current||!mensagem.trim())return;const alvo=detalhe.id;const texto=mensagem.trim();ocupado.current=true;setSalvando(true);setErroAcao("");
   try{const d=await consultar<Detalhe>(base+"/"+alvo+"/mensagens",{method:"POST",body:JSON.stringify({mensagem:texto,chave:chave(chaveMensagem,{id:alvo,texto})})});setDetalhe(d);setMensagem("");chaveMensagem.current={payload:"",chave:""};setRevisao(r=>r+1);}
   catch(e){setErroAcao(e instanceof Error?e.message:"Não foi possível enviar.");}finally{ocupado.current=false;setSalvando(false);}}
 async function alterarStatus(){if(!detalhe||ocupado.current)return;ocupado.current=true;setSalvando(true);setErroAcao("");
   try{setDetalhe(await consultar<Detalhe>(base+"/"+detalhe.id+"/status",{method:"PATCH",body:JSON.stringify({status:detalhe.status==="CONCLUIDO"?"EM_ANDAMENTO":"CONCLUIDO"})}));setRevisao(r=>r+1);}
   catch(e){setErroAcao(e instanceof Error?e.message:"Não foi possível alterar o status.");}finally{ocupado.current=false;setSalvando(false);}}
 return <PainelPagina titulo="Tickets financeiros" descricao="Comunicação entre Financeiro e Cliente. Mensagens ficam registradas; não realizam pagamentos nem estornos. Atualização a cada 10 segundos." voltar={financeiro?"/PerfilSetorFin":"/PerfilCliente"}>
  {erro&&<Aviso>{erro}</Aviso>}
  <details className="mb-5 rounded-2xl bg-white p-5 shadow-sm" open={lista.length===0||!!params.get("estornoId")}><summary className="cursor-pointer font-bold">Abrir novo ticket</summary>
   <form className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={e=>void abrir(e)}>
    {financeiro&&<label>Cliente<select className={campo+" mt-1"} required value={cliente} disabled={salvando} onChange={e=>setCliente(e.target.value)}><option value="">Selecione</option>{clientes.map(c=><option key={c.id} value={c.id}>{c.nome}</option>)}</select></label>}
    <label>Tipo<select className={campo+" mt-1"} value={tipo} disabled={salvando} onChange={e=>setTipo(e.target.value)}><option value="SUPORTE">Suporte financeiro</option><option value="PEDIDO">Contratação</option>{financeiro&&<option value="ESTORNO">Estorno</option>}</select></label>
    <label>Contratação (opcional para suporte)<input className={campo+" mt-1"} type="number" min="1" required={tipo!=="SUPORTE"} value={contratacao} disabled={salvando} onChange={e=>setContratacao(e.target.value)}/></label>
    {tipo==="ESTORNO"&&<label>Estorno #<input className={campo+" mt-1"} type="number" min="1" required value={estorno} disabled={salvando} onChange={e=>setEstorno(e.target.value)}/></label>}
    <label className="sm:col-span-2">Assunto<input className={campo+" mt-1"} required minLength={3} maxLength={150} value={assunto} disabled={salvando} onChange={e=>setAssunto(e.target.value)}/></label>
    <label className="sm:col-span-2">Mensagem<textarea className={campo+" mt-1"} required maxLength={4000} rows={3} value={primeira} disabled={salvando} onChange={e=>setPrimeira(e.target.value)}/></label>
    <button className={botao} disabled={salvando}>Abrir ticket e enviar mensagem</button>
   </form>
  </details>
  <div className="mb-5 flex flex-wrap gap-3"><input className={campo+" max-w-md"} aria-label="Buscar tickets" placeholder="Buscar cliente, assunto ou mensagem" value={busca} onChange={e=>setBusca(e.target.value)}/>
   <select className={campo+" max-w-xs"} aria-label="Filtrar status" value={filtro} onChange={e=>setFiltro(e.target.value)}><option value="TODOS">Todos</option>{["EM_ANDAMENTO","AGUARDANDO_CLIENTE","RESPONDIDO","CONCLUIDO"].map(s=><option key={s} value={s}>{statusNome(s)}</option>)}</select>
   <button className={botao} onClick={()=>setRevisao(r=>r+1)}>Atualizar</button></div>
  <div className="grid gap-5 lg:grid-cols-[340px_minmax(0,1fr)]"><section className="rounded-2xl bg-white p-5 shadow-sm">
   {carregando?<p>Carregando…</p>:lista.length===0?<p>Nenhum ticket registrado.</p>:lista.filter(t=>(filtro==="TODOS"||t.status===filtro)&&(t.clienteNome+" "+t.assunto+" "+t.ultimaMensagem).toLowerCase().includes(busca.toLowerCase())).map(t=><button key={t.id} disabled={salvando} className={"mb-3 w-full rounded-xl border p-4 text-left "+(id===t.id?"border-blue-500 bg-blue-50":"border-slate-200")} onClick={()=>{setId(t.id);setDetalhe(null);setMensagem("");setErroAcao("");}}>
    <strong>#{t.id} — {t.assunto}</strong><p className="mt-1 text-sm">{t.clienteNome}</p><p className="mt-2 text-sm text-blue-700">{statusNome(t.status)}</p><p className="mt-2 truncate text-sm text-slate-500">{t.ultimaMensagem}</p></button>)}
  </section><section className="rounded-2xl bg-white p-5 shadow-sm">{detalhe&&detalhe.id===id?<>
   <div className="flex flex-wrap items-start justify-between gap-4"><div><h2 className="text-xl font-bold">#{detalhe.id} — {detalhe.assunto}</h2><p className="mt-1">{detalhe.clienteNome}</p><p className="mt-2 text-blue-700">{statusNome(detalhe.status)}</p>{detalhe.contratacaoId&&<p className="mt-1 text-sm">Contratação #{detalhe.contratacaoId}{detalhe.estornoId?" · Estorno #"+detalhe.estornoId:""}</p>}</div>
    {financeiro&&<button className={botao} disabled={salvando} onClick={()=>void alterarStatus()}>{detalhe.status==="CONCLUIDO"?"Reabrir ticket":"Concluir ticket"}</button>}</div>
   <div className="my-5 max-h-[520px] space-y-4 overflow-y-auto rounded-xl bg-slate-50 p-4" aria-label="Histórico da conversa">{detalhe.mensagens.map(m=><article key={m.id} className={"rounded-xl border p-4 "+(m.remetente==="FINANCEIRO"?"border-blue-200 bg-blue-50":"border-slate-200 bg-white")}><p className="text-sm font-semibold">{m.nomeRemetente} · {m.remetente==="FINANCEIRO"?"Financeiro":"Cliente"}</p><p className="mt-2 whitespace-pre-wrap break-words">{m.mensagem}</p><time className="mt-2 block text-xs text-slate-500">{dataHora(m.enviadaEm)}</time></article>)}</div>
   {detalhe.status==="CONCLUIDO"?<p className="text-slate-600">Conversa concluída. O Financeiro pode reabrir este ticket.</p>:<form onSubmit={e=>{e.preventDefault();void enviar();}}><label>Responder<textarea className={campo+" mt-2"} required maxLength={4000} rows={3} value={mensagem} disabled={salvando} onChange={e=>setMensagem(e.target.value)}/></label><button className={botao+" mt-3"} disabled={salvando||!mensagem.trim()}>{salvando?"Enviando…":"Enviar mensagem"}</button></form>}
  </>:<p>{id==null?"Selecione um ticket.":"Carregando conversa…"}</p>}</section></div>
 </PainelPagina>;
}
