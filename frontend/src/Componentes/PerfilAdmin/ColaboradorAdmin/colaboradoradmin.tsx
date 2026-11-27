"use client";
import {apiUrl} from "@/lib/api";
import { mensagemApi } from "@/lib/api";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  BriefcaseBusiness,
  CircleOff,
  Clock3,
  FileText,
  MessageSquareText,
  Search,
  ShieldCheck,
  Trash2,
  UserRound,
  UsersRound,
} from "lucide-react";

type ColaboradorBackend = {
  id: number;
  usuarioId: number;
  nome: string;
  email: string;
  nomeSetor: string;
  cargo: string;
  nivelAcesso: number;
  ativo: boolean;
  bloqueado: boolean;
  dataAdmissao: string | null;
};
function resumirColaborador(c: ColaboradorBackend): ColaboradorResumo {
  return {
    id: c.id,
    nome: c.nome,
    matricula: String(c.usuarioId),
    cargo: c.cargo,
    setor: c.nomeSetor,
    status: !c.ativo ? "INATIVO" : c.bloqueado ? "AFASTADO" : "ATIVO",
  };
}
function detalharColaborador(c: ColaboradorBackend): ColaboradorDetalhe {
  return {
    ...resumirColaborador(c),
    cpf: "",
    email: c.email,
    telefone: "",
    dataAdmissao: c.dataAdmissao || "",
    documentoNome: null,
    documentoTamanho: null,
    observacoesInternas: null,
  };
}
/* ============================================================
   TIPOS
============================================================ */

type StatusColaborador = "ATIVO" | "AFASTADO" | "INATIVO";

type ColaboradorResumo = {
  id: number;
  nome: string;
  matricula: string;
  cargo: string;
  setor: string;
  status: StatusColaborador;
};

type ColaboradorDetalhe = {
  id: number;
  nome: string;
  matricula: string;
  cargo: string;
  setor: string;
  status: StatusColaborador;
  cpf: string;
  email: string;
  telefone: string;
  dataAdmissao: string;
  documentoNome?: string | null;
  documentoTamanho?: string | null;
  observacoesInternas?: string | null;
};

type IndicadoresColaborador = {
  total: number;
  ativos: number;
  afastados: number;
  inativos: number;
};

/* ============================================================
   FUNÇÕES AUXILIARES
============================================================ */

function traduzirStatus(status: StatusColaborador) {
  switch (status) {
    case "ATIVO":
      return "Ativo";
    case "AFASTADO":
      return "Afastado";
    case "INATIVO":
      return "Inativo";
    default:
      return status;
  }
}

function classesStatus(status: StatusColaborador) {
  switch (status) {
    case "ATIVO":
      return "bg-green-100 text-green-700";
    case "AFASTADO":
      return "bg-orange-100 text-orange-700";
    case "INATIVO":
      return "bg-red-100 text-red-700";
    default:
      return "bg-slate-100 text-slate-700";
  }
}

function formatarData(data?: string | null) {
  if (!data) return "Não informado";

  const texto = data.replace("T", " ");
  const [dataParte] = texto.split(" ");
  if (!dataParte) return data;

  const partes = dataParte.split("-");
  if (partes.length !== 3) return data;

  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function mascararCpf(cpf?: string | null) {
  if (!cpf) return "Não informado";
  const numeros = cpf.replace(/\D/g, "");
  if (numeros.length !== 11) return cpf;

  return `***.${numeros.slice(3, 6)}.${numeros.slice(6, 9)}-**`;
}

function obterIniciais(nome?: string | null) {
  if (!nome) return "--";

  const partes = nome.trim().split(" ").filter(Boolean);
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();

  return `${partes[0][0] ?? ""}${partes[1][0] ?? ""}`.toUpperCase();
}

/* ============================================================
   COMPONENTE
============================================================ */

export default function ColaboradoresAdmin() {
  const API_BASE = apiUrl("/adm/colaboradores");

  const [pagina, setPagina] = useState(1);
  const [busca, setBusca] = useState("");
  const [filtroSetor, setFiltroSetor] = useState("TODOS");
  const [filtroStatus, setFiltroStatus] = useState("TODOS");

  const [dadosBackend, setDadosBackend] = useState<ColaboradorBackend[]>([]);
  const [salvando, setSalvando] = useState(false);
  const [lista, setLista] = useState<ColaboradorResumo[]>([]);
  const [selecionadoId, setSelecionadoId] = useState<number | null>(null);
  const [detalhe, setDetalhe] = useState<ColaboradorDetalhe | null>(null);
  const [indicadores, setIndicadores] = useState<IndicadoresColaborador>({
    total: 0,
    ativos: 0,
    afastados: 0,
    inativos: 0,
  });

  const [carregandoLista, setCarregandoLista] = useState(true);
  const [carregandoDetalhe, setCarregandoDetalhe] = useState(false);
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");

  /* ========================================================
       CARREGAR LISTA
    ======================================================== */

  useEffect(() => {
    async function carregarLista() {
      try {
        setCarregandoLista(true);
        setErro("");
        setMensagem("");

        const token = sessionStorage.getItem("token");

        if (!token) {
          setErro("Token não encontrado. Faça login no Administrador.");
          return;
        }

        if (!API_BASE) {
          setMensagem(
            "Integração com o banco ainda não configurada. Defina NEXT_PUBLIC_ADMIN_COLABORADORES_API.",
          );
          return;
        }

        const response = await fetch(API_BASE, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          const texto = await mensagemApi(response);
          throw new Error(texto || "Erro ao carregar colaboradores.");
        }

        const raw: ColaboradorBackend[] = await response.json();
        if (!Array.isArray(raw))
          throw new Error("Resposta de colaboradores inválida.");
        setDadosBackend(raw);
        const dados = raw.map(resumirColaborador);
        setLista(dados);

        if (dados.length > 0) {
          setSelecionadoId(dados[0].id);
        }

        const total = dados.length;
        const ativos = dados.filter((item) => item.status === "ATIVO").length;
        const afastados = dados.filter(
          (item) => item.status === "AFASTADO",
        ).length;
        const inativos = dados.filter(
          (item) => item.status === "INATIVO",
        ).length;

        setIndicadores({
          total,
          ativos,
          afastados,
          inativos,
        });
      } catch (error) {
        console.error("Erro ao carregar colaboradores:", error);
        setErro("Não foi possível carregar os colaboradores.");
      } finally {
        setCarregandoLista(false);
      }
    }

    carregarLista();
  }, [API_BASE]);

  /* ========================================================
       CARREGAR DETALHE
    ======================================================== */

  useEffect(() => {
    async function carregarDetalhe() {
      try {
        if (!selecionadoId || !API_BASE) {
          setDetalhe(null);
          return;
        }

        setCarregandoDetalhe(true);

        const token = sessionStorage.getItem("token");

        if (!token) {
          setErro("Token não encontrado. Faça login no Administrador.");
          return;
        }

        const response = await fetch(`${API_BASE}/${selecionadoId}`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          const texto = await mensagemApi(response);
          throw new Error(texto || "Erro ao carregar detalhes do colaborador.");
        }

        const dados: ColaboradorBackend = await response.json();
        setDetalhe(detalharColaborador(dados));
      } catch (error) {
        console.error("Erro ao carregar detalhe:", error);
        setErro("Não foi possível carregar os detalhes do colaborador.");
      } finally {
        setCarregandoDetalhe(false);
      }
    }

    carregarDetalhe();
  }, [selecionadoId, API_BASE]);

  /* ========================================================
       FILTROS
    ======================================================== */

  const setoresDisponiveis = useMemo(() => {
    const setores = Array.from(new Set(lista.map((item) => item.setor))).sort();
    return setores;
  }, [lista]);

  const listaFiltrada = useMemo(() => {
    const termo = busca.trim().toLowerCase();

    return lista.filter((item) => {
      const bateBusca =
        !termo ||
        item.nome.toLowerCase().includes(termo) ||
        item.matricula.toLowerCase().includes(termo) ||
        item.cargo.toLowerCase().includes(termo) ||
        item.setor.toLowerCase().includes(termo);

      const bateSetor = filtroSetor === "TODOS" || item.setor === filtroSetor;
      const bateStatus =
        filtroStatus === "TODOS" || item.status === filtroStatus;

      return bateBusca && bateSetor && bateStatus;
    });
  }, [busca, filtroSetor, filtroStatus, lista]);
  const porPagina = 5;
  const totalPaginas = Math.max(1, Math.ceil(listaFiltrada.length / porPagina));
  const paginaAtual = Math.min(pagina, totalPaginas);
  const inicio = (paginaAtual - 1) * porPagina;
  const listaPagina = listaFiltrada.slice(inicio, inicio + porPagina);


  /* ========================================================
       AÇÕES
    ======================================================== */

  function sincronizar(dados: ColaboradorBackend[]) {
    const resumos=dados.map(resumirColaborador);
    setDadosBackend(dados);setLista(resumos);
    setIndicadores({total:dados.length,ativos:resumos.filter(c=>c.status==="ATIVO").length,afastados:resumos.filter(c=>c.status==="AFASTADO").length,inativos:resumos.filter(c=>c.status==="INATIVO").length});
  }
  async function alterarSituacao(situacao: StatusColaborador) {
    if(!detalhe||salvando||!window.confirm(`Confirmar situação ${situacao} para ${detalhe.nome}?`))return;
    setSalvando(true);setErro("");setMensagem("");
    try {
      const response=await fetch(`${API_BASE}/${detalhe.id}/situacao`,{method:"PATCH",headers:{Authorization:`Bearer ${sessionStorage.getItem("token")}`,"Content-Type":"application/json"},body:JSON.stringify({situacao})});
      if(!response.ok)throw new Error(await mensagemApi(response));
      const atualizado: ColaboradorBackend=await response.json();
      sincronizar(dadosBackend.map(c=>c.id===atualizado.id?atualizado:c));setDetalhe(detalharColaborador(atualizado));setMensagem("Situação atualizada e registrada.");
    }catch(e){setErro(e instanceof Error?e.message:"Não foi possível atualizar a situação.");}finally{setSalvando(false);}
  }
  async function excluirColaborador() {
    if(!detalhe||salvando||!window.confirm(`Excluir definitivamente ${detalhe.nome}? O cadastro, acesso e mensagens serão apagados. Pagamentos da empresa e auditoria serão preservados. Esta ação não pode ser desfeita.`))return;
    const id=detalhe.id;setSalvando(true);setErro("");setMensagem("");
    try {
      const response=await fetch(`${API_BASE}/${id}`,{method:"DELETE",headers:{Authorization:`Bearer ${sessionStorage.getItem("token")}`}});
      if(!response.ok)throw new Error(await mensagemApi(response));
      const restantes=dadosBackend.filter(c=>c.id!==id);sincronizar(restantes);setDetalhe(null);setSelecionadoId(restantes[0]?.id??null);setMensagem("Colaborador excluído. Pagamentos e auditoria preservados.");
    }catch(e){setErro(e instanceof Error?e.message:"Não foi possível excluir o colaborador.");}finally{setSalvando(false);}
  }

  /* ========================================================
       RENDER
    ======================================================== */

  return (
    <main className="min-h-screen bg-slate-100 p-4 md:px-8">
      <div className="mx-auto max-w-7xl">
        {/* VOLTAR AO ADMINISTRADOR */}
        <div className="mb-6">
          <Link
            href="/PerfilSetorAdmin"
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-blue-50 hover:text-blue-600"
          >
            <ArrowLeft size={18} />
            Voltar ao Administrador
          </Link>
        </div>

        {/* TÍTULO */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-slate-950">
            Colaboradores
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Gestão dos colaboradores internos da NEXORA Logistics.
          </p>
        </div>

        {/* ALERTAS */}
        {erro ? (
          <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {erro}
          </div>
        ) : null}

        {mensagem ? (
          <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
            {mensagem}
          </div>
        ) : null}

        {/* INDICADORES */}
        <section className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <IndicadorCard
            titulo="Colaboradores"
            valor={String(indicadores.total).padStart(2, "0")}
            icone={<UsersRound size={20} />}
            corIcone="text-blue-600"
            fundoIcone="bg-blue-50"
          />

          <IndicadorCard
            titulo="Ativos"
            valor={String(indicadores.ativos).padStart(2, "0")}
            icone={<ShieldCheck size={20} />}
            corIcone="text-green-600"
            fundoIcone="bg-green-50"
          />

          <IndicadorCard
            titulo="Afastados"
            valor={String(indicadores.afastados).padStart(2, "0")}
            icone={<Clock3 size={20} />}
            corIcone="text-orange-600"
            fundoIcone="bg-orange-50"
          />

          <IndicadorCard
            titulo="Inativos"
            valor={String(indicadores.inativos).padStart(2, "0")}
            icone={<CircleOff size={20} />}
            corIcone="text-red-600"
            fundoIcone="bg-red-50"
          />
        </section>

        {/* CONTEÚDO */}
        <section className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
          {/* LISTA */}
          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between gap-4">
              <h2 className="text-xl font-bold text-slate-950">
                Lista de Colaboradores
              </h2>
              <span className="text-sm font-medium text-slate-500">
                {lista.length} registros
              </span>
            </div>

            <div className="relative mb-4">
              <Search
                size={20}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={busca}
                onChange={(event) => { setBusca(event.target.value); setPagina(1); }}
                placeholder="Buscar por nome, matrícula ou setor..."
                className="w-full rounded-2xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="mb-5 grid gap-3 md:grid-cols-2">
              <select
                value={filtroSetor}
                onChange={(event) => { setFiltroSetor(event.target.value); setPagina(1); }}
                className="rounded-2xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              >
                <option value="TODOS">Setor: Todos</option>
                {setoresDisponiveis.map((setor) => (
                  <option key={setor} value={setor}>
                    {setor}
                  </option>
                ))}
              </select>

              <select
                value={filtroStatus}
                onChange={(event) => { setFiltroStatus(event.target.value); setPagina(1); }}
                className="rounded-2xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              >
                <option value="TODOS">Status: Todos</option>
                <option value="ATIVO">Ativo</option>
                <option value="AFASTADO">Afastado</option>
                <option value="INATIVO">Inativo</option>
              </select>
            </div>

            <div className="space-y-3">
              {carregandoLista ? (
                <div className="rounded-2xl border border-slate-200 px-4 py-10 text-center text-sm text-slate-500">
                  Carregando colaboradores...
                </div>
              ) : listaFiltrada.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 px-4 py-10 text-center text-sm text-slate-500">
                  Nenhum colaborador encontrado.
                </div>
              ) : (
                listaPagina.map((item) => {
                  const selecionado = item.id === selecionadoId;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelecionadoId(item.id)}
                      className={`w-full rounded-2xl border px-3 py-3 text-left transition ${
                        selecionado
                          ? "border-blue-400 bg-blue-50/40"
                          : "border-slate-200 bg-white hover:border-blue-200 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xl font-bold text-blue-600">
                          {obterIniciais(item.nome)}
                        </div>

                        <div className="min-w-0 basis-52 flex-1">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="truncate text-xl font-bold text-slate-950">
                                {item.nome}
                              </p>
                              <p className="mt-1 text-sm text-slate-700">
                                Mat. {item.matricula} • {item.cargo}
                              </p>
                            </div>

                            <span
                              className={`inline-flex rounded-full px-4 py-2 text-sm font-semibold ${classesStatus(
                                item.status,
                              )}`}
                            >
                              {traduzirStatus(item.status)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            <div className="mt-5 flex min-w-0 flex-col items-start gap-3 text-xs text-slate-500">
              <p className="whitespace-nowrap" role="status">
                Mostrando {listaFiltrada.length ? inicio + 1 : 0}–{Math.min(inicio + porPagina, listaFiltrada.length)} de {listaFiltrada.length}
              </p>
              {totalPaginas > 1 && <nav aria-label="Paginação de colaboradores" className="flex flex-wrap items-center gap-2">
                <button type="button" aria-label="Página anterior" disabled={paginaAtual === 1} onClick={() => setPagina(paginaAtual - 1)} className="h-9 w-9 rounded-lg border border-slate-200 bg-white text-slate-700 disabled:opacity-40">‹</button>
                <span className="px-2 text-sm font-semibold text-blue-700">{paginaAtual} de {totalPaginas}</span>
                <button type="button" aria-label="Próxima página" disabled={paginaAtual === totalPaginas} onClick={() => setPagina(paginaAtual + 1)} className="h-9 w-9 rounded-lg border border-slate-200 bg-white text-slate-700 disabled:opacity-40">›</button>
              </nav>}
            </div>
          </div>

          {/* DETALHE */}
          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            {carregandoDetalhe ? (
              <div className="flex min-h-[520px] items-center justify-center text-slate-500">
                Carregando colaborador...
              </div>
            ) : !detalhe ? (
              <div className="flex min-h-[520px] items-center justify-center text-center text-slate-500">
                Selecione um colaborador para visualizar os detalhes.
              </div>
            ) : (
              <>
                <div className="mb-6 flex min-w-0 flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-slate-950">
                      Detalhes do Colaborador
                    </h2>
                  </div>
                </div>

                <div className="mb-5 flex flex-wrap items-center gap-5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-2xl font-bold text-white">
                    {obterIniciais(detalhe.nome)}
                  </div>

                  <div className="min-w-0 basis-52 flex-1">
                    <h3 className="text-xl font-bold leading-tight text-slate-950 sm:text-xl">
                      {detalhe.nome}
                    </h3>
                    <p className="mt-1 text-sm text-slate-700 sm:text-xl">
                      {detalhe.cargo}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-3">
                      <span
                        className={`inline-flex rounded-full px-4 py-2 text-sm font-semibold ${classesStatus(
                          detalhe.status,
                        )}`}
                      >
                        {traduzirStatus(detalhe.status)}
                      </span>

                      <InfoBadge
                        icone={<UsersRound size={18} />}
                        texto={`Setor: ${detalhe.setor}`}
                      />

                      <InfoBadge
                        icone={<BriefcaseBusiness size={18} />}
                        texto={`Cargo: ${detalhe.cargo}`}
                      />
                    </div>
                  </div>
                </div>

                <div className="grid min-w-0 gap-5 xl:grid-cols-2">
                  <InfoCard
                    titulo="Informações Pessoais"
                    icone={<UserRound size={20} className="text-blue-600" />}
                  >
                    <LinhaInfo label="Nome completo" valor={detalhe.nome} />
                    <LinhaInfo label="CPF" valor={mascararCpf(detalhe.cpf)} />
                    <LinhaInfo label="E-mail" valor={detalhe.email} />
                    <LinhaInfo label="Telefone" valor={detalhe.telefone} />
                  </InfoCard>

                  <InfoCard
                    titulo="Informações Profissionais"
                    icone={
                      <BriefcaseBusiness size={20} className="text-blue-600" />
                    }
                  >
                    <LinhaInfo label="Matrícula" valor={detalhe.matricula} />
                    <LinhaInfo label="Setor" valor={detalhe.setor} />
                    <LinhaInfo label="Cargo" valor={detalhe.cargo} />
                    <LinhaInfo
                      label="Situação"
                      valor={traduzirStatus(detalhe.status)}
                    />
                    <LinhaInfo
                      label="Data de admissão"
                      valor={formatarData(detalhe.dataAdmissao)}
                    />
                  </InfoCard>
                </div>

                <div className="mt-5 grid min-w-0 gap-5 xl:grid-cols-2">
                  <InfoCard
                    titulo="Documentos e Anexos"
                    icone={<FileText size={20} className="text-blue-600" />}
                  >
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-red-600">
                            <FileText size={22} />
                          </div>

                          <div>
                            <p className="text-sm font-semibold text-slate-900">
                              {detalhe.documentoNome ||
                                "Nenhum documento cadastrado"}
                            </p>
                            <p className="text-sm text-slate-500">
                              {detalhe.documentoTamanho || "—"}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </InfoCard>

                  <InfoCard
                    titulo="Observações Internas"
                    icone={
                      <MessageSquareText size={20} className="text-blue-600" />
                    }
                  >
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm leading-7 text-slate-700">
                      {detalhe.observacoesInternas ||
                        "Nenhuma observação registrada."}
                    </div>
                  </InfoCard>
                </div>

                <div className="mt-6 flex flex-wrap justify-end gap-3">
                  {detalhe.status === "AFASTADO" && <button disabled={salvando} onClick={() => void alterarSituacao("ATIVO")} className="rounded-xl border border-green-300 px-4 py-2 text-sm font-semibold text-green-700">Retornar ao trabalho</button>}
                  <button
                    type="button"
                    onClick={() => void alterarSituacao("AFASTADO")}
                    disabled={salvando || detalhe.status === "AFASTADO"}
                    className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    <Clock3 size={22} />
                    Afastar
                  </button>

                  <button
                    type="button"
                    onClick={() => void alterarSituacao(detalhe.status === "INATIVO" ? "ATIVO" : "INATIVO")}
                    disabled={salvando}
                    className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    <CircleOff size={22} />
                    {detalhe.status === "INATIVO" ? "Reativar" : "Inativar"}
                  </button>

                  <button
                    type="button"
                    onClick={() => void excluirColaborador()}
                    disabled={salvando}
                    className="inline-flex items-center gap-2 rounded-2xl border border-red-300 bg-white px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                  >
                    <Trash2 size={22} />
                    Excluir
                  </button>
                </div>
              </>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

/* ============================================================
   COMPONENTES AUXILIARES
============================================================ */

function IndicadorCard({
  titulo,
  valor,
  icone,
  corIcone,
  fundoIcone,
}: {
  titulo: string;
  valor: string;
  icone: React.ReactNode;
  corIcone: string;
  fundoIcone: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex min-w-0 items-center gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${fundoIcone} ${corIcone}`}
        >
          {icone}
        </div>

        <div>
          <p className="text-sm font-semibold text-slate-800">{titulo}</p>
          <p className="text-xl font-bold text-slate-950">{valor}</p>
        </div>
      </div>
    </div>
  );
}

function InfoBadge({
  icone,
  texto,
}: {
  icone: React.ReactNode;
  texto: string;
}) {
  return (
    <span className="inline-flex min-w-0 max-w-full items-center gap-2 rounded-full bg-white text-sm font-medium text-slate-700">
      <span className="shrink-0 text-blue-600">{icone}</span>
      <span className="min-w-0">{texto}</span>
    </span>
  );
}

function InfoCard({
  titulo,
  icone,
  children,
}: {
  titulo: string;
  icone: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-3">
        {icone}
        <h4 className="text-xl font-bold text-slate-950">{titulo}</h4>
      </div>
      {children}
    </div>
  );
}

function LinhaInfo({ label, valor }: { label: string; valor: string }) {
  return (
    <div className="mb-3 last:mb-0">
      <p className="text-sm font-semibold text-slate-900">{label}:</p>
      <p className="min-w-0 pr-4 text-xl text-slate-700">
        {label === "E-mail" && valor.includes("@") ? <>{valor.slice(0, valor.lastIndexOf("@"))}<wbr /><span className="inline-block whitespace-nowrap">{valor.slice(valor.lastIndexOf("@"))}</span></> : valor}
      </p>
    </div>
  );
}
