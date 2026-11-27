"use client";
import { mensagemApi } from "@/lib/api";

import { apiUrl } from "@/lib/api";
import Link from "next/link";
import EstornoCliente from "./EstornoCliente";

import { useEffect, useMemo, useState } from "react";

type StatusPedido =
  | "CANCELADO_REEMBOLSO"
  | "REEMBOLSO_SOLICITADO"
  | "MOTORISTA_DESIGNADO"
  | "SITUACAO_EM_CONFERENCIA"
  | "EM_ANALISE"
  | "REJEITADO_FINANCEIRO"
  | "AGUARDANDO_PAGAMENTO"
  | "APROVADO_FINANCEIRO"
  | "PAGAMENTO_CONFIRMADO"
  | "ORDEM_SERVICO_LIBERADA"
  | "ACEITO"
  | "EM_TRANSPORTE"
  | "FINALIZADO";

type Pedido = {
  id: number;

  numero: string;

  dataSolicitacao: string;

  status: StatusPedido;

  origem: {
    cep: string;

    rua: string;

    numero: string;

    complemento: string;

    bairro: string;

    cidade: string;

    estado: string;
  };

  destino: {
    cep: string;

    rua: string;

    numero: string;

    complemento: string;

    bairro: string;

    cidade: string;

    estado: string;
  };

  tipoCarga: string;

  descricaoCarga: string;

  pesoTotal: number;

  quantidadeVolumes: number;

  comprimento?: number;

  largura?: number;

  altura?: number;

  dataColeta: string;

  dataEntrega: string;

  periodo: string;

  observacoes: string;

  valor?: number;
  estornoStatus?: string | null;
};

// ============================================================
// PEDIDOS REAIS - BACKEND
// ============================================================

type ContratacaoApi = {
  id?: number;
  contratacaoId?: number;

  origemCep: string;
  origemLogradouro: string;
  origemNumero: string;
  origemComplemento?: string | null;
  origemBairro: string;
  origemCidade: string;
  origemUf: string;

  destinoCep: string;
  destinoLogradouro: string;
  destinoNumero: string;
  destinoComplemento?: string | null;
  destinoBairro: string;
  destinoCidade: string;
  destinoUf: string;

  tipoCarga: string;
  descricaoCarga: string;
  pesoTotal: number;
  quantidadeVolumes: number;

  comprimento?: number | null;
  largura?: number | null;
  altura?: number | null;

  dataDesejada: string;
  periodoPreferencial?: string | null;
  observacoes?: string | null;

  status: string;
  criadoEm?: string | null;
  atualizadoEm?: string | null;
  valor?: number | null;
  estornoStatus?: string | null;
};

function converterStatus(status: string): StatusPedido {
  switch (status.trim().toUpperCase()) {
    case "MOTORISTA_DESIGNADO":return "MOTORISTA_DESIGNADO";
    case "EM_VIAGEM":return "EM_TRANSPORTE";
    case "REJEITADO_FINANCEIRO":
      return "REJEITADO_FINANCEIRO";
    case "AGUARDANDO_PAGAMENTO":
      return "AGUARDANDO_PAGAMENTO";
    case "APROVADO_FINANCEIRO":
      return "APROVADO_FINANCEIRO";
    case "PAGAMENTO_CONFIRMADO":
      return "PAGAMENTO_CONFIRMADO";
    case "ORDEM_SERVICO_LIBERADA":
      return "ORDEM_SERVICO_LIBERADA";
    case "ACEITO":
      return "ACEITO";
    case "EM_TRANSPORTE":
      return "EM_TRANSPORTE";
    case "FINALIZADO":
      return "FINALIZADO";
    case "SOLICITADO":
    case "EM_ANALISE":
      return "EM_ANALISE";
    default:
      return "SITUACAO_EM_CONFERENCIA";
  }
}

function formatarData(data?: string | null) {
  if (!data) {
    return "A definir";
  }

  const apenasData = data.substring(0, 10);
  const partes = apenasData.split("-");

  if (partes.length !== 3) {
    return data;
  }

  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function converterContratacaoParaPedido(contratacao: ContratacaoApi): Pedido {
  const id = contratacao.id ?? contratacao.contratacaoId ?? 0;

  return {
    id,
    numero: String(id).padStart(6, "0"),
    dataSolicitacao: formatarData(contratacao.criadoEm),
    status: contratacao.estornoStatus === "ESTORNO_CONFIRMADO" ? "CANCELADO_REEMBOLSO" : contratacao.estornoStatus === "SOLICITACAO_RECEBIDA" ? "REEMBOLSO_SOLICITADO" : converterStatus(contratacao.status),

    origem: {
      cep: contratacao.origemCep,
      rua: contratacao.origemLogradouro,
      numero: contratacao.origemNumero,
      complemento: contratacao.origemComplemento ?? "",
      bairro: contratacao.origemBairro,
      cidade: contratacao.origemCidade,
      estado: contratacao.origemUf,
    },

    destino: {
      cep: contratacao.destinoCep,
      rua: contratacao.destinoLogradouro,
      numero: contratacao.destinoNumero,
      complemento: contratacao.destinoComplemento ?? "",
      bairro: contratacao.destinoBairro,
      cidade: contratacao.destinoCidade,
      estado: contratacao.destinoUf,
    },

    tipoCarga: contratacao.tipoCarga,
    descricaoCarga: contratacao.descricaoCarga,
    pesoTotal: Number(contratacao.pesoTotal),
    quantidadeVolumes: Number(contratacao.quantidadeVolumes),

    comprimento:
      contratacao.comprimento == null
        ? undefined
        : Number(contratacao.comprimento),
    largura:
      contratacao.largura == null ? undefined : Number(contratacao.largura),
    altura: contratacao.altura == null ? undefined : Number(contratacao.altura),

    dataColeta: formatarData(contratacao.dataDesejada),
    dataEntrega: "A definir",
    periodo: contratacao.periodoPreferencial ?? "Não informado",
    observacoes: contratacao.observacoes?.trim() || "Sem observações.",
    valor: contratacao.valor == null ? undefined : Number(contratacao.valor),
    estornoStatus: contratacao.estornoStatus,
  };
}

// ============================================================

// COMPONENTE

// ============================================================

export default function Pedido() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);

  const [pedidoSelecionado, setPedidoSelecionado] = useState<Pedido | null>(
    null,
  );

  const [filtro, setFiltro] = useState<StatusPedido | "TODOS">("TODOS");

  const [carregando, setCarregando] = useState(true);

  const [erro, setErro] = useState("");
  const [revisao, setRevisao] = useState(0);
  useEffect(() => {
    const atualizar = () => setRevisao(r => r + 1);
    const timer=window.setInterval(atualizar,15000);
    window.addEventListener("focus", atualizar);
    return () => {window.clearInterval(timer);window.removeEventListener("focus", atualizar);};
  }, []);

  // ========================================================
  // BUSCAR PEDIDOS NO BACKEND
  // ========================================================

  useEffect(() => {
    const controle=new AbortController();
    async function carregarPedidos() {
      try {
        const token=sessionStorage.getItem("token");
        if(!token)throw new Error("Sessão não encontrada. Faça login novamente.");
        const response=await fetch(apiUrl("/cliente/contratacoes"),{headers:{Authorization:`Bearer ${token}`},cache:"no-store",signal:controle.signal});
        if(!response.ok)throw new Error(await mensagemApi(response));
        const contratacoes:ContratacaoApi[]=await response.json();
        if(controle.signal.aborted)return;
        const convertidos=contratacoes.map(converterContratacaoParaPedido);
        setPedidos(convertidos);
        const solicitado=Number(new URLSearchParams(window.location.search).get("pedido"));
        setPedidoSelecionado(atual=>convertidos.find(p=>p.id===(atual?.id||solicitado))??convertidos[0]??null);
        setErro("");
      }catch(e){if(!controle.signal.aborted)setErro(e instanceof Error?e.message:"Não foi possível carregar seus pedidos.");}
      finally{if(!controle.signal.aborted)setCarregando(false);}
    }
    queueMicrotask(()=>{if(!controle.signal.aborted)void carregarPedidos();});
    return()=>controle.abort();
  },[revisao]);

  // ========================================================

  // FILTRAGEM

  // ========================================================

  const pedidosFiltrados = useMemo(() => {
    if (filtro === "TODOS") {
      return pedidos;
    }

    return pedidos.filter((pedido) => pedido.status === filtro);
  }, [filtro, pedidos]);

  // ========================================================

  // CONTADORES

  // ========================================================

  function contarStatus(status: StatusPedido) {
    return pedidos.filter((pedido) => pedido.status === status).length;
  }

  // ========================================================

  // STATUS

  // ========================================================

  function textoStatus(status: StatusPedido) {
    switch (status) {
      case "CANCELADO_REEMBOLSO": return "Cancelado · reembolso confirmado";
      case "REEMBOLSO_SOLICITADO": return "Reembolso solicitado";
      case "MOTORISTA_DESIGNADO":return "Motorista designado";
      case "SITUACAO_EM_CONFERENCIA":return "Situação em conferência";
      case "REJEITADO_FINANCEIRO":
        return "Rejeitado pelo Financeiro";
      case "EM_ANALISE":
        return "Em análise";

      case "AGUARDANDO_PAGAMENTO":
        return "Aguardando pagamento";

      case "APROVADO_FINANCEIRO":
        return "Aprovado pelo Financeiro";

      case "PAGAMENTO_CONFIRMADO":
        return "Pagamento confirmado";

      case "ORDEM_SERVICO_LIBERADA":
        return "Ordem de serviço liberada";

      case "ACEITO":
        return "Pedido de serviço aceito";

      case "EM_TRANSPORTE":
        return "Em transporte";

      case "FINALIZADO":
        return "Finalizado";
    }
  }

  function estiloStatus(status: StatusPedido) {
    switch (status) {
      case "CANCELADO_REEMBOLSO": return "bg-slate-100 text-slate-700";
      case "REEMBOLSO_SOLICITADO": return "bg-amber-100 text-amber-800";
      case "MOTORISTA_DESIGNADO":return "bg-blue-100 text-blue-700";
      case "SITUACAO_EM_CONFERENCIA":return "bg-amber-100 text-amber-700";
      case "REJEITADO_FINANCEIRO":
        return "bg-red-100 text-red-700";
      case "EM_ANALISE":
        return "bg-slate-100 text-slate-600";

      case "AGUARDANDO_PAGAMENTO":
        return "bg-amber-100 text-amber-700";

      case "APROVADO_FINANCEIRO":
        return "bg-blue-100 text-blue-700";

      case "PAGAMENTO_CONFIRMADO":
        return "bg-teal-100 text-teal-700";

      case "ORDEM_SERVICO_LIBERADA":
        return "bg-emerald-100 text-emerald-700";

      case "ACEITO":
        return "bg-emerald-100 text-emerald-700";

      case "EM_TRANSPORTE":
        return "bg-violet-100 text-violet-700";

      case "FINALIZADO":
        return "bg-slate-100 text-slate-600";
    }
  }

  function iconeStatus(status: StatusPedido) {
    switch (status) {
      case "CANCELADO_REEMBOLSO": return "×";
      case "REEMBOLSO_SOLICITADO": return "◷";
      case "MOTORISTA_DESIGNADO":return "🚚";
      case "SITUACAO_EM_CONFERENCIA":return "!";
      case "REJEITADO_FINANCEIRO":
        return "×";
      case "EM_ANALISE":
        return "◷";

      case "AGUARDANDO_PAGAMENTO":
        return "◷";

      case "APROVADO_FINANCEIRO":
        return "✓";

      case "PAGAMENTO_CONFIRMADO":
        return "✓";

      case "ORDEM_SERVICO_LIBERADA":
        return "✓";

      case "ACEITO":
        return "✓";

      case "EM_TRANSPORTE":
        return "🚚";

      case "FINALIZADO":
        return "⚑";
    }
  }

  // ========================================================

  // MOEDA

  // ========================================================

  function formatarMoeda(valor?: number) {
    if (valor === undefined) {
      return "Valor não informado";
    }

    return valor.toLocaleString(
      "pt-BR",

      {
        style: "currency",

        currency: "BRL",
      },
    );
  }

  // ========================================================
  // CARREGAMENTO / ERRO / SEM PEDIDOS
  // ========================================================

  if (carregando) {
    return (
      <main className="min-h-screen bg-[#f2f6fa] px-5 py-8 text-[#10245d] md:px-8 xl:px-12">
        <div className="mx-auto max-w-[1450px] rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <p className="font-semibold">Carregando pedidos...</p>
        </div>
      </main>
    );
  }

  if (erro) {
    return (
      <main className="min-h-screen bg-[#f2f6fa] px-5 py-8 text-[#10245d] md:px-8 xl:px-12">
        <div className="mx-auto max-w-[1450px] rounded-2xl border border-red-200 bg-white p-10 text-center shadow-sm">
          <p className="font-semibold text-red-600">{erro}</p>

          <Link
            href="/PerfilCliente"
            className="mt-5 inline-flex rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#10245d]"
          >
            ← Voltar
          </Link>
        </div>
      </main>
    );
  }

  if (!pedidoSelecionado) {
    return (
      <main className="min-h-screen bg-[#f2f6fa] px-5 py-8 text-[#10245d] md:px-8 xl:px-12">
        <div className="mx-auto max-w-[1450px] rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <h1 className="text-2xl font-bold">Pedidos</h1>

          <p className="mt-2 text-slate-500">Nenhum pedido encontrado.</p>

          <Link
            href="/PerfilCliente"
            className="mt-5 inline-flex rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#10245d]"
          >
            ← Voltar
          </Link>
        </div>
      </main>
    );
  }

  // ========================================================

  // RETURN

  // ========================================================

  return (
    <main
      className="

                min-h-screen

                bg-[#f2f6fa]

                px-5

                py-8

                text-[#10245d]

                md:px-8

                xl:px-12

            "
    >
      <div
        className="

                    mx-auto

                    max-w-[1450px]

                "
      >
        {/* ============================================= */}

        {/* TOPO */}

        {/* ============================================= */}

        <div
          className="

                        mb-7

                        flex

                        flex-col

                        gap-4

                        md:flex-row

                        md:items-start

                        md:justify-between

                    "
        >
          <div>
            <h1
              className="

                                text-3xl

                                font-bold

                                tracking-tight

                                md:text-4xl

                            "
            >
              Pedidos
            </h1>

            <p
              className="

                                mt-1

                                text-sm

                                text-slate-500

                                md:text-base

                            "
            >
              Acompanhe suas solicitações de transporte.
            </p>
          </div>

          <Link
            href="/PerfilCliente"
            className="

                            inline-flex

                            w-fit

                            items-center

                            justify-center

                            rounded-lg

                            border

                            border-slate-300

                            bg-white

                            px-5

                            py-2.5

                            text-sm

                            font-semibold

                            text-[#10245d]

                            shadow-sm

                            transition

                            hover:bg-slate-50

                        "
          >
            ← Voltar
          </Link>
        </div>

        {/* ============================================= */}

        {/* FILTROS */}

        {/* ============================================= */}

        <div
          className="

                        mb-6

                        flex

                        flex-wrap

                        gap-3

                    "
        >
          <button
            type="button"
            onClick={() => setFiltro("TODOS")}
            className={`

                            rounded-xl

                            border

                            px-5

                            py-3

                            text-sm

                            font-semibold

                            transition



                            ${
                              filtro === "TODOS"
                                ? "border-blue-600 bg-blue-600 text-white"
                                : "border-slate-200 bg-white text-[#10245d] hover:bg-slate-50"
                            }

                        `}
          >
            Todos
            <span className="ml-2 opacity-70">{pedidos.length}</span>
          </button>

          <button
            type="button"
            onClick={() => setFiltro("EM_ANALISE")}
            className={`

                            rounded-xl

                            border

                            px-5

                            py-3

                            text-sm

                            font-semibold

                            transition



                            ${
                              filtro === "EM_ANALISE"
                                ? "border-slate-500 bg-slate-100"
                                : "border-slate-200 bg-white hover:bg-slate-50"
                            }

                        `}
          >
            Em análise
            <span className="ml-2 opacity-60">
              {contarStatus("EM_ANALISE")}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setFiltro("AGUARDANDO_PAGAMENTO")}
            className={`

                            rounded-xl

                            border

                            px-5

                            py-3

                            text-sm

                            font-semibold

                            transition



                            ${
                              filtro === "AGUARDANDO_PAGAMENTO"
                                ? "border-amber-300 bg-amber-50"
                                : "border-slate-200 bg-white hover:bg-slate-50"
                            }

                        `}
          >
            Aguardando pagamento
            <span className="ml-2 opacity-60">
              {contarStatus("AGUARDANDO_PAGAMENTO")}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setFiltro("ACEITO")}
            className={`

                            rounded-xl

                            border

                            px-5

                            py-3

                            text-sm

                            font-semibold

                            transition



                            ${
                              filtro === "ACEITO"
                                ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                                : "border-slate-200 bg-white hover:bg-slate-50"
                            }

                        `}
          >
            Aceitos
            <span className="ml-2 opacity-60">{contarStatus("ACEITO")}</span>
          </button>

          <button
            type="button"
            onClick={() => setFiltro("EM_TRANSPORTE")}
            className={`

                            rounded-xl

                            border

                            px-5

                            py-3

                            text-sm

                            font-semibold

                            transition



                            ${
                              filtro === "EM_TRANSPORTE"
                                ? "border-violet-300 bg-violet-50 text-violet-700"
                                : "border-slate-200 bg-white hover:bg-slate-50"
                            }

                        `}
          >
            Em transporte
            <span className="ml-2 opacity-60">
              {contarStatus("EM_TRANSPORTE")}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setFiltro("FINALIZADO")}
            className={`

                            rounded-xl

                            border

                            px-5

                            py-3

                            text-sm

                            font-semibold

                            transition



                            ${
                              filtro === "FINALIZADO"
                                ? "border-slate-400 bg-slate-100"
                                : "border-slate-200 bg-white hover:bg-slate-50"
                            }

                        `}
          >
            Finalizados
            <span className="ml-2 opacity-60">
              {contarStatus("FINALIZADO")}
            </span>
          </button>

          {([
            ["CANCELADO_REEMBOLSO", "Cancelados por reembolso"],
            ["REEMBOLSO_SOLICITADO", "Reembolso solicitado"],
            ["APROVADO_FINANCEIRO", "Aprovado financeiro"],
            ["PAGAMENTO_CONFIRMADO", "Pagamento confirmado"],
            ["ORDEM_SERVICO_LIBERADA", "OS liberada"],
          ] as const).map(([status, rotulo]) => (
            <button
              key={status}
              type="button"
              onClick={() => setFiltro(status)}
              className={`rounded-xl border px-5 py-3 text-sm font-semibold transition ${
                filtro === status
                  ? "border-emerald-400 bg-emerald-50 text-emerald-800"
                  : "border-slate-200 bg-white text-[#10245d] hover:bg-slate-50"
              }`}
            >
              {rotulo}
              <span className="ml-2 opacity-60">{contarStatus(status)}</span>
            </button>
          ))}
        </div>

        {/* ============================================= */}

        {/* GRID PRINCIPAL */}

        {/* ============================================= */}

        <div
          className="

                        grid

                        grid-cols-1

                        gap-6

                        xl:grid-cols-[1.05fr_1fr]

                    "
        >
          {/* ========================================= */}

          {/* COLUNA ESQUERDA - PEDIDOS */}

          {/* ========================================= */}

          <section
            className="

                            flex

                            flex-col

                            gap-4

                        "
          >
            {pedidosFiltrados.length === 0 && (
              <div
                className="

                                    rounded-2xl

                                    border

                                    border-slate-200

                                    bg-white

                                    p-10

                                    text-center

                                    shadow-sm

                                "
              >
                <p className="font-semibold">Nenhum pedido encontrado.</p>
              </div>
            )}

            {pedidosFiltrados.map((pedido) => {
              const selecionado = pedidoSelecionado.id === pedido.id;

              return (
                <button
                  key={pedido.id}
                  type="button"
                  onClick={() => setPedidoSelecionado(pedido)}
                  className={`

                                        w-full

                                        rounded-2xl

                                        border

                                        bg-white

                                        p-5

                                        text-left

                                        shadow-sm

                                        transition



                                        hover:-translate-y-[1px]

                                        hover:shadow-md



                                        ${
                                          selecionado
                                            ? "border-blue-500 ring-1 ring-blue-500"
                                            : "border-slate-200"
                                        }

                                    `}
                >
                  <div
                    className="

                                            flex

                                            flex-col

                                            gap-4

                                            sm:flex-row

                                            sm:items-start

                                            sm:justify-between

                                        "
                  >
                    <div>
                      <h2
                        className="

                                                    text-xl

                                                    font-bold

                                                    text-slate-950

                                                "
                      >
                        Pedido #{pedido.numero}
                      </h2>

                      <div
                        className="

                                                    mt-3

                                                    flex

                                                    items-center

                                                    gap-2

                                                    font-semibold

                                                    text-slate-900

                                                "
                      >
                        <span>📍</span>

                        <span>
                          {pedido.origem.cidade}/{pedido.origem.estado}
                        </span>

                        <span>→</span>

                        <span>
                          {pedido.destino.cidade}/{pedido.destino.estado}
                        </span>
                      </div>

                      <p
                        className="

                                                    mt-2

                                                    text-sm

                                                    text-slate-500

                                                "
                      >
                        ◇ {pedido.tipoCarga}
                        {" • "}
                        {pedido.pesoTotal.toLocaleString("pt-BR")} kg
                        {" • "}
                        {pedido.quantidadeVolumes} volumes
                      </p>

                      <p
                        className="

                                                    mt-2

                                                    text-sm

                                                    text-slate-500

                                                "
                      >
                        📅 Solicitado em {pedido.dataSolicitacao}
                      </p>
                    </div>

                    <div
                      className="

                                                flex

                                                items-center

                                                gap-3

                                            "
                    >
                      <span
                        className={`

                                                    inline-flex

                                                    items-center

                                                    gap-2

                                                    rounded-xl

                                                    px-4

                                                    py-2

                                                    text-sm

                                                    font-bold



                                                    ${estiloStatus(
                                                      pedido.status,
                                                    )}

                                                `}
                      >
                        <span>{iconeStatus(pedido.status)}</span>

                        {textoStatus(pedido.status)}
                      </span>

                      <span
                        className="

                                                    text-2xl

                                                    text-[#10245d]

                                                "
                      >
                        ›
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </section>

          {/* ========================================= */}

          {/* COLUNA DIREITA - DETALHES */}

          {/* ========================================= */}

          <section
            className="

                            flex

                            flex-col

                            gap-4

                        "
          >
            {/* CABEÇALHO DO PEDIDO */}

            <div
              className="

                                rounded-2xl

                                border

                                border-slate-200

                                bg-white

                                p-5

                                shadow-sm

                            "
            >
              <div
                className="

                                    flex

                                    flex-col

                                    gap-3

                                    sm:flex-row

                                    sm:items-center

                                    sm:justify-between

                                "
              >
                <div>
                  <h2
                    className="

                                            text-2xl

                                            font-bold

                                            text-slate-950

                                        "
                  >
                    Pedido #{pedidoSelecionado.numero}
                  </h2>

                  <p
                    className="

                                            mt-2

                                            text-sm

                                            text-slate-500

                                        "
                  >
                    📅 Solicitado em {pedidoSelecionado.dataSolicitacao}
                  </p>
                </div>

                <span
                  className={`

                                        inline-flex

                                        w-fit

                                        items-center

                                        gap-2

                                        rounded-xl

                                        px-4

                                        py-2

                                        text-sm

                                        font-bold



                                        ${estiloStatus(
                                          pedidoSelecionado.status,
                                        )}

                                    `}
                >
                  {iconeStatus(pedidoSelecionado.status)}

                  {textoStatus(pedidoSelecionado.status)}
                </span>
              </div>
            </div>

            {/* ===================================== */}

            {/* DADOS DO SERVIÇO */}

            {/* ===================================== */}

            <div
              className="

                                rounded-2xl

                                border

                                border-slate-200

                                bg-white

                                p-5

                                shadow-sm

                            "
            >
              <h3
                className="

                                    text-lg

                                    font-bold

                                    text-slate-950

                                "
              >
                Dados do serviço
              </h3>

              {/* ORIGEM E DESTINO */}

              <div
                className="

                                    mt-4

                                    grid

                                    grid-cols-1

                                    rounded-xl

                                    border

                                    border-slate-200

                                    md:grid-cols-2

                                "
              >
                {/* ORIGEM */}

                <div
                  className="

                                        p-5

                                        md:border-r

                                        md:border-slate-200

                                    "
                >
                  <div className="flex gap-3">
                    <span className="text-xl">📍</span>

                    <div>
                      <p
                        className="

                                                    font-bold

                                                    text-slate-950

                                                "
                      >
                        Origem
                      </p>

                      <p className="mt-2 text-sm text-slate-600">
                        <strong>CEP:</strong> {pedidoSelecionado.origem.cep}
                      </p>

                      <p className="text-sm text-slate-600">
                        {pedidoSelecionado.origem.rua},{" "}
                        {pedidoSelecionado.origem.numero}
                      </p>

                      {pedidoSelecionado.origem.complemento && (
                        <p className="text-sm text-slate-600">
                          {pedidoSelecionado.origem.complemento}
                        </p>
                      )}

                      <p className="text-sm text-slate-600">
                        {pedidoSelecionado.origem.bairro}
                      </p>

                      <p className="text-sm text-slate-600">
                        {pedidoSelecionado.origem.cidade} -{" "}
                        {pedidoSelecionado.origem.estado}
                      </p>
                    </div>
                  </div>
                </div>

                {/* DESTINO */}

                <div className="p-5">
                  <div className="flex gap-3">
                    <span className="text-xl">📍</span>

                    <div>
                      <p
                        className="

                                                    font-bold

                                                    text-slate-950

                                                "
                      >
                        Destino
                      </p>

                      <p className="mt-2 text-sm text-slate-600">
                        <strong>CEP:</strong> {pedidoSelecionado.destino.cep}
                      </p>

                      <p className="text-sm text-slate-600">
                        {pedidoSelecionado.destino.rua},{" "}
                        {pedidoSelecionado.destino.numero}
                      </p>

                      {pedidoSelecionado.destino.complemento && (
                        <p className="text-sm text-slate-600">
                          {pedidoSelecionado.destino.complemento}
                        </p>
                      )}

                      <p className="text-sm text-slate-600">
                        {pedidoSelecionado.destino.bairro}
                      </p>

                      <p className="text-sm text-slate-600">
                        {pedidoSelecionado.destino.cidade} -{" "}
                        {pedidoSelecionado.destino.estado}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* CARGA */}

              <div
                className="

                                    mt-4

                                    rounded-xl

                                    border

                                    border-slate-200

                                    p-5

                                "
              >
                <h4
                  className="

                                        font-bold

                                        text-slate-950

                                    "
                >
                  Carga
                </h4>

                <div
                  className="

                                        mt-4

                                        grid

                                        grid-cols-2

                                        gap-5

                                        lg:grid-cols-4

                                    "
                >
                  <div>
                    <p className="text-xs text-slate-500">Tipo de carga</p>

                    <p className="mt-1 font-semibold text-slate-950">
                      {pedidoSelecionado.tipoCarga}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Peso total</p>

                    <p className="mt-1 font-semibold text-slate-950">
                      {pedidoSelecionado.pesoTotal.toLocaleString("pt-BR")} kg
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Volumes</p>

                    <p className="mt-1 font-semibold text-slate-950">
                      {pedidoSelecionado.quantidadeVolumes}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Dimensões</p>

                    <p className="mt-1 font-semibold text-slate-950">
                      {pedidoSelecionado.comprimento &&
                      pedidoSelecionado.largura &&
                      pedidoSelecionado.altura
                        ? `${pedidoSelecionado.comprimento} × ${pedidoSelecionado.largura} × ${pedidoSelecionado.altura}`
                        : "Não informado"}
                    </p>
                  </div>
                </div>

                <div
                  className="

                                        mt-4

                                        border-t

                                        border-slate-200

                                        pt-4

                                    "
                >
                  <p className="text-xs text-slate-500">Descrição</p>

                  <p className="mt-1 text-sm text-slate-700">
                    {pedidoSelecionado.descricaoCarga}
                  </p>
                </div>
              </div>

              {/* PERÍODO */}

              <div
                className="

                                    mt-4

                                    rounded-xl

                                    border

                                    border-slate-200

                                    p-5

                                "
              >
                <h4
                  className="

                                        font-bold

                                        text-slate-950

                                    "
                >
                  Período
                </h4>

                <div
                  className="

                                        mt-4

                                        grid

                                        grid-cols-1

                                        gap-5

                                        sm:grid-cols-3

                                    "
                >
                  <div>
                    <p className="text-xs text-slate-500">Coleta prevista</p>

                    <p className="mt-1 font-semibold text-slate-950">
                      {pedidoSelecionado.dataColeta}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Entrega prevista</p>

                    <p className="mt-1 font-semibold text-slate-950">
                      {pedidoSelecionado.dataEntrega}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">
                      Período preferencial
                    </p>

                    <p className="mt-1 font-semibold text-slate-950">
                      {pedidoSelecionado.periodo}
                    </p>
                  </div>
                </div>
              </div>

              {/* OBSERVAÇÕES */}

              <div
                className="

                                    mt-4

                                    rounded-xl

                                    border

                                    border-slate-200

                                    p-5

                                "
              >
                <h4
                  className="

                                        font-bold

                                        text-slate-950

                                    "
                >
                  📄 Observações
                </h4>

                <p
                  className="

                                        mt-2

                                        text-sm

                                        leading-6

                                        text-slate-600

                                    "
                >
                  {pedidoSelecionado.observacoes}
                </p>
              </div>
            </div>

            {/* ===================================== */}

            {/* PAGAMENTO */}

            {/* ===================================== */}

            {pedidoSelecionado.status === "AGUARDANDO_PAGAMENTO" && pedidoSelecionado.valor !== undefined && Number.isFinite(pedidoSelecionado.valor) && pedidoSelecionado.valor > 0 && (
              <div
                className="

                                    rounded-2xl

                                    border

                                    border-slate-200

                                    bg-white

                                    p-5

                                    shadow-sm

                                "
              >
                <h3
                  className="

                                        text-lg

                                        font-bold

                                        text-slate-950

                                    "
                >
                  Pagamento
                </h3>

                <div
                  className="

                                        mt-4

                                        flex

                                        gap-4

                                        rounded-xl

                                        bg-blue-50

                                        p-4

                                    "
                >
                  <div
                    className="

                                            flex

                                            h-11

                                            w-11

                                            shrink-0

                                            items-center

                                            justify-center

                                            rounded-full

                                            bg-blue-500

                                            text-xl

                                            font-bold

                                            text-white

                                        "
                  >
                    $
                  </div>

                  <div>
                    <p
                      className="

                                                font-bold

                                                text-slate-950

                                            "
                    >
                      Pagamento liberado
                    </p>

                    <p
                      className="

                                                mt-1

                                                text-sm

                                                text-slate-600

                                            "
                    >
                      Simulação NEXORA: nenhum valor será cobrado e nenhum dado bancário será solicitado.
                    </p>
                  </div>
                </div>

                <div
                  className="

                                        mt-4

                                        flex

                                        items-center

                                        justify-between

                                        rounded-xl

                                        border

                                        border-slate-200

                                        px-4

                                        py-3

                                    "
                >
                  <span
                    className="

                                            text-sm

                                            font-semibold

                                            text-slate-700

                                        "
                  >
                    Valor do serviço
                  </span>

                  <strong
                    className="

                                            text-2xl

                                            text-slate-950

                                        "
                  >
                    {formatarMoeda(pedidoSelecionado.valor)}
                  </strong>
                </div>

                {/* LINK DE PAGAMENTO */}

                

                <Link
                  href={`/PerfilCliente/Pagamento/${pedidoSelecionado.id}`}
                  className="

                                        mt-3

                                        flex

                                        w-full

                                        items-center

                                        justify-center

                                        gap-3

                                        rounded-xl

                                        bg-blue-600

                                        px-5

                                        py-4

                                        font-bold

                                        text-white

                                        shadow-sm

                                        transition



                                        hover:bg-blue-700

                                    "
                >
                  Pagar (simulação)
                  <span>→</span>
                </Link>
              </div>
            )}

            {/* ===================================== */}

            {/* STATUS SEM PAGAMENTO */}

            {/* ===================================== */}

            {pedidoSelecionado.status === "MOTORISTA_DESIGNADO" && (
              <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5 shadow-sm">
                <p className="font-bold text-blue-900">Motorista designado</p>
                <p className="mt-2 text-sm text-blue-800">Sua solicitação já tem motorista designado.</p>
                <p className="mt-2 text-sm text-blue-800">O pagamento ainda não foi liberado. O Financeiro precisa conferir o valor e disponibilizar o pagamento.</p>
                <Link href="/PerfilCliente/Central" className="mt-3 inline-block text-sm font-semibold text-blue-700 hover:underline">Falar com a Central</Link>
              </div>
            )}
            {pedidoSelecionado.status === "SITUACAO_EM_CONFERENCIA" && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">A situação deste pedido precisa ser conferida pela Central. Nenhum pagamento foi liberado nesta tela.</div>
            )}
            {pedidoSelecionado.status === "AGUARDANDO_PAGAMENTO" && (pedidoSelecionado.valor == null || !Number.isFinite(pedidoSelecionado.valor) || pedidoSelecionado.valor <= 0) && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">O pagamento aguarda a confirmação do valor pelo Financeiro. Procure a Central para conferir sua solicitação.</div>
            )}
            {pedidoSelecionado.status === "EM_ANALISE" && (
              <div
                className="

                                    rounded-2xl

                                    border

                                    border-slate-200

                                    bg-white

                                    p-5

                                    shadow-sm

                                "
              >
                <p className="font-bold text-slate-950">◷ Pedido em análise</p>

                <p className="mt-2 text-sm text-slate-500">
                  Nossa equipe está analisando sua solicitação. Quando houver
                  uma atualização, o status será exibido aqui.
                </p>
              </div>
            )}

            {pedidoSelecionado.status === "APROVADO_FINANCEIRO" && (
              <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5 shadow-sm">
                <p className="font-bold text-blue-800">✓ Análise financeira aprovada</p>
                <p className="mt-2 text-sm text-blue-700">
                  A solicitação foi aprovada. Aguarde as orientações e a liberação para pagamento.
                </p>
              </div>
            )}

            {(pedidoSelecionado.status === "PAGAMENTO_CONFIRMADO" || !!pedidoSelecionado.estornoStatus) && <EstornoCliente key={pedidoSelecionado.id} contratacaoId={pedidoSelecionado.id} />}
            {pedidoSelecionado.status === "PAGAMENTO_CONFIRMADO" && (
              <div className="rounded-2xl border border-teal-200 bg-teal-50 p-5 shadow-sm">
                <p className="font-bold text-teal-800">✓ Pagamento confirmado</p>
                <p className="mt-2 text-sm text-teal-700">
                  Pagamento registrado. Consulte a situação de eventual estorno; a OS depende da liberação pelo Financeiro.
                </p>
              </div>
            )}

            {pedidoSelecionado.status === "ORDEM_SERVICO_LIBERADA" && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 shadow-sm">
                <p className="font-bold text-emerald-800">✓ Ordem de serviço liberada</p>
                <p className="mt-2 text-sm text-emerald-700">
                  O Financeiro liberou sua ordem de serviço. Aguarde o andamento operacional do transporte.
                </p>
              </div>
            )}

            {pedidoSelecionado.status === "EM_TRANSPORTE" && (
              <div
                className="

                                    rounded-2xl

                                    border

                                    border-violet-200

                                    bg-violet-50

                                    p-5

                                "
              >
                <p className="font-bold text-violet-800">
                  🚚 Serviço em transporte
                </p>

                <p className="mt-2 text-sm text-violet-700">
                  Este serviço já está em andamento. Acompanhe a viagem pela
                  área de Rastreamento.
                </p>
              </div>
            )}

            {pedidoSelecionado.status === "FINALIZADO" && (
              <div
                className="

                                    rounded-2xl

                                    border

                                    border-emerald-200

                                    bg-emerald-50

                                    p-5

                                "
              >
                <p className="font-bold text-emerald-800">
                  ✓ Serviço finalizado
                </p>

                <p className="mt-2 text-sm text-emerald-700">
                  O transporte foi concluído.
                </p>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
