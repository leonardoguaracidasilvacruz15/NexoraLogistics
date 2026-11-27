"use client";
import { useEffect, useState } from 'react';
import { consultar, dataHora } from '@/lib/consulta';
import { Acompanhamento, Horarios, marcos, etapas } from '@/lib/viagens';
export function LinhaDoTempo({horarios}: {horarios: Horarios}) {
 return <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Registros da viagem">{marcos.map(m=><li key={m.campo} className={'rounded-xl border p-4 '+(horarios[m.campo]?'border-emerald-200 bg-emerald-50':'border-slate-200 bg-slate-50')}><p className="text-sm font-semibold">{horarios[m.campo]?'✓ ':''}{m.titulo}</p><p className="mt-2 text-sm text-slate-600">{horarios[m.campo]?dataHora(horarios[m.campo]):'Ainda não registrada'}</p></li>)}</ol>;
}
export default function ResumoAcompanhamento({path}: {path:string}) {
 const [data,setData]=useState<Acompanhamento|null>(null),[erro,setErro]=useState('');
 useEffect(()=>{const ctrl=new AbortController();let ocupado=false;async function carregar(){if(ocupado)return;ocupado=true;try{const d=await consultar<Acompanhamento>(path,{signal:ctrl.signal});if(!ctrl.signal.aborted){setData(d);setErro('');}}catch(e){if(!ctrl.signal.aborted)setErro(e instanceof Error?e.message:'Não foi possível consultar os registros.');}finally{ocupado=false;}}void carregar();const timer=setInterval(()=>void carregar(),15000);return()=>{ctrl.abort();clearInterval(timer);};},[path]);
 return <section className="my-5 text-slate-900">{erro&&<p role="alert" className="mb-3 text-red-700">{erro}</p>}{data?<><p className="mb-3 font-semibold">{etapas[data.etapa]??data.etapa}</p><LinhaDoTempo horarios={data.horarios}/></>:!erro&&<p role="status">Carregando registros…</p>}</section>;
}
