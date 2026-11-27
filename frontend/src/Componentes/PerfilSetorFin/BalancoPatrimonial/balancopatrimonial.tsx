"use client";
import { mensagemApi } from "@/lib/api";

import { apiUrl } from "@/lib/api";
import Link from "next/link";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, CalendarDays, Loader2, Plus, Search } from "lucide-react";

// ============================================================
// TIPOS
// ============================================================

type TipoLancamento =
  | "RECEITA"
  | "CUSTO"
  | "DESPESA"
  | "IMPOSTO"
  | "ATIVO"
  | "PASSIVO"
  | "ESTORNO";

type SituacaoLancamento = "PENDENTE" | "CONFIRMADO" | "CANCELADO";

type RelatorioBalanco = {
  receitaBruta: number;
  estornos: number;
  saldoCaixa: number;
  custos: number;
  despesas: number;
  imposto: number;
  lucroPrejuizo: number;
  ativos: number;
  passivos: number;
  patrimonioLiquido: number;
};

type LancamentoHistorico = {
  id: number;
  tipo: TipoLancamento;
  descricao: string;
  valor: number;
  data: string;
  situacao: SituacaoLancamento;
  origem: string;
  simulado: boolean;
};

type RespostaPagina = {
  relatorio: RelatorioBalanco;
  historico: LancamentoHistorico[];
};

type NovoLancamento = {
  tipo: TipoLancamento | "";
  descricao: string;
  valor: string;
  data: string;
  chave: string;
};

// ============================================================
// FUNÇÕES AUXILIARES
// ============================================================

function formatarMoeda(valor?: number | null) {
  return (valor ?? 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function formatarData(data?: string | null) {
  if (!data) return "Não informado";

  const texto = data.includes("T") ? data.split("T")[0] : data;
  const partes = texto.split("-");

  if (partes.length !== 3) return data;

  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function traduzirTipo(tipo: TipoLancamento) {
  switch (tipo) {
    case "ESTORNO": return "Estorno";
    case "RECEITA":
      return "Receita";
    case "CUSTO":
      return "Custo";
    case "DESPESA":
      return "Despesa";
    case "IMPOSTO":
      return "Imposto";
    case "ATIVO":
      return "Ativo";
    case "PASSIVO":
      return "Passivo";
    default:
      return tipo;
  }
}

function traduzirSituacao(situacao: SituacaoLancamento) {
  switch (situacao) {
    case "PENDENTE":
      return "Pendente";
    case "CONFIRMADO":
      return "Confirmado";
    case "CANCELADO":
      return "Cancelado";
    default:
      return situacao;
  }
}

function classesTipo(tipo: TipoLancamento) {
  switch (tipo) {
    case "RECEITA":
      return "bg-emerald-100 text-emerald-700";
    case "CUSTO":
      return "bg-rose-100 text-rose-700";
    case "DESPESA":
      return "bg-red-100 text-red-700";
    case "IMPOSTO":
      return "bg-amber-100 text-amber-700";
    case "ATIVO":
      return "bg-blue-100 text-blue-700";
    case "PASSIVO":
      return "bg-violet-100 text-violet-700";
    default:
      return "bg-slate-100 text-slate-700";
  }
}

function classesSituacao(situacao: SituacaoLancamento) {
  switch (situacao) {
    case "CONFIRMADO":
      return "bg-emerald-100 text-emerald-700";
    case "PENDENTE":
      return "bg-amber-100 text-amber-700";
    case "CANCELADO":
      return "bg-rose-100 text-rose-700";
    default:
      return "bg-slate-100 text-slate-700";
  }
}

// ============================================================
// COMPONENTE
// ============================================================

export default function BalancoPatrimonial() {
  const enviando = useRef(false);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  const [relatorio, setRelatorio] = useState<RelatorioBalanco>({
    receitaBruta: 0,
    estornos: 0,
    saldoCaixa: 0,
    custos: 0,
    despesas: 0,
    imposto: 0,
    lucroPrejuizo: 0,
    ativos: 0,
    passivos: 0,
    patrimonioLiquido: 0,
  });

  const [historico, setHistorico] = useState<LancamentoHistorico[]>([]);

  const [novoLancamento, setNovoLancamento] = useState<NovoLancamento>({
    tipo: "",
    descricao: "",
    valor: "",
    data: "",
    chave: "",
  });

  async function carregarPagina() {
    try {
      setCarregando(true);
      setErro("");

      const token = sessionStorage.getItem("token");

      if (!token) {
        setErro("Token não encontrado. Faça login no Financeiro.");
        return;
      }

      const response = await fetch(
        apiUrl("/api/financeiro/balanco-patrimonial"),
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      if (!response.ok) {
        const mensagem = await mensagemApi(response);
        throw new Error(mensagem || "Erro ao carregar balanço patrimonial.");
      }

      const dados: RespostaPagina = await response.json();
      setRelatorio(dados.relatorio);
      setHistorico(dados.historico);
    } catch (error) {
      console.error("Erro ao carregar balanço patrimonial:", error);
      setErro(error instanceof Error ? error.message : "Não foi possível carregar o balanço patrimonial.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    let cancelado = false;
    let limpar: void | (() => void);
    queueMicrotask(() => {
      if (cancelado) return;
      limpar = (() => {
        carregarPagina();
      })();
    });
    return () => {
      cancelado = true;
      limpar?.();
    };
  }, []);

  const historicoFiltrado = useMemo(() => {
    const termo = busca.trim().toLowerCase();

    if (!termo) return historico;

    return historico.filter((item) => {
      return (
        traduzirTipo(item.tipo).toLowerCase().includes(termo) ||
        item.descricao.toLowerCase().includes(termo) ||
        traduzirSituacao(item.situacao).toLowerCase().includes(termo)
      );
    });
  }, [busca, historico]);

  function atualizarCampo(campo: keyof NovoLancamento, valor: string) {
    setNovoLancamento((estadoAnterior) => ({
      ...estadoAnterior,
      [campo]: valor,
      chave: "",
    }));
  }

  async function adicionarLancamento(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (enviando.current) return;
    setErro("");
    setSucesso("");

    if (!novoLancamento.tipo) {
      setErro("Selecione o tipo do lançamento.");
      return;
    }

    if (!novoLancamento.descricao.trim()) {
      setErro("Informe a descrição do lançamento.");
      return;
    }

    if (!novoLancamento.valor.trim()) {
      setErro("Informe o valor do lançamento.");
      return;
    }

    if (!novoLancamento.data) {
      setErro("Informe a data do lançamento.");
      return;
    }

    enviando.current = true;
    try {
      setSalvando(true);

      const token = sessionStorage.getItem("token");

      if (!token) {
        setErro("Sessão expirada. Faça login novamente.");
        return;
      }

      const textoValor = novoLancamento.valor.trim();
      const normalizado = textoValor.includes(",") ? textoValor.replace(/\./g, "").replace(",", ".") : textoValor;
      const valorNormalizado = Number(normalizado);
      if (!/^\d+(\.\d{1,2})?$/.test(normalizado) || valorNormalizado <= 0 || valorNormalizado > 999999999999.99) {
        throw new Error("Informe um valor positivo com até duas casas decimais.");
      }
      const chave = novoLancamento.chave || crypto.randomUUID();
      setNovoLancamento(atual => ({ ...atual, chave }));

      const response = await fetch(
        apiUrl("/api/financeiro/balanco-patrimonial/lancamentos"),
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            tipo: novoLancamento.tipo,
            descricao: novoLancamento.descricao.trim(),
            valor: valorNormalizado,
            data: novoLancamento.data,
            chave,
          }),
        },
      );

      if (!response.ok) {
        const mensagem = await mensagemApi(response);
        throw new Error(mensagem || "Não foi possível adicionar o lançamento.");
      }

      setSucesso("Lançamento adicionado com sucesso.");
      setNovoLancamento({
        tipo: "",
        descricao: "",
        valor: "",
        data: "",
        chave: "",
      });

      await carregarPagina();
    } catch (error) {
      console.error("Erro ao adicionar lançamento:", error);
      setErro(error instanceof Error ? error.message : "Não foi possível adicionar o lançamento.");
    } finally {
      enviando.current = false;
      setSalvando(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-6 md:px-6">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/PerfilSetorFin"
          className="mb-6 inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 shadow-sm transition-all duration-200 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 hover:shadow-md"
        >
          <ArrowLeft size={18} />
          Voltar ao Financeiro
        </Link>

        <div className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight text-slate-950 md:text-6xl">
            Balanço Patrimonial
          </h1>
          <p className="mt-3 max-w-4xl text-lg text-slate-600">
            Visão gerencial acumulada. Pagamentos e estornos são integrados automaticamente.
            Simulações não movimentam dinheiro real. Ativos e passivos manuais representam saldos adicionais, sem movimentação de caixa.
          </p>
        </div>

        <button type="button" onClick={() => void carregarPagina()} disabled={carregando || salvando} className="mb-5 rounded-xl bg-blue-600 px-4 py-2 font-semibold text-white disabled:opacity-50">Atualizar relatório</button>
        {erro ? (
          <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {erro}
          </div>
        ) : null}

        {sucesso ? (
          <div className="mb-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {sucesso}
          </div>
        ) : null}

        {carregando ? (
          <div className="rounded-3xl border border-slate-200 bg-white px-5 py-10 shadow-sm">
            <div className="flex items-center justify-center gap-3 text-slate-500">
              <Loader2 size={20} className="animate-spin" />
              Carregando balanço patrimonial...
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
              {/* NOVO LANCAMENTO */}
              <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="text-3xl font-bold text-slate-950">
                  Novo Lançamento
                </h2>
                <p className="mt-2 text-lg text-slate-600">
                  Registre lançamentos manuais de simulação. Pagamentos e estornos de contratações já entram automaticamente; não os cadastre novamente.
                </p>

                <form onSubmit={adicionarLancamento} className="mt-6 space-y-5">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-800">
                      Tipo
                    </label>
                    <select
                      value={novoLancamento.tipo}
                      onChange={(event) =>
                        atualizarCampo("tipo", event.target.value)
                      }
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-base text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    >
                      <option value="">Selecione o tipo</option>
                      <option value="RECEITA">Receita</option>
                      <option value="CUSTO">Custo</option>
                      <option value="DESPESA">Despesa</option>
                      <option value="IMPOSTO">Imposto</option>
                      <option value="ATIVO">Ativo</option>
                      <option value="PASSIVO">Passivo</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-800">
                      Descrição
                    </label>
                    <input
                      type="text"
                      value={novoLancamento.descricao}
                      onChange={(event) =>
                        atualizarCampo("descricao", event.target.value)
                      }
                      placeholder="Digite a descrição do lançamento"
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-base text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-800">
                        Valor (R$)
                      </label>
                      <div className="flex overflow-hidden rounded-2xl border border-slate-200 bg-white focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100">
                        <span className="flex items-center border-r border-slate-200 px-4 text-lg text-slate-700">
                          R$
                        </span>
                        <input
                          type="text"
                          value={novoLancamento.valor}
                          onChange={(event) =>
                            atualizarCampo("valor", event.target.value)
                          }
                          placeholder="0,00"
                          className="w-full bg-transparent px-4 py-4 text-base text-slate-700 outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-800">
                        Data
                      </label>
                      <div className="relative">
                        <input
                          type="date"
                          value={novoLancamento.data}
                          onChange={(event) =>
                            atualizarCampo("data", event.target.value)
                          }
                          className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 pr-12 text-base text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                        />
                        <CalendarDays
                          size={20}
                          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-500"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={salvando}
                    className="inline-flex w-full items-center justify-center gap-3 rounded-2xl bg-blue-600 px-6 py-4 text-base font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {salvando ? (
                      <Loader2 size={20} className="animate-spin" />
                    ) : (
                      <Plus size={20} />
                    )}
                    {salvando ? "Adicionando..." : "Adicionar"}
                  </button>
                </form>
              </section>

              {/* RELATORIO */}
              <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="text-3xl font-bold text-slate-950">Relatório</h2>
                <p className="mt-2 text-lg text-slate-600">
                  Resumo do resultado financeiro da NEXORA.
                </p>

                <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200">
                  <table className="min-w-full">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-4 py-4 text-left text-sm font-semibold text-slate-600">
                          Descrição
                        </th>
                        <th className="px-4 py-4 text-right text-sm font-semibold text-slate-600">
                          Valor (R$)
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <LinhaRelatorio
                        label="Receita Bruta"
                        valor={relatorio.receitaBruta}
                        cor="positivo"
                      />
                      <LinhaRelatorio
                        label="(-) Custos"
                        valor={relatorio.custos}
                        cor="negativo"
                      />
                      <LinhaRelatorio
                        label="(-) Despesas"
                        valor={relatorio.despesas}
                        cor="negativo"
                      />
                      <LinhaRelatorio
                        label="(-) Imposto"
                        valor={relatorio.imposto}
                        cor="negativo"
                      />
                      <LinhaRelatorio label="(-) Estornos" valor={relatorio.estornos} cor="negativo" />
                      <LinhaRelatorio
                        destaque
                        label="Lucro / Prejuízo"
                        valor={relatorio.lucroPrejuizo}
                        cor={
                          relatorio.lucroPrejuizo >= 0
                            ? "principal"
                            : "negativo"
                        }
                      />
                    </tbody>
                  </table>
                </div>

                <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200">
                  <table className="min-w-full">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-4 py-4 text-left text-sm font-semibold text-slate-600">
                          Balanço
                        </th>
                        <th className="px-4 py-4 text-right text-sm font-semibold text-slate-600">
                          Valor (R$)
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <LinhaRelatorio label="Saldo de caixa" valor={relatorio.saldoCaixa} cor="neutro" />
                      <LinhaRelatorio
                        label="Ativos (caixa + saldos manuais)"
                        valor={relatorio.ativos}
                        cor="neutro"
                      />
                      <LinhaRelatorio
                        label="Passivos"
                        valor={relatorio.passivos}
                        cor="neutro"
                      />
                      <LinhaRelatorio
                        destaque
                        label="Patrimônio Líquido"
                        valor={relatorio.patrimonioLiquido}
                        cor="principal"
                      />
                    </tbody>
                  </table>
                </div>
              </section>
            </div>

            {/* HISTORICO / AUDITORIA */}
            <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div>
                  <h2 className="text-3xl font-bold text-slate-950">
                    Histórico de Lançamentos
                  </h2>
                  <p className="mt-2 text-lg text-slate-600">
                    Acompanhe todos os lançamentos financeiros cadastrados.
                  </p>
                </div>

                <div className="relative w-full md:max-w-sm">
                  <Search
                    size={18}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    value={busca}
                    onChange={(event) => setBusca(event.target.value)}
                    placeholder="Buscar por descrição..."
                    className="w-full rounded-2xl border border-slate-200 bg-white py-4 pl-12 pr-4 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div className="mt-5 overflow-x-auto">
                <table className="min-w-full overflow-hidden rounded-2xl border border-slate-200">
                  <thead className="bg-slate-50 text-left">
                    <tr>
                      <th className="px-4 py-4 text-sm font-semibold text-slate-600">
                        Tipo
                      </th>
                      <th className="px-4 py-4 text-sm font-semibold text-slate-600">
                        Descrição
                      </th>
                      <th className="px-4 py-4 text-sm font-semibold text-slate-600">
                        Valor (R$)
                      </th>
                      <th className="px-4 py-4 text-sm font-semibold text-slate-600">
                        Data
                      </th>
                      <th className="px-4 py-4 text-sm font-semibold text-slate-600">
                        Situação
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {historicoFiltrado.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-4 py-10 text-center text-sm text-slate-500"
                        >
                          Nenhum lançamento encontrado.
                        </td>
                      </tr>
                    ) : (
                      historicoFiltrado.map((item) => (
                        <tr key={item.id} className="border-t border-slate-200">
                          <td className="px-4 py-4">
                            <span
                              className={`inline-flex rounded-full px-4 py-2 text-sm font-semibold ${classesTipo(item.tipo)}`}
                            >
                              {traduzirTipo(item.tipo)}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-base text-slate-700">
                            {item.descricao}
                            <p className="mt-1 text-sm text-slate-500">{item.origem} · {item.simulado ? "Simulado" : "Confirmação manual"}</p>
                          </td>
                          <td
                            className={`px-4 py-4 text-base font-medium ${item.tipo === "RECEITA" || item.tipo === "ATIVO" ? "text-emerald-700" : "text-red-600"}`}
                          >
                            {formatarMoeda(item.valor)}
                          </td>
                          <td className="px-4 py-4 text-base text-slate-700">
                            {formatarData(item.data)}
                          </td>
                          <td className="px-4 py-4">
                            <span
                              className={`inline-flex rounded-full px-4 py-2 text-sm font-semibold ${classesSituacao(item.situacao)}`}
                            >
                              {traduzirSituacao(item.situacao)}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}

type LinhaRelatorioProps = {
  label: string;
  valor: number;
  cor: "positivo" | "negativo" | "principal" | "neutro";
  destaque?: boolean;
};

function LinhaRelatorio({
  label,
  valor,
  cor,
  destaque = false,
}: LinhaRelatorioProps) {
  const corValor =
    cor === "positivo"
      ? "text-emerald-700"
      : cor === "negativo"
        ? "text-red-600"
        : cor === "principal"
          ? "text-blue-700"
          : "text-slate-800";

  return (
    <tr className={`${destaque ? "bg-blue-50" : ""} border-t border-slate-200`}>
      <td
        className={`px-4 py-4 ${destaque ? "text-xl font-bold text-slate-950" : "text-lg text-slate-800"}`}
      >
        {label}
      </td>
      <td
        className={`px-4 py-4 text-right ${destaque ? "text-xl font-bold" : "text-lg font-medium"} ${corValor}`}
      >
        {formatarMoeda(valor)}
      </td>
    </tr>
  );
}
