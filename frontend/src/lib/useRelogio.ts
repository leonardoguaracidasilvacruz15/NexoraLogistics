"use client";
import {useEffect,useState} from "react";
export function useRelogio(){const [agora,setAgora]=useState<Date|null>(null);useEffect(()=>{let ativo=true;queueMicrotask(()=>{if(ativo)setAgora(new Date());});const timer=setInterval(()=>setAgora(new Date()),1000);return()=>{ativo=false;clearInterval(timer);};},[]);return {data:agora?.toLocaleDateString("pt-BR",{weekday:"long",day:"numeric",month:"long",year:"numeric"})||"Carregando…",hora:agora?.toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})||"—"};}
