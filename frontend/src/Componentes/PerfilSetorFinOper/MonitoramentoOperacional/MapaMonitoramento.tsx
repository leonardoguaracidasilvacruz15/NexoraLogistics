"use client";
import { useEffect } from "react";
import { divIcon } from "leaflet";
import { MapContainer, TileLayer, Marker, Polyline, Popup, Tooltip, useMap } from "react-leaflet";
import {percursoRestante} from "@/lib/percursoRestante";
import { dataHora } from "@/lib/consulta";
import "leaflet/dist/leaflet.css";

export type Pino = { tipoServico?:string;chamadoReboqueId?:number;rota?:import("@/lib/useRotaMonitorada").RotaMonitorada; servicoId: number; motoristaNome: string; latitude: number; longitude: number; localizacaoRecente: boolean; localizacaoAtualizadaEm: string | null; statusServico?: string; velocidade?: number | null };
function iconeCaminhao(cor: string) {
  return divIcon({className:"nexora-caminhao",iconSize:[42,42],iconAnchor:[21,21],popupAnchor:[0,-20],tooltipAnchor:[0,-21],
    html:`<svg xmlns="http://www.w3.org/2000/svg" width="42" height="42" viewBox="0 0 42 42" aria-hidden="true"><circle cx="21" cy="21" r="19" fill="${cor}" stroke="white" stroke-width="3"/><g fill="none" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14h14v13H9zM23 18h5l5 5v4h-3M23 27h2M28 18v6h5"/><circle cx="14" cy="28" r="2.5" fill="${cor}"/><circle cx="28" cy="28" r="2.5" fill="${cor}"/></g></svg>`});
}
const icones = { desvio: iconeCaminhao("#dc2626"),reboque:iconeCaminhao("#7c3aed"), recente: iconeCaminhao("#059669"), antiga: iconeCaminhao("#64748b"), selecionada: iconeCaminhao("#1d4ed8") };
function Informacoes({ p }: { p: Pino }) {
  return <div className="whitespace-normal text-xs leading-5" style={{width:220,maxWidth:"calc(100vw - 80px)"}}><strong className="text-sm">{p.motoristaNome}</strong><div>{p.tipoServico==="REBOQUE"?"Reboque #"+p.chamadoReboqueId:"Serviço #"+p.servicoId}</div>{p.rota?.foraRota&&<div className="font-bold text-red-700">ALERTA: fora da rota planejada</div>}{p.statusServico && <div>Status: {p.statusServico.replaceAll("_", " ")}</div>}{p.velocidade != null && <div>Velocidade: {Math.round(p.velocidade)} km/h</div>}<div>{p.localizacaoRecente ? "Posição recente" : "Última posição conhecida — desatualizada"}</div><div>Atualização: {dataHora(p.localizacaoAtualizadaEm)}</div>{p.rota?.precisaoMetros!=null&&<div>Precisão GPS: ±{Math.round(p.rota.precisaoMetros)} m{!p.rota.gpsConfiavel?" · baixa precisão":""}</div>}</div>;
}
function Enquadrar({ pontos }: { pontos: Pino[] }) {
  const map = useMap();
  useEffect(() => {const ajustar=()=>{map.invalidateSize();if(pontos.length)map.fitBounds(pontos.map(p=>[p.latitude,p.longitude] as [number,number]),{padding:[40,40],maxZoom:14});};const observer=new ResizeObserver(ajustar);observer.observe(map.getContainer());ajustar();return()=>observer.disconnect();},[map,pontos]);
  return null;
}
export default function MapaMonitoramento({ pontos, selecionado, onSelecionar }: { pontos: Pino[]; selecionado: number | null; onSelecionar: (id: number) => void }) {
  return <MapContainer center={[-14,-52]} zoom={4} style={{height:"100%",width:"100%"}}>
    <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
    {pontos.map(p=><Marker key={p.servicoId} position={[p.latitude,p.longitude]} icon={p.rota?.foraRota?icones.desvio:p.tipoServico==="REBOQUE"&&p.localizacaoRecente?icones.reboque:p.servicoId===selecionado?icones.selecionada:p.localizacaoRecente?icones.recente:icones.antiga} alt={`Caminhão de ${p.motoristaNome}`} title={`Motorista: ${p.motoristaNome}`} eventHandlers={{click:()=>onSelecionar(p.servicoId)}}>
      <Tooltip direction="top" opacity={1}><Informacoes p={p}/></Tooltip>
      <Popup autoPan={false} minWidth={220} maxWidth={260}><Informacoes p={p}/></Popup>
    </Marker>)}
    {pontos.filter(p=>p.servicoId===selecionado&&(p.rota?.pontos.length??0)>1).map(p=><Polyline key={"rota-"+p.servicoId} positions={percursoRestante(p.rota!.pontos,{latitude:p.latitude,longitude:p.longitude}).map(v=>[v.latitude,v.longitude])} pathOptions={{color:p.rota?.foraRota?"#dc2626":"#2563eb",weight:5}}/>)}
    <Enquadrar pontos={pontos}/>
  </MapContainer>;
}
