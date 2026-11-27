"use client";
import {eventoComMudanca} from "@/lib/historicoAtendimento";
import { mensagemApi } from "@/lib/api";

import { apiUrl } from "@/lib/api";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ChevronRight,
  Loader2,
  Search,
  Send,
  Truck,
  UserRound,
} from "lucide-react";

// ============================================================
// TIPOS
// ============================================================

type TipoOcorrencia =
  | "ACIDENTE"
  | "ROUBO"
  | "ERRO_DE_ROTA"
  | "REBOQUE"
  | "PANE_MECANICA"
  | "OUTROS";

type StatusOcorrencia = "CRITICO" | "EM_ANDAMENTO" | "ATENCAO" | "RESOLVIDO";

type OcorrenciaResumo = {
  id: number;
  protocolo: string;
  motoristaNome: string;
  tipo: TipoOcorrencia;
  localizacao: string;
  dataHora: string;
  status: StatusOcorrencia;
};

type HistoricoOcorrencia = {
  id: number;
  dataHora: string;
  atualizacao: string;
  observacao?: string | null;
};

type OcorrenciaDetalhe = {
  id: number;
  protocolo: string;
  motoristaNome: string;
  cpf: string;
  telefone: string;
  veiculo?: string | null;
  placa?: string | null;
  tipo: TipoOcorrencia;
  dataHora: string;
  localizacao: string;
  rota?: string | null;
  carga?: string | null;
  descricaoMotorista: string;
  status: StatusOcorrencia;
  historico: HistoricoOcorrencia[];
  encaminhadaOperacional?: boolean;
};

// ============================================================
// FUNÇÕES AUXILIARES
// ============================================================

function traduzirTipo(tipo: TipoOcorrencia) {
  switch (tipo) {
    case "ACIDENTE":
      return "Acidente";
    case "ROUBO":
      return "Roubo";
    case "ERRO_DE_ROTA":
      return "Erro de Rota";
    case "REBOQUE":
      return "Reboque";
    case "PANE_MECANICA":
      return "Pane Mecânica";
    case "OUTROS":
      return "Outros";
    default:
      return tipo;
  }
}

function traduzirStatus(status: StatusOcorrencia) {
  switch (status) {
    case "CRITICO":
      return "Crítico";
    case "EM_ANDAMENTO":
      return "Em andamento";
    case "ATENCAO":
      return "Atenção";
    case "RESOLVIDO":
      return "Resolvido";
    default:
      return status;
  }
}

function classesStatus(status: StatusOcorrencia) {
  switch (status) {
    case "CRITICO":
      return "bg-red-100 text-red-700";
    case "EM_ANDAMENTO":
      return "bg-blue-100 text-blue-700";
    case "ATENCAO":
      return "bg-amber-100 text-amber-700";
    case "RESOLVIDO":
      return "bg-emerald-100 text-emerald-700";
    default:
      return "bg-slate-100 text-slate-700";
  }
}

function formatarDataHora(data?: string | null) {
  if (!data) return "Não informado";

  const texto = data.replace("T", " ");
  const [dataParte, horaParte] = texto.split(" ");

  if (!dataParte) return data;

  const partes = dataParte.split("-");
  if (partes.length !== 3) return data;

  const dataFormatada = `${partes[2]}/${partes[1]}/${partes[0]}`;
  const hora = horaParte?.substring(0, 5);

  return hora ? `${dataFormatada} às ${hora}` : dataFormatada;
}

function formatarDataCurta(data?: string | null) {
  if (!data) return "";

  const texto = data.replace("T", " ");
  const [dataParte, horaParte] = texto.split(" ");

  if (!dataParte) return data;

  const partes = dataParte.split("-");
  if (partes.length !== 3) return data;

  const dataFormatada = `${partes[2]}/${partes[1]}/${partes[0]}`;
  const hora = horaParte?.substring(0, 5);

  return hora ? `${dataFormatada} ${hora}` : dataFormatada;
}

// ============================================================
// COMPONENTE
// ============================================================

export default function CentralOcorrencia() {
  const [busca, setBusca] = useState("");
  const [ocorrencias, setOcorrencias] = useState<OcorrenciaResumo[]>([]);
  const [ocorrenciaSelecionadaId, setOcorrenciaSelecionadaId] = useState<
    number | null
  >(null);
  const [detalhe, setDetalhe] = useState<OcorrenciaDetalhe | null>(null);

  const [carregandoLista, setCarregandoLista] = useState(true);
  const [carregandoDetalhe, setCarregandoDetalhe] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [erroAcao, setErroAcao] = useState("");

  const [modalAberto, setModalAberto] = useState(false);
  const [mensagemResposta, setMensagemResposta] = useState("");


  // ========================================================
  // CARREGAR LISTA
  // ========================================================

  useEffect(() => {
    const controle=new AbortController();let ocupado=false;
    async function carregar(){
      if(ocupado)return;ocupado=true;
      try{
        const token=sessionStorage.getItem("token");if(!token)throw new Error("Sessão expirada. Faça login novamente.");
        const headers={Authorization:`Bearer ${token}`};
        const base=apiUrl("/api/central/ocorrencias");
        const consultar=async<T,>(url:string):Promise<T>=>{
          const r=await fetch(url,{headers,cache:"no-store",signal:controle.signal});
          if(!r.ok)throw new Error(await mensagemApi(r));return r.json();
        };
        const [lista,selecionada]=await Promise.all([
          consultar<OcorrenciaResumo[]>(base),
          ocorrenciaSelecionadaId==null?Promise.resolve(null):consultar<OcorrenciaDetalhe>(`${base}/${ocorrenciaSelecionadaId}`)
        ]);
        if(controle.signal.aborted)return;
        setOcorrencias(lista);setErro("");
        const existe=lista.some(o=>o.id===ocorrenciaSelecionadaId);
        setOcorrenciaSelecionadaId(atual=>lista.some(o=>o.id===atual)?atual:lista[0]?.id??null);
        setDetalhe(existe?selecionada:null);

      }catch(e){if(!controle.signal.aborted)setErro(e instanceof Error?e.message:"Não foi possível atualizar as ocorrências.");}
      finally{ocupado=false;if(!controle.signal.aborted){setCarregandoLista(false);setCarregandoDetalhe(false);}}
    }
    void carregar();const timer=window.setInterval(()=>void carregar(),10000);const foco=()=>void carregar();window.addEventListener("focus",foco);
    return()=>{controle.abort();window.clearInterval(timer);window.removeEventListener("focus",foco);};
  },[ocorrenciaSelecionadaId]);

  // ========================================================
  // FILTRO LOCAL
  // ========================================================

  const ocorrenciasFiltradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();

    if (!termo) return ocorrencias;

    return ocorrencias.filter((item) => {
      return (
        item.motoristaNome.toLowerCase().includes(termo) ||
        traduzirTipo(item.tipo).toLowerCase().includes(termo) ||
        item.localizacao.toLowerCase().includes(termo) ||
        item.protocolo.toLowerCase().includes(termo)
      );
    });
  }, [busca, ocorrencias]);

  // ========================================================
  // AÇÕES
  // ========================================================

  async function responderMotorista() {
    if (!detalhe || !mensagemResposta.trim()) return;

    try {
      setEnviando(true);
      setErroAcao("");

      const token = sessionStorage.getItem("token");
      if (!token) {
        alert("Sessão expirada. Faça login novamente.");
        return;
      }

      const response = await fetch(
        apiUrl(`/api/central/ocorrencias/${detalhe.id}/responder`),
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            mensagem: mensagemResposta.trim(),
          }),
        },
      );

      if (!response.ok) {
        const mensagem = await mensagemApi(response);
        throw new Error(mensagem || "Erro ao responder motorista.");
      }

      setMensagemResposta("");
      setModalAberto(false);
      await recarregarDetalhe();
    } catch (error) {
      setErroAcao(error instanceof Error ? error.message : "Não foi possível enviar a resposta.");
    } finally {
      setEnviando(false);
    }
  }

  async function encaminharReboque() {
    if (!detalhe || enviando || detalhe.encaminhadaOperacional) return;

    try {
      setEnviando(true);
      setErroAcao("");

      const token = sessionStorage.getItem("token");
      if (!token) {
        alert("Sessão expirada. Faça login novamente.");
        return;
      }

      const response = await fetch(
        apiUrl(`/api/central/ocorrencias/${detalhe.id}/encaminhar-reboque`),
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        const mensagem = await mensagemApi(response);
        throw new Error(mensagem || "Erro ao encaminhar ao reboque.");
      }

      await recarregarDetalhe();
    } catch (error) {
      setErroAcao(error instanceof Error ? error.message : "Não foi possível encaminhar ao reboque.");
    } finally {
      setEnviando(false);
    }
  }

  async function recarregarDetalhe() {
    if (!ocorrenciaSelecionadaId) return;

    const token = sessionStorage.getItem("token");
    if (!token) return;

    const detalheResponse = await fetch(
      apiUrl(`/api/central/ocorrencias/${ocorrenciaSelecionadaId}`),
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      },
    );

    if (detalheResponse.ok) {
      const detalheAtualizado: OcorrenciaDetalhe = await detalheResponse.json();
      setDetalhe(detalheAtualizado);
    }

    const listaResponse = await fetch(apiUrl("/api/central/ocorrencias"), {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (listaResponse.ok) {
      const listaAtualizada: OcorrenciaResumo[] = await listaResponse.json();
      setOcorrencias(listaAtualizada);
    }
  }

  const historicoVisivel=detalhe?.historico.filter(e => e.atualizacao === "RESPOSTA" && eventoComMudanca(e))??[];

  return (
    <main className="min-h-screen bg-slate-100 px-6 py-6 md:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6">
          <Link
            href="/PerfilSetorCen"
            className="
                            inline-flex items-center gap-2
                            rounded-xl border border-gray-200
                            bg-white px-5 py-3
                            text-sm font-semibold text-gray-700
                            shadow-sm transition-all duration-200
                            hover:border-blue-300
                            hover:bg-blue-50
                            hover:text-blue-600
                            hover:shadow-md
                        "
          >
            <ArrowLeft size={18} />
            Voltar à Central
          </Link>
        </div>

        <div className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight text-slate-950">
            Ocorrências
          </h1>
          <p className="mt-3 max-w-4xl text-lg text-slate-600">
            Acompanhe as ocorrências enviadas pelos motoristas.
          </p>
        </div>

        {erro ? (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {erro}
          </div>
        ) : null}

        <div className="grid gap-6 xl:grid-cols-[420px_minmax(0,1fr)]">
          {/* LISTA */}
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5">
              <h2 className="text-2xl font-bold text-slate-950">
                Lista de Ocorrências
              </h2>
            </div>

            <div className="relative mb-5">
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <input
                type="text"
                value={busca}
                onChange={(event) => setBusca(event.target.value)}
                placeholder="Buscar por motorista, tipo, placa ou localização..."
                className="w-full rounded-2xl border border-slate-200 bg-white py-4 pl-12 pr-4 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="space-y-2">
              {carregandoLista ? (
                <div className="flex items-center gap-3 rounded-2xl border border-slate-200 px-4 py-5 text-sm text-slate-500">
                  <Loader2 size={18} className="animate-spin" />
                  Carregando ocorrências...
                </div>
              ) : ocorrenciasFiltradas.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 px-4 py-10 text-center text-sm text-slate-500">
                  Nenhuma ocorrência encontrada.
                </div>
              ) : (
                ocorrenciasFiltradas.map((item) => {
                  const selecionado = item.id === ocorrenciaSelecionadaId;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setOcorrenciaSelecionadaId(item.id)}
                      className={`w-full rounded-3xl border px-4 py-4 text-left transition ${
                        selecionado
                          ? "border-blue-200 bg-blue-50"
                          : "border-white bg-white hover:border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-xl font-bold text-slate-950">
                            {item.motoristaNome}
                          </p>

                          <p className="text-lg font-medium text-slate-800">
                            {traduzirTipo(item.tipo)}
                          </p>

                          <p className="mt-1 text-base text-slate-500">
                            {item.localizacao}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-3">
                          <div className="text-right">
                            <p className="text-sm text-slate-500">
                              {formatarDataCurta(item.dataHora)}
                            </p>

                            <span
                              className={`mt-2 inline-flex rounded-full px-3 py-1 text-sm font-semibold ${classesStatus(
                                item.status,
                              )}`}
                            >
                              {traduzirStatus(item.status)}
                            </span>
                          </div>

                          <ChevronRight size={20} className="text-slate-400" />
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </section>

          {/* DETALHE */}
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            {carregandoDetalhe ? (
              <div className="flex min-h-[500px] items-center justify-center gap-3 text-slate-500">
                <Loader2 size={20} className="animate-spin" />
                Carregando ocorrência...
              </div>
            ) : !detalhe ? (
              <div className="flex min-h-[500px] items-center justify-center text-center text-slate-500">
                Selecione uma ocorrência para visualizar os detalhes.
              </div>
            ) : (
              <>
                <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="text-3xl font-bold text-slate-950">
                      Ocorrência #{detalhe.protocolo}
                    </h2>
                    <p className="mt-1 text-lg text-slate-500">
                      Registrada em {formatarDataHora(detalhe.dataHora)}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-4 py-2 text-base font-semibold ${classesStatus(
                      detalhe.status,
                    )}`}
                  >
                    {traduzirStatus(detalhe.status)}
                  </span>
                </div>

                <section className="mb-6 rounded-2xl bg-blue-50 p-4">
                  <h3 className="text-sm font-bold">Mensagem do motorista</h3>
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6">{detalhe.descricaoMotorista}</p>
                </section>

                <div className="mb-6 border-t border-slate-200 pt-6">
                  <h3 className="text-2xl font-bold text-slate-950">
                    Ações da Central
                  </h3>
                  <p className="mt-1 text-base text-slate-500">
                    Utilize as opções abaixo para acompanhar esta ocorrência.
                  </p>

                  {erroAcao && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">{erroAcao}</p>}
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => setModalAberto(true)}
                      className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                    >
                      <UserRound size={18} />
                      Responder Motorista
                    </button>

                    <button
                      type="button"
                      onClick={encaminharReboque}
                      disabled={enviando || detalhe.encaminhadaOperacional}
                      className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
                    >
                      <Truck size={18} />
                      {detalhe.encaminhadaOperacional ? "Reboque encaminhado ao Operacional" : "Solicitar reboque ao Operacional"}
                    </button>
                  </div>


                </div>

                <div className="border-t border-slate-200 pt-6">
                  <h3 className="text-2xl font-bold text-slate-950">
                    Mensagens da ocorrência
                  </h3>
                  <p className="mt-1 text-base text-slate-500">
                    Consulte as respostas enviadas ao motorista com data e hora.
                  </p>

                  <div className="mt-4 overflow-x-auto">
                    <table className="min-w-full overflow-hidden rounded-2xl border border-slate-200">
                      <thead className="bg-slate-50 text-left">
                        <tr>
                          <th className="px-4 py-4 text-sm font-semibold text-slate-600">
                            Data e Hora
                          </th>
                          <th className="px-4 py-4 text-sm font-semibold text-slate-600">
                            Atualização
                          </th>
                          <th className="px-4 py-4 text-sm font-semibold text-slate-600">
                            Observação
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {historicoVisivel.length === 0 ? (
                          <tr>
                            <td
                              colSpan={3}
                              className="px-4 py-10 text-center text-sm text-slate-500"
                            >
                              Nenhum histórico registrado.
                            </td>
                          </tr>
                        ) : (
                          historicoVisivel.map((item) => (
                            <tr
                              key={item.id}
                              className="border-t border-slate-200"
                            >
                              <td className="px-4 py-4 text-base text-slate-700">
                                {formatarDataHora(item.dataHora)}
                              </td>
                              <td className="px-4 py-4 text-base font-medium text-slate-900">
                                {item.atualizacao}
                              </td>
                              <td className="px-4 py-4 text-base text-slate-700">
                                {item.observacao || "-"}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </section>
        </div>
      </div>

      {/* MODAL RESPOSTA */}
      {modalAberto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center gap-3">
              <div className="rounded-full bg-blue-100 p-3 text-blue-700">
                <AlertTriangle size={22} />
              </div>

              <div>
                <h3 className="text-2xl font-bold text-slate-950">
                  Responder Motorista
                </h3>
                <p className="text-sm text-slate-500">
                  Envie uma orientação ao motorista.
                </p>
              </div>
            </div>

            <textarea
              value={mensagemResposta}
              onChange={(event) => setMensagemResposta(event.target.value)}
              placeholder="Digite a mensagem para o motorista..."
              rows={6}
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-base text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            />

            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setModalAberto(false);
                  setMensagemResposta("");
                }}
                className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={responderMotorista}
                disabled={enviando || !mensagemResposta.trim()}
                className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {enviando ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Send size={18} />
                )}
                Enviar resposta
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

