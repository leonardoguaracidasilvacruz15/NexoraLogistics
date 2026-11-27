"use client";
import {useEffect,useState} from "react";
import {coordenadaValida,type Ponto} from "./viagens";
type Caminho={chave:string;pontos:Ponto[];distancia:number;duracao:number};
const cache=new Map<string,Caminho>();
export function useRotaViaria(inicio:Ponto|null,destino:Ponto|null,habilitado:boolean,tentativa=0){
 const [data,setData]=useState<Caminho|null>(null),[falha,setFalha]=useState<{chave:string;mensagem:string}|null>(null),[buscando,setBuscando]=useState<string|null>(null);
 const chave=inicio&&destino&&coordenadaValida(inicio.latitude,inicio.longitude)&&coordenadaValida(destino.latitude,destino.longitude)?`${inicio.longitude.toFixed(6)},${inicio.latitude.toFixed(6)};${destino.longitude.toFixed(6)},${destino.latitude.toFixed(6)}`:"";
 useEffect(()=>{if(!habilitado||!chave)return;const c=new AbortController();let ativo=true,timeout=false;
 async function calcular(){try{setBuscando(chave);setFalha(null);const salvo=cache.get(chave);if(salvo){setData(salvo);return;}
 const resposta=await fetch(`https://router.project-osrm.org/route/v1/driving/${chave}?overview=simplified&geometries=geojson&steps=false`,{signal:c.signal,credentials:"omit",referrerPolicy:"no-referrer"});
 if(!resposta.ok)throw new Error();const json=await resposta.json();const rota=json.routes?.[0];const coordenadas:unknown=rota?.geometry?.coordinates;
 if(json.code!=="Ok"||!Array.isArray(coordenadas)||coordenadas.length<2||coordenadas.length>5000)throw new Error();
 const pontos=coordenadas.map((p:unknown)=>{if(!Array.isArray(p)||!coordenadaValida(p[1],p[0]))throw new Error();return {latitude:p[1] as number,longitude:p[0] as number};});
 const caminho={chave,pontos,distancia:Number(rota.distance),duracao:Number(rota.duration)};if(ativo){if(cache.size>=30)cache.delete(cache.keys().next().value!);cache.set(chave,caminho);setData(caminho);}
 }catch{if(ativo&&(!c.signal.aborted||timeout))setFalha({chave,mensagem:"Não foi possível calcular o caminho pelas ruas. Confira a conexão e tente novamente em Atualizar mapa."});}finally{if(ativo)setBuscando(null);}}
 const limite=window.setTimeout(()=>{timeout=true;c.abort();},15000);void calcular();return()=>{ativo=false;clearTimeout(limite);c.abort();};},[chave,habilitado,tentativa]);
 return {pontos:habilitado&&data?.chave===chave?data.pontos:[],distancia:data?.chave===chave?data.distancia:null,duracao:data?.chave===chave?data.duracao:null,erro:falha?.chave===chave?falha.mensagem:"",carregando:habilitado&&buscando===chave};
}
