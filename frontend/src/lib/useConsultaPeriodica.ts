"use client";
import { useEffect, useState } from "react";
import { consultar } from "./consulta";
export function useConsultaPeriodica<T>(path:string) {
  const [data,setData]=useState<T>(),[erro,setErro]=useState("");
  useEffect(()=>{
    const control=new AbortController();let executando=false;
    async function atualizar(){
      if(executando)return;executando=true;
      try{const dados=await consultar<T>(path,{signal:control.signal});if(!control.signal.aborted){setData(dados);setErro("");}}
      catch(e){if(!control.signal.aborted)setErro(e instanceof Error?e.message:"Consulta indisponível.");}
      finally{executando=false;}
    }
    void atualizar();const timer=window.setInterval(()=>void atualizar(),30000);
    window.addEventListener("focus",atualizar);
    return()=>{control.abort();clearInterval(timer);window.removeEventListener("focus",atualizar);};
  },[path]);
  return {data,erro};
}
