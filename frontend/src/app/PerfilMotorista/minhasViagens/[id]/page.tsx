"use client";
import {useParams} from 'next/navigation';
import dynamic from 'next/dynamic';
import {useConsulta} from '@/lib/useConsulta';
import type {Acompanhamento} from '@/lib/viagens';
import PainelPagina,{Aviso} from '@/Componentes/Interface/PainelPagina';
const Mapa=dynamic(()=>import('@/Componentes/MapaMotorista/MapaMotorista'),{ssr:false});
export default function DetalhesViagem(){const {id}=useParams<{id:string}>();const {data,erro}=useConsulta<Acompanhamento>(`/motorista/viagens/${encodeURIComponent(id)}/acompanhamento`);return <PainelPagina titulo="Detalhes da viagem" descricao="Consulte o percurso e os horários registrados." voltar="/PerfilMotorista/minhasViagens">{erro?<Aviso>{erro}</Aviso>:data?.status==='CONCLUIDO'?<Mapa inicial={data}/>:data?<Aviso>Esta viagem ainda não foi concluída. Acompanhe em Rotas e localização.</Aviso>:<p role="status">Carregando viagem…</p>}</PainelPagina>;}
