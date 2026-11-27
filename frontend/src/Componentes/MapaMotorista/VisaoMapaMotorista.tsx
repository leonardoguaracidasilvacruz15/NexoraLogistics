"use client";
import {useEffect,useRef,useState} from "react";
import {useMap} from "react-leaflet";
import {DomEvent} from "leaflet";
import {coordenadaValida,type Ponto} from "@/lib/viagens";
export default function VisaoMapaMotorista({posicao,origem,destino,trajeto=[],onLocalizar,somenteLeitura=false}:{posicao:Ponto|null;origem?:Ponto|null;destino?:Ponto|null;trajeto?:Ponto[];onLocalizar?:(p:Ponto)=>void;somenteLeitura?:boolean}){
 const map=useMap(),inicial=useRef<string|null>(null),painel=useRef<HTMLDivElement>(null);const [erro,setErro]=useState(""),[localizando,setLocalizando]=useState(false);const trava=useRef(false);
 const valido=(p:Ponto|null|undefined):p is Ponto=>!!p&&coordenadaValida(p.latitude,p.longitude);
 const inicio=valido(origem)?origem:trajeto.find(valido);const fim=valido(destino)?destino:[...trajeto].reverse().find(valido);
 const foco=valido(posicao)?posicao:inicio;
 const modo=inicio&&fim?"coleta-destino":valido(posicao)?"motorista":inicio?"inicio":null;
 const lat=inicio?.latitude,lon=inicio?.longitude,finalLat=fim?.latitude,finalLon=fim?.longitude,atualLat=foco?.latitude,atualLon=foco?.longitude;
 useEffect(()=>{if(painel.current){DomEvent.disableClickPropagation(painel.current);DomEvent.disableScrollPropagation(painel.current);}},[]);
 useEffect(()=>{if(!modo||inicial.current===modo)return;map.invalidateSize();if(modo==="coleta-destino"&&lat!=null&&lon!=null&&finalLat!=null&&finalLon!=null){map.fitBounds([[lat,lon],[finalLat,finalLon]],{padding:[50,50],maxZoom:17});inicial.current=modo;}else if(atualLat!=null&&atualLon!=null){map.setView([atualLat,atualLon],17);inicial.current=modo;}},[map,modo,lat,lon,finalLat,finalLon,atualLat,atualLon]);
 useEffect(()=>{const observer=new ResizeObserver(()=>map.invalidateSize());observer.observe(map.getContainer());map.invalidateSize();return()=>observer.disconnect();},[map]);
 function enquadrarAtual(p:Ponto){onLocalizar?.(p);if(fim)map.fitBounds([[p.latitude,p.longitude],[fim.latitude,fim.longitude]],{padding:[50,50],maxZoom:17});else map.setView([p.latitude,p.longitude],17);}
 function atualizar(){if(trava.current)return;setErro("");if(!navigator.geolocation){if(valido(posicao)){enquadrarAtual(posicao);setErro("GPS indisponível. Exibindo a última posição conhecida e o destino.");}else setErro("Localização indisponível neste navegador.");return;}
  trava.current=true;setLocalizando(true);navigator.geolocation.getCurrentPosition(p=>{enquadrarAtual({latitude:p.coords.latitude,longitude:p.coords.longitude});setLocalizando(false);trava.current=false;},()=>{setLocalizando(false);trava.current=false;if(valido(posicao)){enquadrarAtual(posicao);setErro("Não foi possível obter o GPS agora. Exibindo a última posição conhecida e o destino.");}else setErro("Permita o GPS no navegador para enquadrar sua posição atual e o destino.");},{enableHighAccuracy:true,timeout:15000,maximumAge:0});
 }
 const pontos=[origem,destino,...trajeto].filter(valido);
 return <div ref={painel} className="absolute right-3 top-3 z-[1000] flex max-w-[240px] flex-col items-end gap-2">{!somenteLeitura&&<button type="button" disabled={localizando} onClick={e=>{e.stopPropagation();atualizar();}} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-blue-800 shadow disabled:opacity-60">{localizando?"Localizando…":"Atualizar mapa"}</button>}{pontos.length>0&&<button type="button" onClick={e=>{e.stopPropagation();map.fitBounds(pontos.map(p=>[p.latitude,p.longitude] as [number,number]),{padding:[50,50],maxZoom:17});}} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-blue-800 shadow">Ver coleta e destino</button>}{erro&&<p role="alert" className="rounded-lg bg-white p-3 text-xs text-red-700 shadow">{erro}</p>}</div>;
}
