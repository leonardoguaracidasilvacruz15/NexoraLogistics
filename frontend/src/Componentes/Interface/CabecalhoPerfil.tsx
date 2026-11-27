"use client";
import SininhoNotificacoes from "./SininhoNotificacoes";
import { Clock3, Menu } from "lucide-react";
import { useConsultaPeriodica } from "@/lib/useConsultaPeriodica";
import { useRelogio } from "@/lib/useRelogio";
import BotaoSair from "@/Componentes/Sessao/BotaoSair";

export default function CabecalhoPerfil({ titulo, descricao, identificacao, menuId, menuAberto, alternarMenu, notificacoesHref }: {
  titulo: string; descricao: string; identificacao: string;
  menuId: string; menuAberto: boolean; alternarMenu: () => void; notificacoesHref: string;
}) {
  const perfil = useConsultaPeriodica<{ nome: string }>("/perfil");
  const relogio = useRelogio();
  const nome = perfil.data?.nome || "Conta autenticada";
  const iniciais = nome.trim().split(/\s+/).slice(0, 2).map(p => p[0]).join("").toUpperCase();
  return <header className="flex min-h-20 flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-3 sm:px-7">
    <div className="flex min-w-0 flex-1 items-center gap-3">
      <button type="button" aria-label="Abrir menu" aria-expanded={menuAberto} aria-controls={menuId} onClick={alternarMenu} className="shrink-0 text-slate-600 lg:hidden"><Menu size={25}/></button>
      <div className="min-w-0"><h1 className="text-lg font-bold text-slate-950 sm:text-xl">{titulo}</h1><p className="mt-1 hidden text-sm text-slate-500 sm:block">{descricao}</p></div>
    </div>
    <div className="flex min-w-0 max-w-full flex-wrap items-center gap-3 sm:gap-5">
      <div className="hidden border-r border-slate-200 pr-5 xl:block"><p className="text-xs text-slate-500">{relogio.data}</p><p className="mt-1 flex items-center gap-1 font-semibold text-slate-900"><Clock3 size={15}/>{relogio.hora}</p></div>
      <div className="flex min-w-0 items-center gap-3"><span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 font-bold text-white">{iniciais}</span><div className="hidden min-w-0 max-w-60 md:block"><p className="font-semibold text-slate-950">{nome}</p><p className="mt-1 text-xs text-slate-500">{identificacao}</p></div></div>
      <SininhoNotificacoes mensagensHref={notificacoesHref}/>
      <BotaoSair/>
    </div>
  </header>;
}
