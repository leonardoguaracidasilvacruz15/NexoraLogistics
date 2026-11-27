"use client";
import {useCallback,useEffect,useRef,useState} from "react";
import {consultar} from "./consulta";
import type {Ponto} from "./viagens";
export type RotaMonitorada={pontos:Ponto[];latitude:number|null;longitude:number|null;velocidade:number|null;precisaoMetros:number|null;atualizadoEm:string|null;foraRota:boolean;distanciaRotaMetros:number|null;gpsConfiavel:boolean;toleranciaMetros:number};
export function useRotaMonitorada(tipo:"CARGA"|"REBOQUE",id:number){
 const [rota,setRota]=useState<RotaMonitorada|null>(null),[rascunho,setRascunho]=useState<Ponto[]>([]),[editando,setEditando]=useState(false),[erro,setErro]=useState(""),[salvando,setSalvando]=useState(false);const geracao=useRef(0),trava=useRef(false);
 const path=`/motorista/rotas-planejadas/${tipo}/${id}`;
 useEffect(()=>{const c=new AbortController();let ocupado=false;async function ler(){if(ocupado)return;ocupado=true;const versao=geracao.current;try{const d=await consultar<RotaMonitorada>(path,{signal:c.signal});if(!c.signal.aborted&&geracao.current===versao){setRota(d);setErro("");}}catch(e){if(!c.signal.aborted)setErro(e instanceof Error?e.message:"Falha ao consultar trajeto.");}finally{ocupado=false;}}
 void ler();const timer=window.setInterval(()=>void ler(),15000);const foco=()=>void ler();window.addEventListener("focus",foco);return()=>{c.abort();clearInterval(timer);window.removeEventListener("focus",foco);};},[path]);
 const receberGps=useCallback((d:RotaMonitorada)=>{geracao.current++;setRota(d);},[]);
 async function salvar(){if(trava.current||rascunho.length<2)return;trava.current=true;geracao.current++;setSalvando(true);setErro("");try{const d=await consultar<RotaMonitorada>(path,{method:"PUT",body:JSON.stringify({pontos:rascunho})});setRota(d);setEditando(false);}catch(e){setErro(e instanceof Error?e.message:"Falha ao salvar trajeto.");}finally{trava.current=false;setSalvando(false);}}
 const salvarCalculado=useCallback(async(pontos:Ponto[])=>{if(trava.current)return;trava.current=true;geracao.current++;setErro("");try{const d=await consultar<RotaMonitorada>(path,{method:"PUT",body:JSON.stringify({pontos})});setRota(d);}catch(e){setErro(e instanceof Error?e.message:"Falha ao salvar a rota calculada.");}finally{trava.current=false;}},[path]);
 return {rota,receberGps,salvarCalculado,erro,editando,salvando,pontos:editando?rascunho:(rota?.pontos??[]),iniciar:()=>{setRascunho([]);setEditando(true);},cancelar:()=>setEditando(false),adicionar:(p:Ponto)=>{if(editando&&!trava.current)setRascunho(atual=>atual.length<200?[...atual,p]:atual);},desfazer:()=>setRascunho(atual=>atual.slice(0,-1)),salvar};
}
