"use client";

import { apiUrl } from "@/lib/api";
import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ChevronRight,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  Search,
  Send,
  UserRound,
  X,
} from "lucide-react";

// =========================================================
// DADOS REAIS - CONTRATO DOS ENDPOINTS DA CENTRAL
// OBS: Os endpoints /api/central/... serão criados no backend.
// Todas as solicitações originais dos motoristas permanecem visíveis nesta lista.
// Ocorrências são encaminhadas exclusivamente à aba Ocorrências.
// =========================================================

type AtendimentoResumo = {
  id: number;
  motoristaId: number;
  motoristaNome: string;
  motoristaCpf: string;
  assunto: string;
  criadoEm: string;
  tipo: string; // Ex.: DUVIDA; OCORRENCIA é encaminhada à outra aba
  status: "EM_ANDAMENTO" | "RESPONDIDO" | "FINALIZADO";
};

type AtendimentoDetalhe = AtendimentoResumo & {
  motoristaTelefone: string | null;
  motoristaEmail: string | null;
  descricao: string;
  respostaCentral?: string | null;
};

const API = apiUrl("/api/central/motoristas/atendimentos");

function formatarData(data?: string | null) {
  if (!data) return "Não informado";
  const momento = new Date(data);
  if (Number.isNaN(momento.getTime())) return data;
  return momento.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function iniciais(nome: string) {
  const partes = nome.trim().split(/\s+/);
  return partes.length > 1
    ? `${partes[0][0]}${partes[1][0]}`.toUpperCase()
    : (partes[0] || "MT").slice(0, 2).toUpperCase();
}

async function consultarApi<T>(
  url: string,
  token: string,
  signal?: AbortSignal,
): Promise<T> {
  const resposta = await fetch(url, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
    signal,
  });

  if (resposta.status === 401)
    throw new Error("Sessão expirada. Faça login novamente.");
  if (resposta.status === 403)
    throw new Error("Seu usuário não tem permissão de acesso à Central.");
  if (!resposta.ok)
    throw new Error(`Falha ao consultar a Central (HTTP ${resposta.status}).`);
  return (await resposta.json()) as T;
}

export default function CentralMotorista() {
  const [atendimentos, setAtendimentos] = useState<AtendimentoResumo[]>([]);
  const [selecionadoId, setSelecionadoId] = useState<number | null>(null);
  const [detalhe, setDetalhe] = useState<AtendimentoDetalhe | null>(null);
  const [busca, setBusca] = useState("");
  const [modalAberto, setModalAberto] = useState(false);
  const [resposta, setResposta] = useState("");
  const [carregandoLista, setCarregandoLista] = useState(true);
  const [carregandoDetalhe, setCarregandoDetalhe] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erroLista, setErroLista] = useState("");
  const [erroDetalhe, setErroDetalhe] = useState("");
  const [erroResposta, setErroResposta] = useState("");
  const [sucesso, setSucesso] = useState("");

  // Carrega somente atendimentos enviados por MOTORISTAS (não todos os cadastros).
  useEffect(() => {
    let cancelado = false;
    let limpar: void | (() => void);
    queueMicrotask(() => {
      if (cancelado) return;
      limpar = (() => {
        const controle = new AbortController();
        let executando=false;
        async function carregar() {
          if(executando)return;executando=true;
          const token = sessionStorage.getItem("token");
          if (!token) {
            setErroLista("Token não encontrado. Faça login na Central.");
            setCarregandoLista(false);
            return;
          }
          try {
            setErroLista("");
            const dados = await consultarApi<AtendimentoResumo[]>(
              API,
              token,
              controle.signal,
            );
            if(controle.signal.aborted)return;
            setAtendimentos(dados);
            setSelecionadoId(atual=>dados.some(item=>item.id===atual)?atual:dados[0]?.id??null);
          } catch (e) {
            if (!controle.signal.aborted) {
              setErroLista(
                e instanceof Error
                  ? e.message
                  : "Não foi possível carregar mensagens.",
              );
            }
          } finally {
            executando=false;
            if (!controle.signal.aborted) setCarregandoLista(false);
          }
        }
        void carregar();
        const timer=window.setInterval(()=>void carregar(),10000);
        const aoFocar=()=>void carregar();window.addEventListener("focus",aoFocar);
        return () => {controle.abort();window.clearInterval(timer);window.removeEventListener("focus",aoFocar);};
      })();
    });
    return () => {
      cancelado = true;
      limpar?.();
    };
  }, []);

  // Exibe os dados do atendimento que foi clicado.
  useEffect(() => {
    let cancelado = false;
    let limpar: void | (() => void);
    queueMicrotask(() => {
      if (cancelado) return;
      limpar = (() => {
        setDetalhe(null);
        setErroDetalhe("");
        setSucesso("");
        if (selecionadoId === null) return;

        const controle = new AbortController();
        async function carregarDetalhe() {
          const token = sessionStorage.getItem("token");
          if (!token) {
            setErroDetalhe("Token não encontrado. Faça login na Central.");
            return;
          }
          try {
            setCarregandoDetalhe(true);
            const dados = await consultarApi<AtendimentoDetalhe>(
              `${API}/${selecionadoId}`,
              token,
              controle.signal,
            );
            if (!controle.signal.aborted) {
              setDetalhe(dados);
            }
          } catch (e) {
            if (!controle.signal.aborted) {
              setErroDetalhe(
                e instanceof Error
                  ? e.message
                  : "Falha ao carregar atendimento.",
              );
            }
          } finally {
            if (!controle.signal.aborted) setCarregandoDetalhe(false);
          }
        }
        void carregarDetalhe();
        return () => controle.abort();
      })();
    });
    return () => {
      cancelado = true;
      limpar?.();
    };
  }, [selecionadoId]);

  useEffect(() => {
    let cancelado = false;
    let limpar: void | (() => void);
    queueMicrotask(() => {
      if (cancelado) return;
      limpar = (() => {
        if (!modalAberto) return;
        function aoTeclar(event: KeyboardEvent) {
          if (event.key === "Escape" && !enviando) setModalAberto(false);
        }
        window.addEventListener("keydown", aoTeclar);
        return () => window.removeEventListener("keydown", aoTeclar);
      })();
    });
    return () => {
      cancelado = true;
      limpar?.();
    };
  }, [modalAberto, enviando]);

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase("pt-BR");
    const numeros = busca.replace(/\D/g, "");
    if (!termo) return atendimentos;
    return atendimentos.filter(
      (item) =>
        item.motoristaNome.toLocaleLowerCase("pt-BR").includes(termo) ||
        item.assunto.toLocaleLowerCase("pt-BR").includes(termo) ||
        (numeros.length > 0 &&
          (item.motoristaCpf || "").replace(/\D/g, "").includes(numeros)),
    );
  }, [busca, atendimentos]);

  useEffect(()=>{
    if(selecionadoId==null)return;
    const c=new AbortController();let ocupado=false;
    async function atualizar(){if(ocupado)return;ocupado=true;try{
      const token=sessionStorage.getItem("token");if(!token)return;
      const d=await consultarApi<AtendimentoDetalhe>(`${API}/${selecionadoId}`,token,c.signal);
      if(!c.signal.aborted){setDetalhe(d);setErroDetalhe("");}
    }catch(e){if(!c.signal.aborted)setErroDetalhe(e instanceof Error?e.message:"Falha ao atualizar.");}finally{ocupado=false;}}
    const timer=window.setInterval(()=>void atualizar(),10000);const foco=()=>void atualizar();window.addEventListener("focus",foco);
    return()=>{c.abort();clearInterval(timer);window.removeEventListener("focus",foco);};
  },[selecionadoId]);

  function abrirMensagem() {
    if (!detalhe) return;
    setResposta("");
    setErroResposta("");
    setModalAberto(true);
  }

  async function enviarResposta(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!detalhe || enviando) return;
    if (!resposta.trim()) {
      setErroResposta("Digite a resposta antes de enviar.");
      return;
    }
    const token = sessionStorage.getItem("token");
    if (!token) {
      setErroResposta("Token não encontrado. Faça login na Central.");
      return;
    }

    try {
      setEnviando(true);
      setErroResposta("");
      const id = detalhe.id;
      const resultado = await fetch(`${API}/${id}/respostas`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ mensagem: resposta.trim() }),
      });
      if (resultado.status === 401 || resultado.status === 403) {
        throw new Error("Sessão inválida ou permissão insuficiente.");
      }
      if (!resultado.ok) {
        throw new Error(
          `Não foi possível enviar a resposta (HTTP ${resultado.status}).`,
        );
      }

      // Atualiza a interface somente após o backend confirmar a gravação.
      const [listaNova, detalheNovo] = await Promise.all([
        consultarApi<AtendimentoResumo[]>(API, token),
        consultarApi<AtendimentoDetalhe>(`${API}/${id}`, token),
      ]);
      setAtendimentos(listaNova);
      setDetalhe(detalheNovo);
      setSucesso("Resposta enviada e registrada com sucesso.");
      setModalAberto(false);
      setResposta("");
    } catch (e) {
      setErroResposta(
        e instanceof Error ? e.message : "Erro ao enviar resposta.",
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-6 text-slate-950 md:px-8">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/PerfilSetorCen"
          className="mb-6 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600"
        >
          <ArrowLeft size={18} /> Voltar à Central
        </Link>

        <div className="mb-7">
          <h1 className="text-3xl font-bold md:text-4xl">Motoristas</h1>
          <p className="mt-2 text-slate-500">
            Motoristas que enviaram mensagem para a Central.
          </p>
        </div>

        {sucesso && (
          <p
            role="status"
            className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700"
          >
            {sucesso}
          </p>
        )}

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(320px,0.95fr)_minmax(0,1.05fr)]">
          {/* LISTA DE MENSAGENS, NÃO LISTA DE TODOS OS MOTORISTAS */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-lg font-bold">Mensagens de Motoristas</h2><p className="mb-4 text-xs text-slate-500">Todas as solicitações originais. Atualização automática a cada 10 segundos.</p>
            <div className="relative mb-4">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={busca}
                onChange={(event) => setBusca(event.target.value)}
                placeholder="Buscar por nome, CPF ou assunto..."
                className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {erroLista && (
              <p
                role="alert"
                className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
              >
                {erroLista}
              </p>
            )}
            {carregandoLista ? (
              <p className="flex items-center gap-2 py-8 text-sm text-slate-500">
                <Loader2 className="animate-spin" size={17} /> Carregando
                mensagens...
              </p>
            ) : !erroLista && filtrados.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                Nenhuma mensagem de motorista encontrada.
              </p>
            ) : (
              <div className="space-y-2">
                {filtrados.map((atendimento) => (
                  <button
                    key={atendimento.id}
                    type="button"
                    onClick={() => setSelecionadoId(atendimento.id)}
                    className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
                      selecionadoId === atendimento.id
                        ? "border-blue-400 bg-blue-50"
                        : "border-slate-100 hover:bg-slate-50"
                    }`}
                  >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                      {iniciais(atendimento.motoristaNome)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">
                        {atendimento.motoristaNome}
                      </span>
                      <span className="block truncate text-xs text-slate-500">
                        {atendimento.assunto}
                      </span>
                    </span>
                    <span className="hidden shrink-0 text-xs text-slate-500 sm:block">
                      {formatarData(atendimento.criadoEm)}
                    </span>
                    <ChevronRight
                      size={18}
                      className="shrink-0 text-blue-600"
                    />
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* DADOS ESSENCIAIS DO MOTORISTA SELECIONADO */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            {carregandoDetalhe ? (
              <p className="flex items-center gap-2 py-12 text-sm text-slate-500">
                <Loader2 className="animate-spin" size={18} /> Carregando
                dados...
              </p>
            ) : erroDetalhe ? (
              <p
                role="alert"
                className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
              >
                {erroDetalhe}
              </p>
            ) : !detalhe ? (
              <p className="py-12 text-center text-sm text-slate-500">
                Selecione uma mensagem para visualizar o motorista.
              </p>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
                  <div className="flex items-center gap-4">
                    <span className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-xl font-bold text-blue-700">
                      {iniciais(detalhe.motoristaNome)}
                    </span>
                    <h2 className="text-2xl font-bold">
                      {detalhe.motoristaNome}
                    </h2>
                  </div>
                  <div className="text-sm text-slate-500">
                    <span className="block">Último contato selecionado</span>
                    <span className="font-medium text-slate-800">
                      {formatarData(detalhe.criadoEm)}
                    </span>
                  </div>
                </div>

                <div className="space-y-5 py-5">
                  <Info
                    icone={<UserRound size={19} />}
                    titulo="CPF"
                    valor={detalhe.motoristaCpf || "Não informado"}
                  />
                  <Info
                    icone={<Phone size={19} />}
                    titulo="Telefone"
                    valor={detalhe.motoristaTelefone || "Não informado"}
                  />
                  <Info
                    icone={<Mail size={19} />}
                    titulo="E-mail"
                    valor={detalhe.motoristaEmail || "Não informado"}
                  />
                </div>

                <div className="border-t border-slate-100 py-5">
                  <Info
                    icone={<MessageSquare size={19} />}
                    titulo="Assunto da mensagem"
                    valor={detalhe.assunto}
                  />
                </div>

                <button
                  type="button"
                  onClick={abrirMensagem}
                  className="flex w-full items-center gap-3 rounded-xl border border-blue-300 bg-blue-50 p-4 text-left transition hover:bg-blue-100"
                >
                  <span className="rounded-full bg-blue-100 p-3 text-blue-700">
                    <MessageSquare size={19} />
                  </span>
                  <span className="flex-1">
                    <span className="block font-semibold text-blue-700">
                      Mensagem recebida
                    </span>
                    <span className="block text-sm text-slate-500">
                      Clique para ler a mensagem e responder.
                    </span>
                  </span>
                  <ChevronRight size={20} className="text-blue-600" />
                </button>
              </>
            )}
          </section>
        </div>
      </div>

      {/* POPUP: LEITURA E RESPOSTA, SEM CHAT NESTA PÁGINA */}
      {modalAberto && detalhe && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 px-4 py-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !enviando)
              setModalAberto(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="responder-motorista-titulo"
            className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="mb-5 flex items-center justify-between gap-3">
              <h2
                id="responder-motorista-titulo"
                className="text-2xl font-bold"
              >
                Responder motorista
              </h2>
              <button
                type="button"
                aria-label="Fechar janela"
                disabled={enviando}
                onClick={() => setModalAberto(false)}
                className="rounded-lg p-2 hover:bg-slate-100 disabled:opacity-50"
              >
                <X size={21} />
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold">{detalhe.motoristaNome}</span>
                <span className="text-xs text-slate-500">
                  {formatarData(detalhe.criadoEm)}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-500">{detalhe.assunto}</p>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-800">
                {detalhe.descricao}
              </p>
              {detalhe.respostaCentral && (
                <div className="mt-4 border-t border-slate-200 pt-3">
                  <p className="text-xs font-semibold text-blue-700">
                    Última resposta da equipe
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">
                    {detalhe.respostaCentral}
                  </p>
                </div>
              )}
            </div>

            <form onSubmit={enviarResposta} className="mt-5">
              <label
                htmlFor="central-resposta"
                className="mb-2 block text-sm font-semibold"
              >
                Sua resposta
              </label>
              <textarea
                id="central-resposta"
                rows={5}
                maxLength={2000}
                value={resposta}
                onChange={(event) => setResposta(event.target.value)}
                placeholder="Digite sua resposta para o motorista..."
                className="w-full resize-y rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                required
              />
              {erroResposta && (
                <p
                  role="alert"
                  className="mt-2 rounded-lg bg-red-50 p-2 text-sm text-red-700"
                >
                  {erroResposta}
                </p>
              )}
              <div className="mt-4 flex justify-end gap-3">
                <button
                  type="button"
                  disabled={enviando}
                  onClick={() => setModalAberto(false)}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={enviando || !resposta.trim()}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {enviando ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Send size={18} />
                  )}
                  {enviando ? "Enviando..." : "Enviar resposta"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

function Info({
  icone,
  titulo,
  valor,
}: {
  icone: React.ReactNode;
  titulo: string;
  valor: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-700">
        {icone}
      </span>
      <div className="min-w-0">
        <p className="text-sm text-slate-500">{titulo}</p>
        <p className="break-words font-medium text-slate-900">{valor}</p>
      </div>
    </div>
  );
}
