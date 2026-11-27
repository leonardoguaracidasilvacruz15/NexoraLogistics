"use client";
import { useEffect, useRef, useState } from 'react';
import VisaoMapaMotorista from "./VisaoMapaMotorista";
import { MapContainer, TileLayer, Marker, Polyline, Popup, Tooltip } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import {iconeMotorista,iconeDestino,iconeColeta} from '@/lib/iconeMotorista';
import {percursoRestante} from '@/lib/percursoRestante';
import {useRotaViaria} from '@/lib/useRotaViaria';
import { consultar } from '@/lib/consulta';
import { Acompanhamento, Ponto, proximoMarco, etapas } from '@/lib/viagens';
import { LinhaDoTempo } from '@/Componentes/Viagem/ResumoAcompanhamento';
import {type RotaMonitorada,useRotaMonitorada} from '@/lib/useRotaMonitorada';
import ControlesTrajeto from '@/Componentes/Interface/ControlesTrajeto';
import { botao } from '@/Componentes/Interface/PainelPagina';
type Posicao=Ponto&{velocidade:number};
export default function MapaMotorista({inicial,onConcluir}:{inicial:Acompanhamento;onConcluir?:(viagem:Acompanhamento)=>void}){
 const rota=useRotaMonitorada('CARGA',inicial.servicoId);
 const receberRota=rota.receberGps;
 const [data,setData]=useState(inicial),[erro,setErro]=useState(''),[ocupado,setOcupado]=useState(false),[aviso,setAviso]=useState('');
 const [compartilhar,setCompartilhar]=useState(false),[posicao,setPosicao]=useState<Posicao|null>(null),[gps,setGps]=useState('Compartilhamento desligado.');
 const [origem,setOrigem]=useState<Ponto|null>(inicial.pontos?{latitude:inicial.pontos.origemLatitude,longitude:inicial.pontos.origemLongitude}:null);
 const [destino,setDestino]=useState<Ponto|null>(inicial.pontos?{latitude:inicial.pontos.destinoLatitude,longitude:inicial.pontos.destinoLongitude}:inicial.destinoPonto??null);
 const [preparandoEnderecos,setPreparandoEnderecos]=useState(false),[erroEnderecos,setErroEnderecos]=useState(''),[revisaoEnderecos,setRevisaoEnderecos]=useState(0);
 const [mostrarDetalhes,setMostrarDetalhes]=useState(false);
 const terminou=data.status==='CONCLUIDO'||!!data.horarios.saidaDestino;
 const [revisaoCaminho,setRevisaoCaminho]=useState(0);
 const [inicioNavegacao,setInicioNavegacao]=useState<Ponto|null>(null);
 const posicaoAtual=posicao??(rota.rota?.latitude!=null&&rota.rota.longitude!=null?{latitude:rota.rota.latitude,longitude:rota.rota.longitude,velocidade:rota.rota.velocidade??0}:null);
 const viaria=useRotaViaria(inicioNavegacao??origem??posicaoAtual,destino,!terminou&&!rota.editando&&(!rota.rota?.pontos.length||inicioNavegacao!=null),revisaoCaminho);
 const salvarCalculado=rota.salvarCalculado,rotaSalva=rota.rota;const tentativaRota=useRef<string|null>(null);
 useEffect(()=>{if(!rotaSalva||rotaSalva.pontos.length||!viaria.pontos.length||terminou||rota.editando)return;const chave=JSON.stringify(viaria.pontos);if(tentativaRota.current===chave)return;tentativaRota.current=chave;void salvarCalculado(viaria.pontos);},[rotaSalva,viaria.pontos,terminou,rota.editando,salvarCalculado]);
 const linha=terminou?rota.pontos:percursoRestante(viaria.pontos.length?viaria.pontos:rota.pontos,posicaoAtual);
 useEffect(()=>{if(inicial.pontos||inicial.status==='CONCLUIDO')return;const c=new AbortController();async function preparar(){setPreparandoEnderecos(true);setErroEnderecos('');try{
   const novo=await consultar<Acompanhamento>(`/motorista/viagens/${inicial.servicoId}/pontos-automaticos`,{method:'POST',signal:c.signal});
   if(!c.signal.aborted){setData(novo);if(novo.pontos){setOrigem({latitude:novo.pontos.origemLatitude,longitude:novo.pontos.origemLongitude});setDestino({latitude:novo.pontos.destinoLatitude,longitude:novo.pontos.destinoLongitude});}else if(novo.destinoPonto){setDestino(novo.destinoPonto);}}
  }catch(e){if(!c.signal.aborted)setErroEnderecos(e instanceof Error?e.message:'Não foi possível localizar os endereços da viagem.');}finally{if(!c.signal.aborted)setPreparandoEnderecos(false);}}
  void preparar();return()=>c.abort();},[inicial.servicoId,inicial.pontos,inicial.status,revisaoEnderecos]);
 const proximo=proximoMarco(data.horarios);
 useEffect(()=>{if(!compartilhar||terminou)return;const ctrl=new AbortController();let ultima=0,enviando=false;
 if(!navigator.geolocation){queueMicrotask(()=>{if(!ctrl.signal.aborted)setGps('GPS indisponível neste navegador.');});return()=>ctrl.abort();}
 const watch=navigator.geolocation.watchPosition(p=>{if(ctrl.signal.aborted)return;const atual={latitude:p.coords.latitude,longitude:p.coords.longitude,velocidade:Math.max(0,(p.coords.speed??0)*3.6)};setPosicao(atual);if(enviando||Date.now()-ultima<10000)return;ultima=Date.now();enviando=true;
 consultar<{rota:RotaMonitorada}>('/rastreamento/motorista/atualizar',{method:'POST',body:JSON.stringify({...atual,servicoId:data.servicoId,precisaoMetros:p.coords.accuracy}),signal:ctrl.signal}).then(d=>{if(!ctrl.signal.aborted){receberRota(d.rota);setGps('Posição enviada ao Operacional.');}}).catch(e=>{if(!ctrl.signal.aborted)setGps(e instanceof Error?e.message:'Falha ao enviar GPS.');}).finally(()=>{enviando=false;});},e=>{if(!ctrl.signal.aborted)setGps(e.code===1?'Permita o acesso à localização no navegador.':'GPS indisponível. Os marcos ainda podem ser registrados manualmente.');},{enableHighAccuracy:true,timeout:15000,maximumAge:5000});return()=>{ctrl.abort();navigator.geolocation.clearWatch(watch);};},[compartilhar,terminou,data.servicoId,receberRota]);
 useEffect(()=>{const ctrl=new AbortController();let executando=false;async function ler(){if(executando)return;executando=true;try{const d=await consultar<Acompanhamento>(`/motorista/viagens/${data.servicoId}/acompanhamento`,{signal:ctrl.signal});if(!ctrl.signal.aborted)setData(d);}catch(e){if(!ctrl.signal.aborted)setErro(e instanceof Error?e.message:'Falha ao atualizar viagem.');}finally{executando=false;}}const timer=setInterval(()=>void ler(),15000);return()=>{ctrl.abort();clearInterval(timer);};},[data.servicoId]);
 async function registrar(){if(!proximo||ocupado)return;if(proximo.codigo==='SAIDA_DESTINO'&&!window.confirm('Confirmar saída do destino e concluir esta entrega?'))return;setOcupado(true);setErro('');try{const d=await consultar<Acompanhamento>(`/motorista/viagens/${data.servicoId}/marcos/${proximo.codigo}`,{method:'POST'});setData(d);if(d.status==='CONCLUIDO')onConcluir?.(d);setAviso('Registro salvo com o horário do servidor.');}catch(e){setErro(e instanceof Error?e.message:'Não foi possível registrar.');}finally{setOcupado(false);}}
 return <section className="space-y-5">{erro&&<p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">{erro}</p>}{aviso&&<p role="status" className="rounded-xl bg-blue-50 p-4 text-blue-900">{aviso}</p>}
 {terminou&&<div role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-900"><h2 className="text-xl font-bold">✓ Viagem concluída</h2><p className="mt-2">{data.horarios.saidaDestino?new Date(data.horarios.saidaDestino).toLocaleString("pt-BR"):"Horário de conclusão não registrado"}</p><p className="mt-2 text-sm">GPS desligado. O percurso e os horários ficam disponíveis para consulta.</p><button type="button" className="mt-3 font-bold underline" onClick={()=>setMostrarDetalhes(v=>!v)}>{mostrarDetalhes?"Ocultar detalhes":"Ver detalhes"}</button></div>}
 {(!terminou||mostrarDetalhes)&&<>
 <div className="grid gap-3 md:grid-cols-2"><div className="rounded-xl bg-emerald-50 p-4"><strong>Origem / coleta</strong><p className="mt-2">{data.origemEndereco}</p></div><div className="rounded-xl bg-red-50 p-4"><strong>Destino / entrega</strong><p className="mt-2">{data.destinoEndereco}</p></div></div>
 <div className="flex flex-wrap gap-3">{!terminou&&<button className={botao} onClick={()=>setCompartilhar(v=>!v)}>{compartilhar?'Parar compartilhamento':'Compartilhar minha localização'}</button>}</div>
 <p className="text-sm text-slate-600" role="status">{terminou?'Viagem concluída. GPS desligado.':!compartilhar?'Compartilhamento desligado. Ative para aparecer no mapa do Operacional.':gps}</p>
 {preparandoEnderecos&&<p role="status" className="rounded-xl bg-blue-50 p-4 text-sm text-blue-800">Localizando coleta e entrega automaticamente pelos endereços do pedido…</p>}
 {erroEnderecos&&<div role="alert" className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900"><p>{erroEnderecos}</p><button type="button" className={botao+' mt-3'} onClick={()=>setRevisaoEnderecos(r=>r+1)}>Tentar localizar endereços novamente</button></div>}
 {data.avisoLocalizacao&&<p role="status" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{data.avisoLocalizacao}</p>}
 {viaria.carregando&&<p role="status" className="rounded-xl bg-blue-50 p-3 text-sm text-blue-800">Calculando caminho pelas ruas…</p>}{viaria.erro&&<p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{viaria.erro}</p>}
 {!terminou&&<ControlesTrajeto controle={rota} ativo permiteEditar={!data.horarios.saidaOrigem||!rota.rota?.pontos.length}/>}<div className="relative z-0 h-[440px] overflow-hidden rounded-xl"><MapContainer center={origem?[origem.latitude,origem.longitude]:[-14,-52]} zoom={origem?17:4} style={{height:'100%',width:'100%'}}><TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
 {linha.length>1&&<Polyline positions={linha.map(p=>[p.latitude,p.longitude])} pathOptions={{color:rota.rota?.foraRota?"#dc2626":"#2563eb",weight:5}}/>}
 {!linha.length&&(posicaoAtual??origem)&&destino&&<Polyline positions={[[(posicaoAtual??origem)!.latitude,(posicaoAtual??origem)!.longitude],[destino.latitude,destino.longitude]]} pathOptions={{color:"#2563eb",weight:4,dashArray:"9 7"}}/>}
 {origem&&<Marker position={[origem.latitude,origem.longitude]} icon={terminou||posicaoAtual?iconeColeta:iconeMotorista.normal} alt="Ponto de coleta" title="Início da rota · Coleta"><Tooltip permanent direction="top" offset={[0,-6]}>Início · Coleta</Tooltip><Popup>Coleta: {data.origemEndereco}{!posicaoAtual&&<p>Referência da partida. Ponto de partida da viagem.</p>}</Popup></Marker>}
 {destino&&<Marker position={[destino.latitude,destino.longitude]} icon={iconeDestino} alt="Destino da entrega" title="Destino · Entrega"><Tooltip permanent direction="top" offset={[0,-6]}>Destino · Entrega</Tooltip><Popup>Destino: {data.destinoEndereco}</Popup></Marker>}
 {posicaoAtual&&<Marker position={[posicaoAtual.latitude,posicaoAtual.longitude]} icon={rota.rota?.foraRota?iconeMotorista.desvio:iconeMotorista.normal} alt="Seu caminhão" title={terminou?"Última posição registrada":"Sua posição atual"}><Tooltip direction="top">{terminou?"Última posição registrada":"Seu caminhão"}</Tooltip><Popup>{terminou?"Última posição registrada":"Sua posição atual"}</Popup></Marker>}
 <VisaoMapaMotorista somenteLeitura={terminou} posicao={posicao??(rota.rota?.latitude!=null&&rota.rota.longitude!=null?{latitude:rota.rota.latitude,longitude:rota.rota.longitude}:null)} origem={origem} destino={destino} trajeto={linha} onLocalizar={p=>{setPosicao({...p,velocidade:posicao?.velocidade??0});setInicioNavegacao(p);setRevisaoCaminho(r=>r+1);}}/></MapContainer></div>
 <p className="text-xs text-slate-500">{terminou?"Pino verde: entrega • Azul: percurso planejado salvo • Caminhão: última posição registrada, quando disponível. Consulta do histórico; GPS desligado.":"Pino verde: entrega • Caminhão: sua posição GPS • Azul: percurso restante até o destino. Pontos aproximados a partir dos endereços do pedido. O GPS só é compartilhado enquanto esta tela estiver aberta e o compartilhamento ligado."}</p>
 <h3 className="text-xl font-bold">{etapas[data.etapa]??data.etapa}</h3><LinhaDoTempo horarios={data.horarios}/><p className="text-sm text-slate-500">Chegadas e saídas são declarações do motorista. Os horários são gravados no servidor.</p>
 {proximo&&!terminou&&<button className={botao} disabled={ocupado} onClick={()=>void registrar()}>{ocupado?'Salvando…':proximo.botao}</button>}</>}</section>;
}
