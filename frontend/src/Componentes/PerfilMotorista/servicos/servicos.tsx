"use client";
import ReboquesMotorista from "@/Componentes/PerfilMotorista/servicos/ReboquesMotorista";
import { mensagemApi } from "@/lib/api";

import { apiUrl } from "@/lib/api";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  FileText,
  MapPin,
  Package,
  Search,
  Truck,
  Weight,
  X,
} from "lucide-react";

// =========================================================
// TIPO DO SERVIÇO RECEBIDO DO BACKEND
// =========================================================

type Servico = {
  servicoId: number;
  contratacaoId: number;
  status: string;
  aceitoEm: string | null;

  origemCidade: string;
  origemUf: string;

  destinoCidade: string;
  destinoUf: string;

  tipoCarga: string;
  descricaoCarga: string;
  pesoTotal: number;
  quantidadeVolumes: number;

  dataDesejada: string;
  periodoPreferencial: string | null;
  observacoes: string | null;
};

export default function Servicos() {
  // =======================================================
  // ESTADOS
  // =======================================================

  const [pesquisa, setPesquisa] = useState("");
  const [servicos, setServicos] = useState<Servico[]>([]);
  const [servicoSelecionado, setServicoSelecionado] = useState<Servico | null>(
    null,
  );

  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [aceitando, setAceitando] = useState(false);

  // =======================================================
  // BUSCAR SERVIÇOS DISPONÍVEIS
  // =======================================================

  useEffect(() => {
    async function carregarServicos() {
      try {
        setCarregando(true);
        setErro("");

        const token = sessionStorage.getItem("token");

        if (!token) {
          setErro("Sessão expirada. Faça login novamente.");
          return;
        }

        const response = await fetch(
          apiUrl("/api/motorista/servicos/disponiveis"),
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (!response.ok) {
          const mensagem = await mensagemApi(response);
          throw new Error(
            mensagem || "Não foi possível carregar os serviços disponíveis.",
          );
        }

        const dados: Servico[] = await response.json();
        setServicos(dados);
      } catch (error) {
        console.error("Erro ao carregar serviços:", error);
        setErro(error instanceof Error?error.message:"Não foi possível carregar os serviços disponíveis.");
      } finally {
        setCarregando(false);
      }
    }

    carregarServicos();
  }, []);

  // =======================================================
  // PESQUISA
  // =======================================================

  const servicosFiltrados = useMemo(() => {
    const texto = pesquisa.trim().toLowerCase();

    if (!texto) {
      return servicos;
    }

    return servicos.filter((servico) => {
      return (
        String(servico.servicoId).includes(texto) ||
        String(servico.contratacaoId).includes(texto) ||
        servico.origemCidade.toLowerCase().includes(texto) ||
        servico.origemUf.toLowerCase().includes(texto) ||
        servico.destinoCidade.toLowerCase().includes(texto) ||
        servico.destinoUf.toLowerCase().includes(texto) ||
        servico.tipoCarga.toLowerCase().includes(texto) ||
        servico.descricaoCarga.toLowerCase().includes(texto)
      );
    });
  }, [pesquisa, servicos]);

  // =======================================================
  // ACEITAR SERVIÇO
  // =======================================================

  async function aceitarServico() {
    if (!servicoSelecionado || aceitando) {
      return;
    }

    try {
      setAceitando(true);

      const token = sessionStorage.getItem("token");

      if (!token) {
        alert("Sessão expirada. Faça login novamente.");
        return;
      }

      const response = await fetch(apiUrl("/api/motorista/servicos/aceitar"), {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contratacaoId: servicoSelecionado.contratacaoId,
        }),
      });

      if (!response.ok) {
        const mensagem = await mensagemApi(response);
        throw new Error(mensagem || "Não foi possível aceitar o serviço.");
      }

      await response.json();

      setServicos((listaAtual) =>
        listaAtual.filter(
          (servico) => servico.servicoId !== servicoSelecionado.servicoId,
        ),
      );

      setServicoSelecionado(null);

      alert(
        `Serviço #${String(servicoSelecionado.servicoId).padStart(
          5,
          "0",
        )} aceito com sucesso!`,
      );
    } catch (error) {
      console.error("Erro ao aceitar serviço:", error);

      const mensagem =
        error instanceof Error
          ? error.message
          : "Não foi possível aceitar o serviço.";

      alert(mensagem);
    } finally {
      setAceitando(false);
    }
  }

  // =======================================================
  // FORMATAÇÕES
  // =======================================================

  function formatarPeso(peso: number) {
    return `${new Intl.NumberFormat("pt-BR", {
      maximumFractionDigits: 2,
    }).format(peso)} kg`;
  }

  function formatarData(data: string | null) {
    if (!data) {
      return "—";
    }

    const partes = data.split("-");

    if (partes.length === 3) {
      return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }

    return data;
  }

  function formatarId(id: number) {
    return String(id).padStart(5, "0");
  }

  // =======================================================
  // TELA
  // =======================================================

  return (
    <main className="min-h-screen bg-slate-100 px-6 py-8 text-slate-800 md:px-10">
      <div className="mx-auto max-w-[1200px]">
        {/* VOLTAR */}
        <Link
          href="/PerfilMotorista"
          className="mb-6 inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-blue-300 hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Voltar ao Perfil
        </Link>

        {/* CABEÇALHO */}
        <div>
          <h1 className="text-[32px] font-bold text-[#10245d]">
            Serviços Disponíveis
          </h1>

          <p className="mt-1 text-[15px] text-slate-500">
            Escolha um serviço para visualizar os detalhes e aceitar.
          </p>
        </div>

        <ReboquesMotorista/>

        {/* PESQUISA */}
        <div className="relative mt-7 max-w-[760px]">
          <Search
            size={20}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={pesquisa}
            onChange={(event) => setPesquisa(event.target.value)}
            placeholder="Pesquisar por origem, destino, carga ou ID..."
            className="h-12 w-full rounded-lg border border-slate-300 bg-white pl-12 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        {/* CARREGANDO */}
        {carregando && (
          <div className="mt-7 rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-500 shadow-sm">
            Carregando serviços disponíveis...
          </div>
        )}

        {/* ERRO */}
        {!carregando && erro && (
          <div className="mt-7 rounded-xl border border-red-200 bg-white p-6 font-semibold text-red-600 shadow-sm">
            {erro}
          </div>
        )}

        {/* CARDS */}
        {!carregando && !erro && (
          <section className="mt-7 space-y-5">
            {servicosFiltrados.map((servico) => (
              <article
                key={servico.servicoId}
                onClick={() => setServicoSelecionado(servico)}
                className="cursor-pointer rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-[2px] hover:border-blue-300 hover:shadow-md"
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold text-slate-500">
                      FRETE #{formatarId(servico.servicoId)}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Contratação #{formatarId(servico.contratacaoId)}
                    </p>
                  </div>

                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                    {servico.status || "DISPONÍVEL"}
                  </span>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3 text-[18px] font-bold text-[#10245d]">
                  <MapPin size={21} className="text-blue-600" />

                  <span>
                    {servico.origemCidade} - {servico.origemUf}
                  </span>

                  <ArrowRight size={19} className="text-slate-400" />

                  <span>
                    {servico.destinoCidade} - {servico.destinoUf}
                  </span>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-x-10 gap-y-3 text-sm text-slate-600">
                  <div className="flex items-center gap-2">
                    <Package size={18} />
                    <span>
                      Carga: <strong>{servico.tipoCarga}</strong>
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Weight size={18} />
                    <span>
                      Peso: <strong>{formatarPeso(servico.pesoTotal)}</strong>
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <CalendarDays size={18} />
                    <span>
                      Data desejada:{" "}
                      <strong>{formatarData(servico.dataDesejada)}</strong>
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex justify-end">
                  <span className="font-semibold text-blue-600">
                    Ver detalhes →
                  </span>
                </div>
              </article>
            ))}

            {servicosFiltrados.length === 0 && (
              <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-500 shadow-sm">
                Nenhum serviço disponível no momento.
              </div>
            )}
          </section>
        )}
      </div>

      {/* ===================================================== */}
      {/* MODAL */}
      {/* ===================================================== */}

      {servicoSelecionado && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[1px]">
          <div className="grid max-h-[92vh] w-full max-w-[1000px] overflow-y-auto rounded-2xl bg-white shadow-2xl lg:grid-cols-[300px_minmax(0,1fr)]">
            {/* COLUNA ESQUERDA */}
            <aside className="bg-gradient-to-b from-blue-50 to-slate-50 p-7">
              <p className="text-sm font-bold text-slate-500">FRETE</p>

              <h2 className="mt-1 text-[38px] font-bold text-[#10245d]">
                #{formatarId(servicoSelecionado.servicoId)}
              </h2>

              <span className="mt-3 inline-flex rounded-full bg-emerald-100 px-4 py-1.5 text-xs font-bold text-emerald-700">
                {servicoSelecionado.status || "DISPONÍVEL"}
              </span>

              <div className="mt-8 flex gap-3">
                <Truck size={27} className="shrink-0 text-blue-600" />

                <div>
                  <p className="font-bold text-[#10245d]">
                    Transporte rodoviário
                  </p>

                  <p className="mt-1 text-sm leading-5 text-slate-500">
                    Confira os dados antes de aceitar o serviço.
                  </p>
                </div>
              </div>

              <div className="my-7 border-t border-slate-200" />

              <div className="flex gap-3">
                <Building2 size={23} className="shrink-0 text-blue-600" />

                <div>
                  <p className="text-xs font-bold text-slate-400">
                    CONTRATAÇÃO
                  </p>

                  <p className="mt-1 font-bold text-[#10245d]">
                    #{formatarId(servicoSelecionado.contratacaoId)}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <CalendarDays size={23} className="shrink-0 text-blue-600" />

                <div>
                  <p className="text-xs font-bold text-slate-400">
                    DATA DESEJADA
                  </p>

                  <p className="mt-1 font-semibold text-[#10245d]">
                    {formatarData(servicoSelecionado.dataDesejada)}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <Package size={23} className="shrink-0 text-blue-600" />

                <div>
                  <p className="text-xs font-bold text-slate-400">
                    TIPO DE CARGA
                  </p>

                  <p className="mt-1 font-bold text-[#10245d]">
                    {servicoSelecionado.tipoCarga}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <Weight size={23} className="shrink-0 text-blue-600" />

                <div>
                  <p className="text-xs font-bold text-slate-400">PESO TOTAL</p>

                  <p className="mt-1 font-bold text-[#10245d]">
                    {formatarPeso(servicoSelecionado.pesoTotal)}
                  </p>
                </div>
              </div>
            </aside>

            {/* CONTEÚDO PRINCIPAL */}
            <section className="flex flex-col">
              <div className="flex-1 p-7">
                <div className="flex items-start justify-between gap-5">
                  <div>
                    <h2 className="text-[28px] font-bold text-[#10245d]">
                      Detalhes do Serviço
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Confira todas as informações do frete antes de aceitar.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setServicoSelecionado(null)}
                    className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                  >
                    <X size={24} />
                  </button>
                </div>

                {/* ORIGEM / DESTINO */}
                <div className="mt-7 grid items-center gap-4 md:grid-cols-[1fr_auto_1fr]">
                  <div className="rounded-xl bg-slate-50 p-5">
                    <div className="flex gap-3">
                      <MapPin size={25} className="shrink-0 text-blue-600" />

                      <div>
                        <p className="text-xs font-bold text-slate-400">
                          ORIGEM
                        </p>

                        <p className="mt-2 font-bold text-[#10245d]">
                          {servicoSelecionado.origemCidade} -{" "}
                          {servicoSelecionado.origemUf}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="hidden items-center gap-2 text-blue-600 md:flex">
                    <Truck size={22} />
                    <ArrowRight size={25} />
                  </div>

                  <div className="rounded-xl bg-slate-50 p-5">
                    <div className="flex gap-3">
                      <MapPin size={25} className="shrink-0 text-blue-600" />

                      <div>
                        <p className="text-xs font-bold text-slate-400">
                          DESTINO
                        </p>

                        <p className="mt-2 font-bold text-[#10245d]">
                          {servicoSelecionado.destinoCidade} -{" "}
                          {servicoSelecionado.destinoUf}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="my-7 border-t border-slate-200" />

                {/* CARGA + DATA */}
                <div className="grid gap-8 md:grid-cols-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <Package size={22} className="text-blue-600" />
                      <h3 className="font-bold text-[#10245d]">
                        Informações da Carga
                      </h3>
                    </div>

                    <div className="mt-4 space-y-3 text-sm">
                      <div className="flex justify-between gap-5 border-b border-slate-100 pb-2">
                        <span className="text-slate-500">Tipo de carga</span>
                        <strong>{servicoSelecionado.tipoCarga}</strong>
                      </div>

                      <div className="flex justify-between gap-5 border-b border-slate-100 pb-2">
                        <span className="text-slate-500">Descrição</span>
                        <strong className="text-right">
                          {servicoSelecionado.descricaoCarga}
                        </strong>
                      </div>

                      <div className="flex justify-between gap-5 border-b border-slate-100 pb-2">
                        <span className="text-slate-500">Peso total</span>
                        <strong>
                          {formatarPeso(servicoSelecionado.pesoTotal)}
                        </strong>
                      </div>

                      <div className="flex justify-between gap-5 pb-2">
                        <span className="text-slate-500">Volumes</span>
                        <strong>{servicoSelecionado.quantidadeVolumes}</strong>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <CalendarDays size={22} className="text-blue-600" />
                      <h3 className="font-bold text-[#10245d]">
                        Data e Período
                      </h3>
                    </div>

                    <div className="mt-4 space-y-3 text-sm">
                      <div className="flex justify-between gap-5 border-b border-slate-100 pb-2">
                        <span className="text-slate-500">Data desejada</span>
                        <strong>
                          {formatarData(servicoSelecionado.dataDesejada)}
                        </strong>
                      </div>

                      <div className="flex justify-between gap-5 pb-2">
                        <span className="text-slate-500">
                          Período preferencial
                        </span>
                        <strong>
                          {servicoSelecionado.periodoPreferencial ||
                            "Não informado"}
                        </strong>
                      </div>
                    </div>
                  </div>
                </div>

                {/* OBSERVAÇÕES */}
                <div className="mt-7 rounded-xl bg-blue-50/70 p-5">
                  <div className="flex items-start gap-3">
                    <FileText
                      size={22}
                      className="mt-0.5 shrink-0 text-blue-600"
                    />

                    <div>
                      <p className="text-sm font-bold text-[#10245d]">
                        Observações do Cliente
                      </p>

                      <p className="mt-2 text-sm leading-6 text-slate-600">
                        {servicoSelecionado.observacoes ||
                          "Nenhuma observação informada."}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* BOTÕES */}
              <div className="flex justify-end gap-3 border-t border-slate-200 bg-white p-5">
                <button
                  type="button"
                  disabled={aceitando}
                  onClick={() => setServicoSelecionado(null)}
                  className="min-w-[140px] rounded-lg border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Fechar
                </button>

                <button
                  type="button"
                  onClick={aceitarServico}
                  disabled={aceitando}
                  className="flex min-w-[190px] items-center justify-center gap-2 rounded-lg bg-orange-500 px-6 py-3 font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <CheckCircle2 size={20} />
                  {aceitando ? "Aceitando..." : "Aceitar serviço"}
                </button>
              </div>
            </section>
          </div>
        </div>
      )}
    </main>
  );
}
