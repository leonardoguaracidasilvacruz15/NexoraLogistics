"use client";
import {useEffect,useRef,useState} from "react";
import {MapContainer,TileLayer,Marker,Popup,Polyline,Tooltip} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import VisaoMapaMotorista from "./VisaoMapaMotorista";
import {iconeMotorista,iconeDestino} from "@/lib/iconeMotorista";
import {consultar,dataHora} from "@/lib/consulta";
import {type RotaMonitorada,useRotaMonitorada} from "@/lib/useRotaMonitorada";
import type {Ponto} from "@/lib/viagens";
import type {Chamado} from "@/Componentes/PerfilMotorista/servicos/ReboquesMotorista";
import ControlesTrajeto from "@/Componentes/Interface/ControlesTrajeto";
import {percursoRestante} from "@/lib/percursoRestante";
import {useRotaViaria} from "@/lib/useRotaViaria";
import {botao} from "@/Componentes/Interface/PainelPagina";
export default function MapaReboque({chamado}:{chamado:Chamado}){
 const [posicaoLocal,setPosicaoLocal]=useState<Ponto|null>(null);
 const controle=useRotaMonitorada("REBOQUE",chamado.id);const [compartilhar,setCompartilhar]=useState(false),[gps,setGps]=useState("Compartilhamento desligado.");const ativo=["ACEITO","EM_ATENDIMENTO"].includes(chamado.status);const receber=controle.receberGps;
 useEffect(()=>{if(!compartilhar||!ativo)return;const c=new AbortController();let ultima=0,ocupado=false;
 if(!navigator.geolocation){queueMicrotask(()=>setGps("GPS indisponível neste navegador."));return;}
 const watch=navigator.geolocation.watchPosition(p=>{if(c.signal.aborted||ocupado||Date.now()-ultima<10000)return;ultima=Date.now();ocupado=true;
 consultar<RotaMonitorada>(`/motorista/reboques/${chamado.id}/localizacao`,{method:"POST",signal:c.signal,body:JSON.stringify({latitude:p.coords.latitude,longitude:p.coords.longitude,velocidade:Math.max(0,(p.coords.speed??0)*3.6),precisaoMetros:p.coords.accuracy})}).then(d=>{if(!c.signal.aborted){receber(d);setPosicaoLocal(null);setGps("GPS compartilhado com o Operacional.");}}).catch(e=>{if(!c.signal.aborted)setGps(e instanceof Error?e.message:"Falha ao compartilhar GPS.");}).finally(()=>{ocupado=false;});},e=>{if(!c.signal.aborted)setGps(e.code===1?"Permita o acesso à localização no navegador.":"Não foi possível obter o GPS.");},{enableHighAccuracy:true,timeout:15000,maximumAge:5000});
 return()=>{c.abort();navigator.geolocation.clearWatch(watch);};},[compartilhar,ativo,chamado.id,receber]);
 const ponto=posicaoLocal??(controle.rota?.latitude!=null&&controle.rota.longitude!=null?{latitude:controle.rota.latitude,longitude:controle.rota.longitude}:null);
 const destino=chamado.destinoPonto??controle.pontos.at(-1)??null;
 const viaria=useRotaViaria(ponto,destino,ativo&&!controle.pontos.length);
 const salvarCalculado=controle.salvarCalculado,rotaSalva=controle.rota;const tentativa=useRef<string|null>(null);
 useEffect(()=>{if(!ativo||!rotaSalva||rotaSalva.pontos.length||!viaria.pontos.length)return;const chave=JSON.stringify(viaria.pontos);if(tentativa.current===chave)return;tentativa.current=chave;void salvarCalculado(viaria.pontos);},[ativo,rotaSalva,viaria.pontos,salvarCalculado]);
 const linha=percursoRestante(viaria.pontos.length?viaria.pontos:controle.pontos,ponto);
 return <section className="my-6 space-y-4 rounded-2xl border-2 border-violet-200 bg-white p-5"><h2 className="text-xl font-bold text-violet-950">Mapa do reboque #{chamado.id}</h2><p className="text-sm">Socorro para {chamado.solicitanteNome} · Local informado: {chamado.localizacao}</p><ControlesTrajeto controle={controle} ativo={ativo} permiteEditar={chamado.status==="ACEITO"}/>{ativo&&<button type="button" className={botao} onClick={()=>setCompartilhar(v=>!v)}>{compartilhar?"Parar GPS do reboque":"Compartilhar GPS do reboque"}</button>}<p role="status" className="text-sm text-slate-600">{ativo?gps:"Atendimento concluído. GPS desligado."} {controle.rota?.atualizadoEm&&<>Última posição salva: {dataHora(controle.rota.atualizadoEm)}</>}</p>
 {!destino&&<p role="status" className="text-sm text-slate-600">Aguardando a localização GPS do motorista solicitante para calcular o caminho de socorro.</p>}{viaria.erro&&<p role="alert" className="text-sm text-amber-800">{viaria.erro}</p>}<div className="relative z-0 h-[420px] overflow-hidden rounded-xl"><MapContainer center={ponto?[ponto.latitude,ponto.longitude]:[-14,-52]} zoom={ponto?17:4} style={{height:"100%",width:"100%"}}><TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>{linha.length>1&&<Polyline positions={linha.map(p=>[p.latitude,p.longitude])} pathOptions={{color:controle.rota?.foraRota?"#dc2626":"#2563eb",weight:5}}/>}{destino&&<Marker position={[destino.latitude,destino.longitude]} icon={iconeDestino} alt="Destino do socorro" title="Destino · Socorro"><Tooltip permanent direction="top">Destino · Socorro</Tooltip></Marker>}{ponto&&<Marker position={[ponto.latitude,ponto.longitude]} icon={controle.rota?.foraRota?iconeMotorista.desvio:iconeMotorista.normal} alt="Seu caminhão de reboque" title="Sua posição atual"><Tooltip direction="top">Seu caminhão de reboque</Tooltip><Popup>Sua posição de reboque salva no servidor</Popup></Marker>}<VisaoMapaMotorista posicao={ponto} destino={destino} trajeto={linha} onLocalizar={setPosicaoLocal}/></MapContainer></div><p className="text-xs text-slate-500">O GPS é enviado enquanto esta tela estiver aberta e o compartilhamento ligado. O Operacional consulta a mesma posição salva.</p></section>;
}

