"use client";
import PainelChamadoReboque from "@/Componentes/Atendimento/PainelChamadoReboque";
import {eventoComMudanca} from "@/lib/historicoAtendimento";

import { apiUrl } from "@/lib/api";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ChevronRight, Loader2, Search } from "lucide-react";

// NEXORA | Central > Ocorrências
// A Central recebe a ocorrência, responde ao motorista e a encaminha
// ao Operacional. O atendimento do reboque será realizado pelo Operacional.
// Não há dados locais de exemplo: a tela depende das rotas do Spring Boot.


type StatusOcorrencia =
  | "CRITICO"
  | "ATENCAO"
  | "EM_ANDAMENTO"
  | "RESOLVIDO"
  | "ABERTA"
  | "ENCAMINHADA_OPERACIONAL";

type OcorrenciaResumo = {
  id: number;
  protocolo: string;
  motoristaNome: string;
  tipo: string;
  localizacao: string;
  dataHora: string;
  status: StatusOcorrencia;
  encaminhadaOperacional?: boolean;
};

type HistoricoOcorrencia = {
  id: number;
  dataHora: string;
  atualizacao: string;
  observacao?: string | null;
};

type OcorrenciaDetalhe = OcorrenciaResumo & {
  cpf?: string | null;
  telefone?: string | null;
  veiculo?: string | null;
  placa?: string | null;
  rota?: string | null;
  carga?: string | null;
  descricaoMotorista: string;
  historico: HistoricoOcorrencia[];
  encaminhadaOperacional?: boolean;
};

const ROTAS = {
  listar: "/api/central/ocorrencias",
  detalhe: (id: number) => `/api/central/ocorrencias/${id}`,
};

function traduzirTipo(tipo?: string | null): string {
  if (!tipo) return "Não informado";
  const tipos: Record<string, string> = {
    ACIDENTE: "Acidente",
    ROUBO: "Roubo",
    ERRO_DE_ROTA: "Erro de rota",
    REBOQUE: "Reboque",
    PANE_MECANICA: "Pane mecânica",
    OUTROS: "Outros",
  };
  return tipos[tipo] ?? tipo.replace(/_/g, " ");
}

function traduzirStatus(status?: string | null): string {
  if (!status) return "Não informado";
  const statusMap: Record<string, string> = {
    CRITICO: "Crítico",
    ATENCAO: "Atenção",
    EM_ANDAMENTO: "Em andamento",
    RESOLVIDO: "Resolvido",
    ABERTA: "Aberta",
    ENCAMINHADA_OPERACIONAL: "Encaminhada ao Operacional",
  };
  return statusMap[status] ?? status.replace(/_/g, " ");
}

function estiloStatus(status?: string | null): string {
  switch (status) {
    case "CRITICO":
      return "bg-red-100 text-red-700";
    case "ATENCAO":
      return "bg-amber-100 text-amber-800";
    case "RESOLVIDO":
      return "bg-emerald-100 text-emerald-700";
    case "ENCAMINHADA_OPERACIONAL":
      return "bg-violet-100 text-violet-700";
    default:
      return "bg-blue-100 text-blue-700";
  }
}

function formatarDataHora(data?: string | null): string {
  if (!data) return "Não informado";
  // Conserva o horário local devolvido pela API (LocalDateTime).
  const [dataParte, horaParte] = data.split("T");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dataParte)) return data;
  const [ano, mes, dia] = dataParte.split("-");
  return `${dia}/${mes}/${ano}${horaParte ? ` às ${horaParte.slice(0, 5)}` : ""}`;
}

function formatarCpf(cpf?: string | null): string {
  if (!cpf) return "Não informado";
  const digitos = cpf.replace(/\D/g, "");
  if (digitos.length !== 11) return cpf;
  return digitos.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
}

async function requisitar<T>(
  rota: string,
  token: string,
  init?: RequestInit,
): Promise<T> {
  const resposta = await fetch(apiUrl(rota), {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });

  if (!resposta.ok) {
    if (resposta.status === 401)
      throw new Error("Sessão expirada. Faça login novamente.");
    if (resposta.status === 403)
      throw new Error("Seu usuário não tem permissão para esta operação.");
    if (resposta.status === 404)
      throw new Error(
        "Endpoint não encontrado. Verifique a integração do backend.",
      );
    const corpo = await resposta.json().catch(() => null);
    const mensagem =
      typeof corpo?.mensagem === "string"
        ? corpo.mensagem
        : typeof corpo?.message === "string"
          ? corpo.message
        : "Falha ao comunicar com o servidor.";
    throw new Error(mensagem);
  }

  if (resposta.status === 204) return undefined as T;
  const texto = await resposta.text();
  return texto ? (JSON.parse(texto) as T) : (undefined as T);
}

function tokenDaSessao(): string {
  const token = sessionStorage.getItem("token");
  if (!token) throw new Error("Token não encontrado. Faça login na Central.");
  return token;
}

type CampoProps = { rotulo: string; valor?: string | null };

function Campo({ rotulo, valor }: CampoProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
      <p className="text-xs font-medium text-slate-500">{rotulo}</p>
      <p className="mt-1 break-words text-sm font-semibold text-slate-900">
        {valor || "Não informado"}
      </p>
    </div>
  );
}

export default function CentralReboque() {
  const [lista, setLista] = useState<OcorrenciaResumo[]>([]);
  const [selecionadoId, setSelecionadoId] = useState<number | null>(null);
  const [detalhe, setDetalhe] = useState<OcorrenciaDetalhe | null>(null);
  const [busca, setBusca] = useState("");
  const [carregandoLista, setCarregandoLista] = useState(true);
  const [carregandoDetalhe, setCarregandoDetalhe] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    let cancelado = false;
    let limpar: void | (() => void);
    queueMicrotask(() => {
      if (cancelado) return;
      limpar = (() => {
        let ativo = true;
        async function carregar() {
          try {
            setCarregandoLista(true);
            setErro("");
            const dados = await requisitar<OcorrenciaResumo[]>(
              ROTAS.listar,
              tokenDaSessao(),
            );
            if (!ativo) return;
            const reboques = dados.filter(o => o.tipo === "REBOQUE" && o.encaminhadaOperacional);
            setLista(reboques);
            setSelecionadoId(reboques[0]?.id ?? null);
          } catch (e) {
            if (ativo)
              setErro(
                e instanceof Error ? e.message : "Erro ao listar ocorrências.",
              );
          } finally {
            if (ativo) setCarregandoLista(false);
          }
        }
        void carregar();
        return () => {
          ativo = false;
        };
      })();
    });
    return () => {
      cancelado = true;
      limpar?.();
    };
  }, []);

  useEffect(() => {
    let cancelado = false;
    let limpar: void | (() => void);
    queueMicrotask(() => {
      if (cancelado) return;
      limpar = (() => {
        if (selecionadoId === null) {
          setDetalhe(null);
          return;
        }
        let ativo = true;
        setDetalhe(null);
        async function carregar() {
          try {
            setCarregandoDetalhe(true);
            setErro("");
            const dados = await requisitar<OcorrenciaDetalhe>(
              ROTAS.detalhe(selecionadoId!),
              tokenDaSessao(),
            );
            if (!ativo) return;
            setDetalhe(dados);

          } catch (e) {
            if (ativo)
              setErro(
                e instanceof Error
                  ? e.message
                  : "Erro ao consultar a ocorrência.",
              );
          } finally {
            if (ativo) setCarregandoDetalhe(false);
          }
        }
        void carregar();
        return () => {
          ativo = false;
        };
      })();
    });
    return () => {
      cancelado = true;
      limpar?.();
    };
  }, [selecionadoId]);

  const filtradas = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase("pt-BR");
    if (!termo) return lista;
    return lista.filter((item) =>
      [
        item.motoristaNome,
        item.tipo,
        traduzirTipo(item.tipo),
        item.localizacao,
        item.protocolo,
      ].some((valor) =>
        (valor || "").toLocaleLowerCase("pt-BR").includes(termo),
      ),
    );
  }, [lista, busca]);


  useEffect(() => {
    const c=new AbortController();let ocupado=false;
    async function ler(){if(ocupado)return;ocupado=true;
      try{const token=tokenDaSessao();const [lista,detalhe]=await Promise.all([
        requisitar<OcorrenciaResumo[]>(ROTAS.listar,token,{signal:c.signal}),
        selecionadoId==null?Promise.resolve(null):requisitar<OcorrenciaDetalhe>(ROTAS.detalhe(selecionadoId),token,{signal:c.signal})
      ]);if(!c.signal.aborted){setLista(lista.filter(o=>o.tipo === "REBOQUE" && o.encaminhadaOperacional));if(detalhe)setDetalhe(detalhe);setErro("");}}
      catch(e){if(!c.signal.aborted)setErro(e instanceof Error?e.message:"Não foi possível atualizar o acompanhamento.");}finally{ocupado=false;}}
    const timer=window.setInterval(()=>void ler(),10000);const foco=()=>void ler();window.addEventListener("focus",foco);
    return()=>{c.abort();window.clearInterval(timer);window.removeEventListener("focus",foco);};
  },[selecionadoId]);

  const historicoVisivel=detalhe?.historico.filter(eventoComMudanca)??[];

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-6 text-slate-900 md:px-8">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/PerfilSetorCen"
          className="mb-6 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-blue-50 hover:text-blue-700"
        >
          <ArrowLeft size={18} /> Voltar à Central
        </Link>

        <header className="mb-6">
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
            Acompanhamento de reboques
          </h1>
          <p className="mt-2 text-slate-600">
            Informações e situação das solicitações enviadas ao Operacional.
          </p>
        </header>

        {erro && (
          <p
            role="alert"
            className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {erro}
          </p>
        )}

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(310px,0.85fr)_minmax(0,1.45fr)]">
          {/* Lista à esquerda */}
          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold">Reboques solicitados</h2>
              <span className="text-xs text-slate-500">
                {lista.length} registros
              </span>
            </div>
            <label className="relative mb-4 block">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Motorista, tipo, local ou protocolo..."
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </label>

            {carregandoLista ? (
              <p className="flex items-center gap-2 p-5 text-sm text-slate-500">
                <Loader2 size={16} className="animate-spin" /> Carregando
                ocorrências...
              </p>
            ) : filtradas.length === 0 ? (
              <p className="p-6 text-center text-sm text-slate-500">
                Nenhum reboque solicitado.
              </p>
            ) : (
              <div className="space-y-2">
                {filtradas.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelecionadoId(item.id)}
                    className={`w-full rounded-xl border p-3 text-left transition ${
                      selecionadoId === item.id
                        ? "border-blue-400 bg-blue-50"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold">
                          {item.motoristaNome}
                        </p>
                        <p className="mt-1 text-sm">
                          {traduzirTipo(item.tipo)}
                        </p>
                        <p className="mt-1 truncate text-xs text-slate-500">
                          {item.localizacao || "Local não informado"}
                        </p>
                      </div>
                      <ChevronRight
                        size={18}
                        className="mt-1 shrink-0 text-slate-400"
                      />
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs text-slate-500">
                        {formatarDataHora(item.dataHora)}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${estiloStatus(item.status)}`}
                      >
                        {traduzirStatus(item.status)}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Detalhes à direita */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            {carregandoDetalhe ? (
              <p className="flex min-h-48 items-center justify-center gap-2 text-sm text-slate-500">
                <Loader2 size={18} className="animate-spin" /> Carregando
                detalhes...
              </p>
            ) : !detalhe ? (
              <p className="flex min-h-48 items-center justify-center text-center text-sm text-slate-500">
                Selecione um reboque para acompanhar.
              </p>
            ) : (
              <>
                <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
                  <div>
                    <h2 className="text-xl font-bold">
                      Reboque · {detalhe.protocolo}
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Registrada em {formatarDataHora(detalhe.dataHora)}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${estiloStatus(detalhe.status)}`}
                  >
                    {traduzirStatus(detalhe.status)}
                  </span>
                </div>

                {detalhe.tipo==="REBOQUE"&&<PainelChamadoReboque key={detalhe.id} id={detalhe.id} origem="central"/>}
                <h3 className="mb-3 font-bold">Informações da ocorrência</h3>
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  <Campo rotulo="Motorista" valor={detalhe.motoristaNome} />
                  <Campo rotulo="CPF" valor={formatarCpf(detalhe.cpf)} />
                  <Campo rotulo="Telefone" valor={detalhe.telefone} />
                  <Campo rotulo="Veículo" valor={detalhe.veiculo} />
                  <Campo rotulo="Placa" valor={detalhe.placa} />
                  <Campo rotulo="Tipo" valor={traduzirTipo(detalhe.tipo)} />
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <Campo rotulo="Localização" valor={detalhe.localizacao} />
                  <Campo rotulo="Rota" valor={detalhe.rota} />
                </div>
                {detalhe.carga && (
                  <div className="mt-3">
                    <Campo rotulo="Carga" valor={detalhe.carga} />
                  </div>
                )}

                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-sm font-bold">Descrição do motorista</p>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                    {detalhe.descricaoMotorista || "Sem descrição."}
                  </p>
                </div>

                <p className="mt-5 rounded-xl bg-blue-50 p-4 text-sm text-blue-900">Acompanhamento do reboque. O Operacional recebe o encaminhamento da ocorrência e atualiza o andamento. Esta tela atualiza a cada 10 segundos.</p>

                <div className="mt-6 border-t border-slate-200 pt-5">
                  <h3 className="font-bold">Histórico da ocorrência</h3>
                  {!historicoVisivel.length ? (
                    <p className="py-6 text-sm text-slate-500">
                      Nenhum registro no histórico.
                    </p>
                  ) : (
                    <div className="mt-3 overflow-x-auto">
                      <table className="w-full min-w-[440px] text-left text-sm">
                        <thead className="bg-slate-50 text-slate-500">
                          <tr>
                            <th className="p-3">Data e hora</th>
                            <th className="p-3">Atualização</th>
                            <th className="p-3">Observação</th>
                          </tr>
                        </thead>
                        <tbody>
                          {historicoVisivel.map((item) => (
                            <tr
                              key={item.id}
                              className="border-t border-slate-200 align-top"
                            >
                              <td className="p-3 text-slate-600">
                                {formatarDataHora(item.dataHora)}
                              </td>
                              <td className="p-3 font-medium">
                                {item.atualizacao}
                              </td>
                              <td className="p-3 text-slate-600">
                                {item.observacao || "—"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </>
            )}
          </section>
        </div>
      </div>

    </main>
  );
}
