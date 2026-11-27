"use client";
import {API_BASE_URL} from "@/lib/api";
import { mensagemApi } from "@/lib/api";



import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ChevronRight,
  Loader2,
  Search,
  Send,
  ShieldAlert,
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

type StatusOcorrencia = "ABERTA" | "RESOLVIDA" | "CRITICO" | "EM_ANDAMENTO" | "ATENCAO" | "RESOLVIDO";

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
    case "ABERTA": return "Aguardando atendimento";
    case "CRITICO":
      return "Crítico";
    case "EM_ANDAMENTO":
      return "Em andamento";
    case "ATENCAO":
      return "Atenção";
    case "RESOLVIDA":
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
    case "RESOLVIDA":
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

// A Central encaminha a solicitação; o Operacional responde e atualiza o andamento.
export default function OcorrenciasOperacional() {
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

  const [modalAberto, setModalAberto] = useState(false);
  const [mensagemResposta, setMensagemResposta] = useState("");

  const ultimoStatus=useRef<StatusOcorrencia|null>(null);
  const [novoStatus, setNovoStatus] =
    useState<StatusOcorrencia>("EM_ANDAMENTO");

  // ========================================================
  // CARREGAR LISTA
  // ========================================================

  useEffect(() => {
    const controle=new AbortController();let ocupado=false;ultimoStatus.current=null;
    async function carregar(){
      if(ocupado)return;ocupado=true;
      try{
        const token=sessionStorage.getItem("token");if(!token)throw new Error("Sessão expirada. Faça login novamente.");
        const headers={Authorization:`Bearer ${token}`};
        const base=`${API_BASE_URL}/operacional/ocorrencias`;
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
        setOcorrenciaSelecionadaId(atual=>lista.some(o=>o.id===atual)?atual:lista.find(o=>String(o.id)===new URLSearchParams(window.location.search).get("ocorrencia"))?.id??lista[0]?.id??null);
        setDetalhe(existe?selecionada:null);
        if(selecionada&&ultimoStatus.current!==selecionada.status){setNovoStatus(selecionada.status);ultimoStatus.current=selecionada.status;}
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

      const token = sessionStorage.getItem("token");
      if (!token) {
        alert("Sessão expirada. Faça login novamente.");
        return;
      }

      const response = await fetch(
        `${API_BASE_URL}/operacional/ocorrencias/${detalhe.id}/responder`,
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
      console.error("Erro ao responder motorista:", error);
      alert("Não foi possível enviar a resposta.");
    } finally {
      setEnviando(false);
    }
  }

  async function atualizarStatus() {
    if (!detalhe || enviando) return;

    try {
      setEnviando(true);

      const token = sessionStorage.getItem("token");
      if (!token) {
        alert("Sessão expirada. Faça login novamente.");
        return;
      }

      const response = await fetch(
        `${API_BASE_URL}/operacional/ocorrencias/${detalhe.id}/status`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: novoStatus,
          }),
        },
      );

      if (!response.ok) {
        const mensagem = await mensagemApi(response);
        throw new Error(mensagem || "Erro ao atualizar status.");
      }

      await recarregarDetalhe();
    } catch (error) {
      console.error("Erro ao atualizar status:", error);
      alert("Não foi possível atualizar o status.");
    } finally {
      setEnviando(false);
    }
  }

  async function recarregarDetalhe() {
    if (!ocorrenciaSelecionadaId) return;

    const token = sessionStorage.getItem("token");
    if (!token) return;

    const detalheResponse = await fetch(
      `${API_BASE_URL}/operacional/ocorrencias/${ocorrenciaSelecionadaId}`,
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
      setNovoStatus(detalheAtualizado.status);
    }

    const listaResponse = await fetch(
      `${API_BASE_URL}/operacional/ocorrencias`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      },
    );

    if (listaResponse.ok) {
      const listaAtualizada: OcorrenciaResumo[] = await listaResponse.json();
      setOcorrencias(listaAtualizada);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-6 md:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6">
          <Link
            href="/PerfilSetorOper"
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
            Voltar ao Operacional
          </Link>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-slate-950">
            Ocorrências
          </h1>
          <p className="mt-3 max-w-4xl text-base text-slate-600">
            Converse com os motoristas e envie orientações sobre as ocorrências.
          </p>
        </div>

        {erro ? (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {erro}
          </div>
        ) : null}

        <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
          {/* LISTA */}
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5">
              <h2 className="text-xl font-bold text-slate-950">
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
                placeholder="Buscar por motorista, tipo, protocolo ou localização..."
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
                      <div className="flex flex-col gap-3">
                        <div className="min-w-0">
                          <p className="break-words text-base font-bold text-slate-950">
                            {item.motoristaNome}
                          </p>

                          <p className="text-base font-medium text-slate-800">
                            {traduzirTipo(item.tipo)}
                          </p>

                          <p className="mt-1 text-base text-slate-500">
                            {item.localizacao}
                          </p>
                        </div>

                        <div className="flex w-full items-center justify-between gap-3">
                          <div className="text-left">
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
                    <p className="mt-1 text-base text-slate-500">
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

                <div className="mb-6">
                  <h3 className="mb-4 text-xl font-bold text-slate-950">
                    Informações da Ocorrência
                  </h3>

                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    <InfoBox titulo="Motorista" valor={detalhe.motoristaNome} />
                    <InfoBox titulo="CPF" valor={detalhe.cpf} />
                    <InfoBox titulo="Telefone" valor={detalhe.telefone} />
                    <InfoBox
                      titulo="Veículo / Placa"
                      valor={`${detalhe.veiculo ?? "Não informado"}${
                        detalhe.placa ? ` - ${detalhe.placa}` : ""
                      }`}
                    />
                    <InfoBox
                      titulo="Tipo da Ocorrência"
                      valor={traduzirTipo(detalhe.tipo)}
                      destaque={
                        detalhe.status === "CRITICO" ? "text-red-700" : "text-slate-900"
                      }
                    />
                    <InfoBox
                      titulo="Data e Hora"
                      valor={formatarDataHora(detalhe.dataHora)}
                    />
                  </div>

                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <InfoBox titulo="Localização" valor={detalhe.localizacao} />
                    <InfoBox
                      titulo="Rota / Carga"
                      valor={`${detalhe.rota ?? "Não informada"}${
                        detalhe.carga ? ` • Carga: ${detalhe.carga}` : ""
                      }`}
                    />
                  </div>

                  <div className="mt-4 rounded-2xl border border-red-100 bg-red-50 p-4">
                    <p className="mb-2 text-sm font-semibold text-slate-900">
                      Descrição do motorista
                    </p>
                    <p className="text-base leading-7 text-slate-700">
                      {detalhe.descricaoMotorista}
                    </p>
                  </div>
                </div>

                {detalhe.tipo==="REBOQUE"&&<Link href={`/PerfilSetorOper/reboques?ocorrencia=${detalhe.id}`} className="mb-5 inline-block rounded-xl border border-violet-200 bg-violet-50 px-4 py-3 font-semibold text-violet-800">Consultar andamento do reboque →</Link>}
                <div className="mb-6 border-t border-slate-200 pt-6">
                  <h3 className="text-xl font-bold text-slate-950">
                    Ações do Operacional
                  </h3>
                  <p className="mt-1 text-base text-slate-500">
                    Utilize as opções abaixo para acompanhar esta ocorrência.
                  </p>

                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => setModalAberto(true)}
                      className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                    >
                      <UserRound size={18} />
                      Responder Motorista
                    </button>


                  </div>

                  <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-center">
                    <select
                      value={novoStatus}
                      onChange={(event) =>
                        setNovoStatus(event.target.value as StatusOcorrencia)
                      }
                      className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    >
                      <option value="ABERTA">Aguardando atendimento</option>
                      {detalhe.status==="RESOLVIDA"&&<option value="RESOLVIDA">Resolvido</option>}
                      <option value="CRITICO">Crítico</option>
                      <option value="EM_ANDAMENTO">Em andamento</option>
                      <option value="ATENCAO">Atenção</option>
                      <option value="RESOLVIDO">Resolvido</option>
                    </select>

                    <button
                      type="button"
                      onClick={atualizarStatus}
                      disabled={enviando || novoStatus === detalhe.status}
                      className="inline-flex items-center gap-2 rounded-2xl border border-blue-200 bg-white px-5 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 disabled:opacity-60"
                    >
                      <ShieldAlert size={18} />
                      Atualizar Status
                    </button>
                  </div>
                </div>

                <div className="border-t border-slate-200 pt-6">
                  <h3 className="text-xl font-bold text-slate-950">Mensagens e orientações</h3>
                  <p className="mt-2 text-sm text-slate-600">A mensagem inicial está acima. As respostas ficam registradas com data e hora.</p>
                  <div className="mt-4 space-y-3">{detalhe.historico.filter(item=>item.atualizacao==='RESPOSTA').map(item=><article key={item.id} className="rounded-xl border border-blue-100 bg-blue-50 p-4"><p className="text-sm font-semibold text-blue-900">Resposta do Operacional • {formatarDataHora(item.dataHora)}</p><p className="mt-2 whitespace-pre-wrap break-words text-slate-800">{item.observacao||'Mensagem sem conteúdo'}</p></article>)}{!detalhe.historico.some(item=>item.atualizacao==='RESPOSTA')&&<p className="text-sm text-slate-600">Nenhuma resposta enviada ainda.</p>}</div>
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
                <h3 className="text-xl font-bold text-slate-950">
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

// ============================================================
// COMPONENTE AUXILIAR
// ============================================================

type InfoBoxProps = {
  titulo: string;
  valor: string;
  destaque?: string;
};

function InfoBox({ titulo, valor, destaque = "text-slate-900" }: InfoBoxProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <p className="text-sm font-semibold text-slate-500">{titulo}</p>
      <p className={`mt-1 text-base font-medium ${destaque || "text-slate-900"}`}>{valor}</p>
    </div>
  );
}
