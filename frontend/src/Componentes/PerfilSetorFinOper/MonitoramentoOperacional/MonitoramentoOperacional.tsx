"use client";
import {useEffect,useMemo,useState} from 'react';
import dynamic from 'next/dynamic';
import {carregarMapaOperacional,type PosicaoOperacional} from '@/lib/monitoramento';
import PainelChamadoReboque from '@/Componentes/Atendimento/PainelChamadoReboque';
import {dataHora} from '@/lib/consulta';
import {coordenadaValida} from '@/lib/viagens';
import ResumoAcompanhamento from '@/Componentes/Viagem/ResumoAcompanhamento';
import PainelPagina,{Aviso,campo,botao} from '@/Componentes/Interface/PainelPagina';
import type {Pino} from './MapaMonitoramento';
const Mapa=dynamic(()=>import('./MapaMonitoramento'),{ssr:false,loading:()=> <p role="status">Carregando mapa…</p>});
type Posicao=PosicaoOperacional;
export default function MonitoramentoOperacional(){const [data,setData]=useState<Posicao[]>([]),[id,setId]=useState<number|null>(null),[busca,setBusca]=useState(''),[erro,setErro]=useState(''),[loading,setLoading]=useState(true),[revisao,setRevisao]=useState(0);
useEffect(()=>{const ctrl=new AbortController();let ocupado=false;async function ler(){if(ocupado)return;ocupado=true;try{const d=await carregarMapaOperacional(ctrl.signal);if(!ctrl.signal.aborted){setData(d);setErro('');}}catch(e){if(!ctrl.signal.aborted)setErro(e instanceof Error?e.message:'Falha ao consultar posições.');}finally{ocupado=false;if(!ctrl.signal.aborted)setLoading(false);}}void ler();const timer=setInterval(()=>void ler(),10000);const foco=()=>void ler();window.addEventListener("focus",foco);return()=>{ctrl.abort();clearInterval(timer);window.removeEventListener("focus",foco);};},[revisao]);
const lista=useMemo(()=>data.filter(p=>(p.motoristaNome+' '+p.servicoId).toLowerCase().includes(busca.toLowerCase())),[data,busca]);
const pontos=useMemo(()=>lista.filter(p=>coordenadaValida(p.latitude,p.longitude)).map(p=>({...p,latitude:p.latitude!,longitude:p.longitude!})) satisfies Pino[],[lista]);
const selecionado=lista.find(p=>p.servicoId===id)??lista[0];
return <PainelPagina titulo="Motoristas no mapa" descricao="Viagens ativas e últimas posições enviadas pelos motoristas. Atualização a cada 10 segundos." voltar="/PerfilSetorOper">{erro&&<Aviso>{erro} As posições exibidas podem estar desatualizadas.</Aviso>}
<div className="mb-4 flex flex-wrap gap-3"><input className={campo+' max-w-sm'} aria-label="Buscar motorista ou serviço" placeholder="Buscar motorista ou serviço" value={busca} onChange={e=>setBusca(e.target.value)}/><button className={botao} onClick={()=>setRevisao(v=>v+1)}>Atualizar</button></div>
<p className="mb-4 text-sm text-slate-600">{lista.length} viagens ativas • {pontos.length} com posição disponível • Verde: recente • Roxo: reboque • Vermelho: desvio • Cinza: GPS antigo</p>
<div className="grid gap-5 lg:grid-cols-[300px_minmax(0,1fr)]"><section className="rounded-2xl bg-white p-4 shadow-sm">{loading?<p role="status">Carregando…</p>:!lista.length?<p>Nenhuma viagem ativa encontrada.</p>:lista.map(p=><button key={p.servicoId} className={'mb-3 w-full rounded-xl border p-4 text-left '+(selecionado?.servicoId===p.servicoId?'border-blue-500 bg-blue-50':'border-slate-200')} onClick={()=>setId(p.servicoId)}><strong>{p.motoristaNome}</strong><p className="text-sm">{p.tipoServico==="REBOQUE"?"Reboque #"+p.chamadoReboqueId:"Serviço #"+p.servicoId}</p><p className="mt-2 text-xs text-slate-500">{p.localizacaoRecente?'Posição recente':p.localizacaoDisponivel?'Posição desatualizada':'Aguardando GPS'}</p></button>)}</section>
<section className="rounded-2xl bg-white p-4 shadow-sm"><div className="relative z-0 h-[450px] overflow-hidden rounded-xl"><Mapa pontos={pontos} selecionado={selecionado?.servicoId??null} onSelecionar={setId}/></div>{!pontos.length&&<p className="mt-3 text-slate-500">Nenhum motorista enviou coordenadas válidas. Não são exibidas posições fictícias.</p>}
{selecionado&&<div className="mt-5"><h2 className="text-xl font-bold">{selecionado.motoristaNome}</h2><p className="mt-2">{selecionado.tipoServico==="REBOQUE"?"Reboque #"+selecionado.chamadoReboqueId:"Serviço #"+selecionado.servicoId} • {selecionado.statusServico}</p><p className="text-sm text-slate-500">Último GPS: {dataHora(selecionado.localizacaoAtualizadaEm)}{selecionado.velocidade==null?'':` • ${Math.round(selecionado.velocidade)} km/h`}</p>{selecionado.rota?.foraRota&&<p role="alert" className="my-3 rounded-xl bg-red-600 p-4 font-bold text-white">ALERTA: motorista fora da rota planejada.</p>}{selecionado.tipoServico==="REBOQUE"&&selecionado.ocorrenciaId?<PainelChamadoReboque key={selecionado.servicoId} id={selecionado.ocorrenciaId} origem="operacional"/>:<ResumoAcompanhamento key={selecionado.servicoId} path={`/operacional/monitoramento/${selecionado.servicoId}/acompanhamento`}/>}</div>}</section></div></PainelPagina>;
}
