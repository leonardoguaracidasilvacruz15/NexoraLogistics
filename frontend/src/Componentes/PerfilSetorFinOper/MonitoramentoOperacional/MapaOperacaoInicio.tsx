"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { MapPinned } from "lucide-react";
import {carregarMapaOperacional} from "@/lib/monitoramento";
import { dataHora } from "@/lib/consulta";
import { coordenadaValida } from "@/lib/viagens";
import type { Pino } from "./MapaMonitoramento";

const Mapa = dynamic(() => import("./MapaMonitoramento"), {
  ssr: false,
  loading: () => <p role="status" className="p-6">Carregando mapa…</p>,
});

type Posicao = Omit<Pino, "latitude" | "longitude"> & {
  latitude: number | null;
  longitude: number | null;
  velocidade: number | null;
};
type Filtro = "Todos" | "Em trânsito" | "Parados";

export default function MapaOperacaoInicio() {
  const [posicoes, setPosicoes] = useState<Posicao[]>([]);
  const [filtro, setFiltro] = useState<Filtro>("Todos");
  const [selecionado, setSelecionado] = useState<number | null>(null);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [atualizadoEm, setAtualizadoEm] = useState<string | null>(null);

  useEffect(() => {
    const control = new AbortController();
    let executando = false;
    async function atualizar() {
      if (executando) return;
      executando = true;
      try {
        const dados = await carregarMapaOperacional(control.signal);
        if (!control.signal.aborted) {
          setPosicoes(dados);
          setAtualizadoEm(new Date().toISOString());
          setErro("");
        }
      } catch (error) {
        if (!control.signal.aborted)
          setErro(error instanceof Error ? error.message : "Não foi possível atualizar as posições.");
      } finally {
        executando = false;
        if (!control.signal.aborted) setCarregando(false);
      }
    }
    void atualizar();
    const timer = setInterval(() => void atualizar(), 10000);const foco=()=>void atualizar();window.addEventListener("focus",foco);
    return () => {
      control.abort();
      clearInterval(timer);window.removeEventListener("focus",foco);
    };
  }, []);

  const pontos = useMemo(() => posicoes
    .filter(p => coordenadaValida(p.latitude, p.longitude))
    .filter(p => filtro === "Todos" || (p.localizacaoRecente && p.velocidade != null &&
      (filtro === "Em trânsito" ? p.velocidade > 0 : p.velocidade === 0)))
    .map(p => ({ ...p, latitude: p.latitude!, longitude: p.longitude! })), [posicoes, filtro]);
  const motorista = pontos.find(p => p.servicoId === selecionado);

  return (
    <section className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-4 border-b border-slate-200 px-5 py-4 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <MapPinned size={21} className="text-blue-600" />Mapa da Operação
          </h3>
          <p className="mt-1 text-xs text-slate-500">Localização dos motoristas em viagens ativas. Atualização a cada 10 segundos.</p>
        </div>
        <div className="flex flex-wrap gap-2" aria-label="Filtros do mapa">
          {(["Todos", "Em trânsito", "Parados"] as Filtro[]).map(texto => (
            <button key={texto} aria-pressed={filtro === texto} onClick={() => setFiltro(texto)}
              className={"rounded-lg px-4 py-2 text-xs font-semibold " + (filtro === texto ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600")}>
              {texto}
            </button>
          ))}
          <Link href="/PerfilSetorOper/ocorrencia" className="rounded-lg bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-600">Ocorrências ↗</Link>
          <Link href="/PerfilSetorOper/reboques" className="rounded-lg bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-600">Reboques ↗</Link>
        </div>
      </div>
      {erro && <p role="alert" className="bg-amber-50 px-5 py-3 text-sm text-amber-900">{erro} As posições exibidas podem estar desatualizadas.</p>}
      <div className="relative z-0 h-[400px] sm:h-[500px]">
        <Mapa pontos={pontos} selecionado={motorista?.servicoId ?? null} onSelecionar={setSelecionado} />
      </div>
      <div className="flex flex-col gap-2 px-5 py-4 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
        <div role="status">
          <p>{carregando ? "Buscando posições…" : pontos.length ? `${pontos.length} motorista${pontos.length === 1 ? "" : "s"} no mapa` : "Nenhuma posição disponível neste filtro."}</p>
          <p className="mt-1 text-xs">Verde: recente • Roxo: reboque • Vermelho: desvio • Cinza: GPS antigo</p>
          {atualizadoEm && <p className="mt-1 text-xs">Última consulta: {dataHora(atualizadoEm)}</p>}
          {motorista && <p className="mt-2 font-semibold text-blue-900">{motorista.motoristaNome} • {motorista.tipoServico==="REBOQUE"?"Reboque #"+motorista.chamadoReboqueId:"Serviço #"+motorista.servicoId} • GPS: {dataHora(motorista.localizacaoAtualizadaEm)}</p>}
        </div>
        <Link href="/PerfilSetorOper/monitoramento" className="font-semibold text-blue-700 hover:underline">Ver acompanhamento completo →</Link>
      </div>
    </section>
  );
}
