"use client";
import ReboquesMotorista from "@/Componentes/PerfilMotorista/servicos/ReboquesMotorista";
import { mensagemApi } from "@/lib/api";

import { apiUrl } from "@/lib/api";
import Link from "next/link";
import ResumoAcompanhamento from "@/Componentes/Viagem/ResumoAcompanhamento";

import { useEffect, useMemo, useState } from "react";

import {
  ArrowLeft,
  Bell,
  Box,
  Building2,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Headphones,
  MapPin,
  MessageCircle,
  Package,
  Route,
  Truck,
  Weight,
} from "lucide-react";

// =========================================================
// TYPE
// =========================================================

type Viagem = {
  servicoId: number;

  contratacaoId: number;

  status: string;

  liberadoEm: string | null;

  aceitoEm: string | null;

  atualizadoEm: string | null;

  origemCep: string;

  origemLogradouro: string;

  origemNumero: string;

  origemComplemento: string | null;

  origemBairro: string;

  origemCidade: string;

  origemUf: string;

  destinoCep: string;

  destinoLogradouro: string;

  destinoNumero: string;

  destinoComplemento: string | null;

  destinoBairro: string;

  destinoCidade: string;

  destinoUf: string;

  tipoCarga: string;

  descricaoCarga: string;

  pesoTotal: number;

  quantidadeVolumes: number;

  comprimento: number | null;

  largura: number | null;

  altura: number | null;

  dataDesejada: string;

  periodoPreferencial: string | null;

  observacoes: string | null;
};

// =========================================================
// COMPONENTE PRINCIPAL
// =========================================================

export default function MinhasViagens() {
  // =========================================================
  // STATES
  // =========================================================

  const [viagens, setViagens] = useState<Viagem[]>([]);

  const [carregando, setCarregando] = useState(true);

  const [erro, setErro] = useState("");

  const [paginaAtual, setPaginaAtual] = useState(1);

  // Quantas viagens aparecem por página
  const ITENS_POR_PAGINA = 5;

  // =========================================================
  // CARREGAR VIAGENS
  // =========================================================

  useEffect(() => {
    let cancelado = false;
    let limpar: void | (() => void);
    queueMicrotask(() => {
      if (cancelado) return;
      limpar = (() => {
        async function carregarViagens() {
          try {
            const token = sessionStorage.getItem("token");

            if (!token) {
              setErro("Sessão expirada. Faça login novamente.");

              return;
            }

            const response = await fetch(
              apiUrl("/api/motorista/viagens"),

              {
                method: "GET",

                headers: {
                  Authorization: `Bearer ${token}`,
                },
              },
            );

            if (!response.ok) {
              const mensagem = await mensagemApi(response);

              throw new Error(mensagem || "Erro ao buscar viagens.");
            }

            const dados: Viagem[] = await response.json();

            setViagens(dados);
          } catch (error) {
            console.error("Erro ao carregar viagens:", error);

            setErro(error instanceof Error?error.message:"Não foi possível carregar suas viagens.");
          } finally {
            setCarregando(false);
          }
        }

        carregarViagens();
      })();
    });
    return () => {
      cancelado = true;
      limpar?.();
    };
  }, []);

  // =========================================================
  // VIAGEM ATUAL
  // =========================================================

  const viagemAtual =
    viagens.find((viagem) => {
      const status = viagem.status?.toUpperCase();

      return (
        status !== "CONCLUIDO" &&
        status !== "CONCLUIDA" &&
        status !== "CANCELADO" &&
        status !== "CANCELADA"
      );
    }) ?? null;

  // =========================================================
  // HISTÓRICO REAL
  // =========================================================

  const historicoViagens = useMemo(() => {
    return viagens.filter((viagem) => {
      const status = viagem.status?.toUpperCase();

      return (
        status === "CONCLUIDO" ||
        status === "CONCLUIDA" ||
        status === "CANCELADO" ||
        status === "CANCELADA"
      );
    });
  }, [viagens]);

  // =========================================================
  // PAGINAÇÃO
  // =========================================================

  const totalPaginas = Math.max(
    1,
    Math.ceil(historicoViagens.length / ITENS_POR_PAGINA),
  );

  const indiceInicial = (paginaAtual - 1) * ITENS_POR_PAGINA;

  const indiceFinal = indiceInicial + ITENS_POR_PAGINA;

  const viagensDaPagina = historicoViagens.slice(indiceInicial, indiceFinal);

  // =========================================================
  // AJUSTAR PÁGINA QUANDO LISTA MUDAR
  // =========================================================

  useEffect(() => {
    let cancelado = false;
    let limpar: void | (() => void);
    queueMicrotask(() => {
      if (cancelado) return;
      limpar = (() => {
        if (paginaAtual > totalPaginas) {
          setPaginaAtual(totalPaginas);
        }
      })();
    });
    return () => {
      cancelado = true;
      limpar?.();
    };
  }, [paginaAtual, totalPaginas]);

  // =========================================================
  // FORMATAR DATA
  // =========================================================

  function formatarData(data: string | null) {
    if (!data) {
      return "—";
    }

    const valor = data.includes("T") ? data : `${data}T00:00:00`;

    return new Date(valor).toLocaleDateString("pt-BR");
  }

  // =========================================================
  // FORMATAR PESO
  // =========================================================

  function formatarPeso(peso: number) {
    return new Intl.NumberFormat(
      "pt-BR",

      {
        maximumFractionDigits: 2,
      },
    ).format(peso);
  }

  // =========================================================
  // STATUS
  // =========================================================

  function classeStatus(status: string) {
    const valor = status?.toUpperCase();

    if (valor === "CONCLUIDO" || valor === "CONCLUIDA") {
      return `
        bg-emerald-100
        text-emerald-700
      `;
    }

    if (valor === "CANCELADO" || valor === "CANCELADA") {
      return `
        bg-red-100
        text-red-700
      `;
    }

    return `
      bg-blue-100
      text-blue-700
    `;
  }

  // =========================================================
  // JSX
  // =========================================================

  return (
    <main
      className="
        min-h-screen
        bg-[#f4f7fb]
        px-5
        py-5
        text-slate-800
        md:px-9
      "
    >
      <div
        className="
          mx-auto
          max-w-[1500px]
        "
      >
        {/* ================================================= */}
        <ReboquesMotorista/>

        {/* VOLTAR */}
        {/* ================================================= */}

        <Link
          href="/PerfilMotorista"
          className="
            inline-flex
            items-center
            gap-2
            rounded-lg
            border
            border-slate-200
            bg-white
            px-4
            py-2.5
            text-sm
            font-bold
            text-[#10245d]
            shadow-sm
            transition
            hover:bg-slate-50
          "
        >
          <ArrowLeft size={18} />
          Voltar ao Perfil
        </Link>

        {/* ================================================= */}
        {/* TÍTULO */}
        {/* ================================================= */}

        <section
          className="
            mt-5
            flex
            items-center
            gap-4
          "
        >
          <div
            className="
              flex
              h-14
              w-14
              items-center
              justify-center
              rounded-xl
              border
              border-blue-100
              bg-blue-50
              text-blue-600
            "
          >
            <Truck size={29} />
          </div>

          <div>
            <h1
              className="
                text-3xl
                font-bold
                text-[#10245d]
              "
            >
              Minhas Viagens
            </h1>

            <p
              className="
                mt-1
                text-sm
                text-slate-500
              "
            >
              Acompanhe sua viagem atual, notificações da Central e seu
              histórico de viagens.
            </p>
          </div>
        </section>

        {/* ================================================= */}
        {/* ÁREA PRINCIPAL */}
        {/* ================================================= */}

        <section
          className="
            mt-5
            grid
            gap-4
            xl:grid-cols-[1.45fr_0.9fr]
          "
        >
          {/* ================================================= */}
          {/* VIAGEM ATUAL */}
          {/* ================================================= */}

          {carregando ? (
            <article
              className="
                rounded-2xl
                border
                border-slate-200
                bg-white
                p-6
                shadow-sm
              "
            >
              <p
                className="
                  text-sm
                  font-semibold
                  text-slate-500
                "
              >
                Carregando viagem...
              </p>
            </article>
          ) : erro ? (
            <article
              className="
                rounded-2xl
                border
                border-red-200
                bg-white
                p-6
                shadow-sm
              "
            >
              <p
                className="
                  font-semibold
                  text-red-600
                "
              >
                {erro}
              </p>
            </article>
          ) : !viagemAtual ? (
            <article
              className="
                rounded-2xl
                border
                border-slate-200
                bg-white
                p-6
                shadow-sm
              "
            >
              <div
                className="
                  flex
                  items-center
                  gap-4
                "
              >
                <div
                  className="
                    flex
                    h-14
                    w-14
                    items-center
                    justify-center
                    rounded-xl
                    bg-slate-100
                    text-slate-500
                  "
                >
                  <Truck size={28} />
                </div>

                <div>
                  <h2
                    className="
                      text-xl
                      font-bold
                      text-[#10245d]
                    "
                  >
                    Nenhuma viagem ativa
                  </h2>

                  <p
                    className="
                      mt-1
                      text-sm
                      text-slate-500
                    "
                  >
                    Quando você aceitar um serviço, ele aparecerá aqui.
                  </p>
                </div>
              </div>
            </article>
          ) : (
            <article
              className="
                rounded-2xl
                border
                border-slate-200
                bg-white
                p-6
                shadow-sm
              "
            >
              {/* TOPO */}

              <div
                className="
                  flex
                  flex-wrap
                  items-start
                  justify-between
                  gap-4
                "
              >
                <div
                  className="
                    flex
                    items-center
                    gap-4
                  "
                >
                  <div
                    className="
                      flex
                      h-14
                      w-14
                      items-center
                      justify-center
                      rounded-xl
                      bg-emerald-100
                      text-emerald-600
                    "
                  >
                    <Truck size={28} />
                  </div>

                  <div>
                    <h2
                      className="
                        text-xl
                        font-bold
                        text-[#10245d]
                      "
                    >
                      Viagem Atual
                    </h2>

                    <p
                      className="
                        mt-1
                        text-lg
                        font-bold
                        text-[#10245d]
                      "
                    >
                      #{String(viagemAtual.servicoId).padStart(5, "0")}
                    </p>
                  </div>
                </div>

                <div
                  className="
                    text-right
                  "
                >
                  <span
                    className="
                      inline-flex
                      items-center
                      gap-2
                      rounded-full
                      bg-emerald-100
                      px-4
                      py-2
                      text-xs
                      font-bold
                      text-emerald-700
                    "
                  >
                    <span
                      className="
                        h-2
                        w-2
                        rounded-full
                        bg-emerald-500
                      "
                    />

                    {viagemAtual.status}
                  </span>

                  <p
                    className="
                      mt-2
                      text-xs
                      text-slate-500
                    "
                  >
                    Aceito em {formatarData(viagemAtual.aceitoEm)}
                  </p>
                </div>
              </div>

              {/* ================================================= */}
              {/* ORIGEM / DESTINO */}
              {/* ================================================= */}

              <div
                className="
                  mt-6
                  grid
                  items-stretch
                  gap-3
                  lg:grid-cols-[1fr_auto_1fr_170px]
                "
              >
                <div
                  className="
                    flex
                    items-start
                    gap-3
                    rounded-xl
                    bg-slate-50
                    p-5
                  "
                >
                  <MapPin
                    size={25}
                    className="
                      shrink-0
                      text-blue-600
                    "
                  />

                  <div>
                    <p
                      className="
                        text-xs
                        font-semibold
                        text-slate-500
                      "
                    >
                      Origem
                    </p>

                    <p
                      className="
                        mt-1
                        font-bold
                        text-[#10245d]
                      "
                    >
                      {viagemAtual.origemCidade}
                      {" - "}
                      {viagemAtual.origemUf}
                    </p>

                    <p
                      className="
                        mt-1
                        text-sm
                        text-slate-500
                      "
                    >
                      {viagemAtual.origemLogradouro}
                      {", "}
                      {viagemAtual.origemNumero}
                      {" - "}
                      {viagemAtual.origemBairro}
                    </p>
                  </div>
                </div>

                <div
                  className="
                    hidden
                    items-center
                    justify-center
                    px-1
                    text-blue-500
                    lg:flex
                  "
                >
                  <span
                    className="
                      text-3xl
                      font-light
                    "
                  >
                    ›››
                  </span>
                </div>

                <div
                  className="
                    flex
                    items-start
                    gap-3
                    rounded-xl
                    bg-slate-50
                    p-5
                  "
                >
                  <MapPin
                    size={25}
                    className="
                      shrink-0
                      text-blue-600
                    "
                  />

                  <div>
                    <p
                      className="
                        text-xs
                        font-semibold
                        text-slate-500
                      "
                    >
                      Destino
                    </p>

                    <p
                      className="
                        mt-1
                        font-bold
                        text-[#10245d]
                      "
                    >
                      {viagemAtual.destinoCidade}
                      {" - "}
                      {viagemAtual.destinoUf}
                    </p>

                    <p
                      className="
                        mt-1
                        text-sm
                        text-slate-500
                      "
                    >
                      {viagemAtual.destinoLogradouro}
                      {", "}
                      {viagemAtual.destinoNumero}
                      {" - "}
                      {viagemAtual.destinoBairro}
                    </p>
                  </div>
                </div>

                <div
                  className="
                    flex
                    items-center
                    gap-3
                    rounded-xl
                    bg-slate-50
                    p-5
                  "
                >
                  <Route
                    size={25}
                    className="
                      text-blue-600
                    "
                  />

                  <div>
                    <p
                      className="
                        font-bold
                        text-blue-600
                      "
                    >
                      —
                    </p>

                    <p
                      className="
                        mt-1
                        text-xs
                        text-slate-500
                      "
                    >
                      Distância
                    </p>
                  </div>
                </div>
              </div>

              {/* ================================================= */}
              {/* CARGA */}
              {/* ================================================= */}

              <div
                className="
                  mt-4
                  grid
                  gap-3
                  sm:grid-cols-2
                  lg:grid-cols-4
                "
              >
                <div
                  className="
                    flex
                    items-center
                    gap-3
                    rounded-xl
                    bg-slate-50
                    p-4
                  "
                >
                  <Package
                    size={24}
                    className="
                      text-blue-600
                    "
                  />

                  <div>
                    <p
                      className="
                        text-xs
                        text-slate-500
                      "
                    >
                      Carga
                    </p>

                    <p
                      className="
                        font-bold
                        text-[#10245d]
                      "
                    >
                      {viagemAtual.tipoCarga}
                    </p>

                    <p
                      className="
                        text-xs
                        text-slate-400
                      "
                    >
                      {viagemAtual.descricaoCarga}
                    </p>
                  </div>
                </div>

                <div
                  className="
                    flex
                    items-center
                    gap-3
                    rounded-xl
                    bg-slate-50
                    p-4
                  "
                >
                  <Weight
                    size={24}
                    className="
                      text-blue-600
                    "
                  />

                  <div>
                    <p
                      className="
                        text-xs
                        text-slate-500
                      "
                    >
                      Peso
                    </p>

                    <p
                      className="
                        font-bold
                        text-[#10245d]
                      "
                    >
                      {formatarPeso(viagemAtual.pesoTotal)} kg
                    </p>
                  </div>
                </div>

                <div
                  className="
                    flex
                    items-center
                    gap-3
                    rounded-xl
                    bg-slate-50
                    p-4
                  "
                >
                  <Box
                    size={24}
                    className="
                      text-blue-600
                    "
                  />

                  <div>
                    <p
                      className="
                        text-xs
                        text-slate-500
                      "
                    >
                      Volumes
                    </p>

                    <p
                      className="
                        font-bold
                        text-[#10245d]
                      "
                    >
                      {viagemAtual.quantidadeVolumes}
                    </p>
                  </div>
                </div>

                <div
                  className="
                    flex
                    items-center
                    gap-3
                    rounded-xl
                    bg-slate-50
                    p-4
                  "
                >
                  <Building2
                    size={24}
                    className="
                      text-blue-600
                    "
                  />

                  <div>
                    <p
                      className="
                        text-xs
                        text-slate-500
                      "
                    >
                      Contratação
                    </p>

                    <p
                      className="
                        font-bold
                        text-[#10245d]
                      "
                    >
                      #{String(viagemAtual.contratacaoId).padStart(5, "0")}
                    </p>
                  </div>
                </div>
              </div>

              <ResumoAcompanhamento path={`/motorista/viagens/${viagemAtual.servicoId}/acompanhamento`} />
              <Link href="/PerfilMotorista/rotas" className="mt-4 inline-flex rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white">Abrir mapa e registrar chegada / saída</Link>

              {/* ================================================= */}
              {/* DATAS */}
              {/* ================================================= */}

              <div
                className="
                  mt-7
                  grid
                  gap-3
                  md:grid-cols-3
                "
              >
                <div
                  className="
                    flex
                    gap-3
                    rounded-xl
                    bg-slate-50
                    p-4
                  "
                >
                  <CalendarDays
                    size={23}
                    className="
                      text-blue-600
                    "
                  />

                  <div>
                    <p
                      className="
                        text-xs
                        text-slate-500
                      "
                    >
                      Data desejada
                    </p>

                    <p
                      className="
                        mt-1
                        text-sm
                        font-bold
                        text-[#10245d]
                      "
                    >
                      {formatarData(viagemAtual.dataDesejada)}
                    </p>

                    <p
                      className="
                        mt-1
                        text-xs
                        text-slate-400
                      "
                    >
                      {viagemAtual.periodoPreferencial ??
                        "Período não informado"}
                    </p>
                  </div>
                </div>

                <div
                  className="
                    flex
                    gap-3
                    rounded-xl
                    bg-slate-50
                    p-4
                  "
                >
                  <CalendarDays
                    size={23}
                    className="
                      text-blue-600
                    "
                  />

                  <div>
                    <p
                      className="
                        text-xs
                        text-slate-500
                      "
                    >
                      Serviço aceito
                    </p>

                    <p
                      className="
                        mt-1
                        text-sm
                        font-bold
                        text-[#10245d]
                      "
                    >
                      {formatarData(viagemAtual.aceitoEm)}
                    </p>
                  </div>
                </div>

                <div
                  className="
                    flex
                    gap-3
                    rounded-xl
                    bg-slate-50
                    p-4
                  "
                >
                  <Route
                    size={23}
                    className="
                      text-blue-600
                    "
                  />

                  <div>
                    <p
                      className="
                        text-xs
                        text-slate-500
                      "
                    >
                      Serviço
                    </p>

                    <p
                      className="
                        mt-1
                        text-sm
                        font-bold
                        text-[#10245d]
                      "
                    >
                      #{String(viagemAtual.servicoId).padStart(5, "0")}
                    </p>

                    <p
                      className="
                        mt-1
                        text-xs
                        text-slate-400
                      "
                    >
                      {viagemAtual.status}
                    </p>
                  </div>
                </div>
              </div>
            </article>
          )}

          {/* ================================================= */}
          {/* COLUNA DIREITA */}
          {/* ================================================= */}

          <div
            className="
              flex
              flex-col
              gap-4
            "
          >
            {/* ================================================= */}
            {/* CENTRAL */}
            {/* ================================================= */}

            <section
              className="
                flex-1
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
                  items-center
                  justify-between
                  gap-3
                "
              >
                <div
                  className="
                    flex
                    items-center
                    gap-3
                  "
                >
                  <Bell
                    size={22}
                    className="
                      text-blue-600
                    "
                  />

                  <h2
                    className="
                      text-lg
                      font-bold
                      text-[#10245d]
                    "
                  >
                    Notificações da Central
                  </h2>
                </div>

                <span
                  className="
                    rounded-full
                    bg-slate-100
                    px-3
                    py-1
                    text-xs
                    font-bold
                    text-slate-600
                  "
                >
                  0 não lidas
                </span>
              </div>

              <div
                className="
                  mt-5
                  rounded-xl
                  bg-slate-50
                  p-6
                  text-center
                "
              >
                <Bell
                  size={32}
                  className="
                    mx-auto
                    text-slate-400
                  "
                />

                <p
                  className="
                    mt-3
                    font-bold
                    text-[#10245d]
                  "
                >
                  Nenhuma notificação
                </p>

                <p
                  className="
                    mt-1
                    text-sm
                    text-slate-500
                  "
                >
                  As mensagens enviadas pela Central aparecerão aqui.
                </p>
              </div>
            </section>

            {/* ================================================= */}
            {/* AJUDA */}
            {/* ================================================= */}

            <section
              className="
                flex
                flex-wrap
                items-center
                justify-between
                gap-4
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
                  items-center
                  gap-4
                "
              >
                <Headphones
                  size={35}
                  className="
                    text-[#10245d]
                  "
                />

                <div>
                  <h3
                    className="
                      font-bold
                      text-[#10245d]
                    "
                  >
                    Precisa de ajuda?
                  </h3>

                  <p
                    className="
                      mt-1
                      text-sm
                      text-slate-500
                    "
                  >
                    Fale com a Central sempre que precisar.
                  </p>
                </div>
              </div>

              <Link
                href="/PerfilMotorista/central"
                className="
                  inline-flex
                  items-center
                  gap-2
                  rounded-lg
                  bg-[#0c3678]
                  px-5
                  py-3
                  text-sm
                  font-bold
                  text-white
                  transition
                  hover:bg-[#082b61]
                "
              >
                <MessageCircle size={18} />
                Abrir atendimento
              </Link>
            </section>
          </div>
        </section>

        {/* ================================================= */}
        {/* HISTÓRICO */}
        {/* ================================================= */}

        <section
          className="
            mt-4
            rounded-2xl
            border
            border-slate-200
            bg-white
            p-6
            shadow-sm
          "
        >
          <div
            className="
              flex
              items-center
              gap-4
            "
          >
            <Clock3
              size={35}
              className="
                text-[#10245d]
              "
            />

            <div>
              <h2
                className="
                  text-xl
                  font-bold
                  text-[#10245d]
                "
              >
                Histórico de Viagens
              </h2>

              <p
                className="
                  mt-1
                  text-sm
                  text-slate-500
                "
              >
                Suas viagens concluídas e canceladas.
              </p>
            </div>
          </div>

          {/* ================================================= */}
          {/* TABELA */}
          {/* ================================================= */}

          <div
            className="
              mt-5
              overflow-x-auto
            "
          >
            <table
              className="
                w-full
                min-w-[850px]
                border-collapse
                text-left
                text-sm
              "
            >
              <thead>
                <tr
                  className="
                    border
                    border-slate-200
                    bg-slate-50
                    text-xs
                    uppercase
                    text-slate-500
                  "
                >
                  <th
                    className="
                      px-4
                      py-3
                    "
                  >
                    ID
                  </th>

                  <th
                    className="
                      px-4
                      py-3
                    "
                  >
                    Origem
                  </th>

                  <th
                    className="
                      px-4
                      py-3
                    "
                  >
                    Destino
                  </th>

                  <th
                    className="
                      px-4
                      py-3
                    "
                  >
                    Carga
                  </th>

                  <th
                    className="
                      px-4
                      py-3
                    "
                  >
                    Data
                  </th>

                  <th
                    className="
                      px-4
                      py-3
                    "
                  >
                    Status
                  </th>
                </tr>
              </thead>

              <tbody>
                {carregando ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="
                        px-4
                        py-10
                        text-center
                        text-slate-500
                      "
                    >
                      Carregando histórico...
                    </td>
                  </tr>
                ) : historicoViagens.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="
                        px-4
                        py-10
                        text-center
                        text-slate-500
                      "
                    >
                      Nenhuma viagem concluída ou cancelada no histórico.
                    </td>
                  </tr>
                ) : (
                  viagensDaPagina.map((viagem, index) => (
                    <tr
                      key={viagem.servicoId}
                      className={`
                          border-b
                          border-slate-100
                          transition
                          hover:bg-blue-50
                          ${index % 2 === 0 ? "bg-white" : "bg-slate-50"}
                        `}
                    >
                      <td
                        className="
                            px-4
                            py-4
                            font-bold
                            text-[#10245d]
                          "
                      >
                        #{String(viagem.servicoId).padStart(5, "0")}
                        {viagem.status === "CONCLUIDO" && <a className="mt-2 block text-sm font-semibold text-blue-700 underline" href={`/PerfilMotorista/minhasViagens/${viagem.servicoId}`}>Ver detalhes</a>}
                      </td>

                      <td
                        className="
                            px-4
                            py-4
                          "
                      >
                        {viagem.origemCidade}
                        {" - "}
                        {viagem.origemUf}
                      </td>

                      <td
                        className="
                            px-4
                            py-4
                          "
                      >
                        {viagem.destinoCidade}
                        {" - "}
                        {viagem.destinoUf}
                      </td>

                      <td
                        className="
                            px-4
                            py-4
                          "
                      >
                        {viagem.tipoCarga}
                      </td>

                      <td
                        className="
                            px-4
                            py-4
                          "
                      >
                        {formatarData(viagem.dataDesejada)}
                      </td>

                      <td
                        className="
                            px-4
                            py-4
                          "
                      >
                        <span
                          className={`
                              rounded-full
                              px-3
                              py-1
                              text-xs
                              font-bold
                              ${classeStatus(viagem.status)}
                            `}
                        >
                          {viagem.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* ================================================= */}
          {/* PAGINAÇÃO REAL */}
          {/* ================================================= */}

          <div
            className="
              mt-4
              flex
              flex-wrap
              items-center
              justify-between
              gap-4
              border-t
              border-slate-100
              pt-4
            "
          >
            <p
              className="
                text-sm
                text-slate-500
              "
            >
              {historicoViagens.length === 0
                ? "Nenhuma viagem no histórico."
                : `Mostrando ${indiceInicial + 1} até ${Math.min(
                    indiceFinal,
                    historicoViagens.length,
                  )} de ${historicoViagens.length} viagem(ns)`}
            </p>

            {historicoViagens.length > ITENS_POR_PAGINA && (
              <div
                className="
                  flex
                  items-center
                  gap-1
                "
              >
                {/* ANTERIOR */}

                <button
                  type="button"
                  onClick={() =>
                    setPaginaAtual((paginaAnterior) =>
                      Math.max(1, paginaAnterior - 1),
                    )
                  }
                  disabled={paginaAtual === 1}
                  className="
                    flex
                    h-9
                    w-9
                    items-center
                    justify-center
                    rounded-lg
                    border
                    border-slate-200
                    bg-white
                    text-[#10245d]
                    transition
                    hover:bg-slate-50
                    disabled:cursor-not-allowed
                    disabled:opacity-40
                  "
                >
                  <ChevronLeft size={17} />
                </button>

                {/* NÚMEROS */}

                {Array.from(
                  {
                    length: totalPaginas,
                  },
                  (_, indice) => indice + 1,
                ).map((pagina) => (
                  <button
                    key={pagina}
                    type="button"
                    onClick={() => setPaginaAtual(pagina)}
                    className={`
                        h-9
                        min-w-9
                        rounded-lg
                        px-3
                        text-sm
                        font-bold
                        transition
                        ${
                          paginaAtual === pagina
                            ? `
                              bg-[#10245d]
                              text-white
                            `
                            : `
                              text-[#10245d]
                              hover:bg-slate-100
                            `
                        }
                      `}
                  >
                    {pagina}
                  </button>
                ))}

                {/* PRÓXIMA */}

                <button
                  type="button"
                  onClick={() =>
                    setPaginaAtual((paginaAnterior) =>
                      Math.min(totalPaginas, paginaAnterior + 1),
                    )
                  }
                  disabled={paginaAtual === totalPaginas}
                  className="
                    flex
                    h-9
                    w-9
                    items-center
                    justify-center
                    rounded-lg
                    border
                    border-slate-200
                    bg-white
                    text-[#10245d]
                    transition
                    hover:bg-slate-50
                    disabled:cursor-not-allowed
                    disabled:opacity-40
                  "
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
