"use client";

import { apiUrl } from "@/lib/api";
import {
  useEffect,
  useMemo,
  useState,
  type ReactNode,
  type FormEvent,
} from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  Loader2,
  ReceiptText,
  Search,
  Wallet,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";

// =========================================================
// FLUXO DE CAIXA — DADOS REAIS DO BACKEND
// Valores financeiros devem ser calculados e gravados
// no backend usando BigDecimal (não double/float).
// =========================================================

type ValorMonetario = number | string;

type Receita = {
  id: number;
  data: string;
  origem: string;
  simulado: boolean;
  descricao: string;
  valor: ValorMonetario;
};

type Despesa = {
  id: number;
  data: string;
  descricao: string;
  categoria: string;
  simulado: boolean;
  valor: ValorMonetario;
};

type ResumoMensal = {
  mes: number; // 1 a 12
  receitas: ValorMonetario;
  despesas: ValorMonetario;
};

type FluxoCaixaResponse = {
  saldoInicial: ValorMonetario;
  saldoFinal: ValorMonetario;
  receitas: Receita[];
  despesas: Despesa[];
  resumoAnual: ResumoMensal[];
};

const MESES = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

const MESES_CURTOS = [
  "Jan",
  "Fev",
  "Mar",
  "Abr",
  "Mai",
  "Jun",
  "Jul",
  "Ago",
  "Set",
  "Out",
  "Nov",
  "Dez",
];


// O backend retorna valores numéricos em JSON, como 1200.50.
// Convertemos para centavos para somar sem erros de ponto flutuante.
function paraCentavos(valor: ValorMonetario) {
  const numero = Number(valor);
  if (!Number.isFinite(numero)) {
    throw new Error("O backend retornou um valor financeiro inválido.");
  }
  return Math.round(numero * 100);
}

function moeda(centavos: number) {
  return (centavos / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function dataBR(data: string) {
  const partes = data.slice(0, 10).split("-");
  if (partes.length !== 3) return data;
  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function validarResposta(valor: unknown): asserts valor is FluxoCaixaResponse {
  if (!valor || typeof valor !== "object") {
    throw new Error("Resposta inválida do Fluxo de Caixa.");
  }

  const dados = valor as Partial<FluxoCaixaResponse>;
  if (
    !Array.isArray(dados.receitas) ||
    !Array.isArray(dados.despesas) ||
    !Array.isArray(dados.resumoAnual)
  ) {
    throw new Error("A API não retornou as listas financeiras esperadas.");
  }

  for (const receita of dados.receitas) {
    if (
      typeof receita.id !== "number" ||
      typeof receita.data !== "string" ||
      typeof receita.origem !== "string" ||
      typeof receita.descricao !== "string"
    ) {
      throw new Error("Dados de receita incompletos no backend.");
    }
    paraCentavos(receita.valor);
  }

  for (const despesa of dados.despesas) {
    if (
      typeof despesa.id !== "number" ||
      typeof despesa.data !== "string" ||
      typeof despesa.descricao !== "string" ||
      typeof despesa.categoria !== "string"
    ) {
      throw new Error("Dados de despesa incompletos no backend.");
    }
    paraCentavos(despesa.valor);
  }

  for (const item of dados.resumoAnual) {
    if (!Number.isInteger(item.mes) || item.mes < 1 || item.mes > 12) {
      throw new Error("Resumo anual inválido no backend.");
    }
    paraCentavos(item.receitas);
    paraCentavos(item.despesas);
  }
}

function CabecalhoTabela({ children }: { children: ReactNode }) {
  return (
    <th className="whitespace-nowrap bg-slate-100 px-4 py-3 text-left text-xs font-semibold text-slate-700 sm:text-sm">
      {children}
    </th>
  );
}

export default function FluxoCaixa() {
  const [mesEscolhido, setMesEscolhido] = useState(
    () => new Date().getMonth() + 1,
  );
  const [anoEscolhido, setAnoEscolhido] = useState(() =>
    new Date().getFullYear(),
  );
  const [periodoAplicado, setPeriodoAplicado] = useState(() => ({
    mes: new Date().getMonth() + 1,
    ano: new Date().getFullYear(),
  }));

  const [dados, setDados] = useState<FluxoCaixaResponse | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const anosDisponiveis = useMemo(() => {
    const atual = new Date().getFullYear();
    return Array.from({ length: 9 }, (_, indice) => atual - 6 + indice);
  }, []);

  // ---------------------------------------------------------
  // CONSULTAR A API (NENHUM ARRAY DE VALORES FICTÍCIOS)
  // ---------------------------------------------------------
  useEffect(() => {
    const controller = new AbortController();

    async function carregarFluxo() {
      setCarregando(true);
      setErro("");
      setDados(null);

      const token = sessionStorage.getItem("token");
      if (!token) {
        setErro("Token não encontrado. Faça login no Financeiro.");
        setCarregando(false);
        return;
      }

      try {
        const url = new URL(apiUrl("/api/financeiro/fluxo-caixa"));
        url.searchParams.set("mes", String(periodoAplicado.mes));
        url.searchParams.set("ano", String(periodoAplicado.ano));

        const resposta = await fetch(url.toString(), {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
          cache: "no-store",
        });

        if (resposta.status === 401) {
          throw new Error("Sessão inválida ou expirada. Faça login novamente.");
        }
        if (resposta.status === 403) {
          throw new Error(
            "Seu usuário não tem permissão para consultar o Financeiro.",
          );
        }
        if (!resposta.ok) {
          throw new Error(
            `Falha ao consultar o Fluxo de Caixa (HTTP ${resposta.status}).`,
          );
        }

        const json: unknown = await resposta.json();
        validarResposta(json);

        if (!controller.signal.aborted) setDados(json);
      } catch (e) {
        if (controller.signal.aborted) return;
        setErro(
          e instanceof Error
            ? e.message
            : "Não foi possível carregar os dados.",
        );
      } finally {
        if (!controller.signal.aborted) setCarregando(false);
      }
    }

    void carregarFluxo();
    return () => controller.abort();
  }, [periodoAplicado]);

  // ---------------------------------------------------------
  // TOTAIS REAIS DO MÊS CONSULTADO
  // ---------------------------------------------------------
  const totais = useMemo(() => {
    if (!dados) return { receita: 0, despesa: 0, resultado: 0 };

    const receita = dados.receitas.reduce(
      (total, item) => total + paraCentavos(item.valor),
      0,
    );
    const despesa = dados.despesas.reduce(
      (total, item) => total + paraCentavos(item.valor),
      0,
    );

    return { receita, despesa, resultado: receita - despesa };
  }, [dados]);

  // Gráfico anual: valores de cada mês vindos do banco.
  const grafico = useMemo(() => {
    const mapa = new Map<number, ResumoMensal>();
    for (const item of dados?.resumoAnual ?? []) mapa.set(item.mes, item);

    const meses = Array.from({ length: 12 }, (_, indice) => {
      const item = mapa.get(indice + 1);
      return {
        mes: indice + 1,
        nome: MESES_CURTOS[indice],
        receitas: item ? paraCentavos(item.receitas) : 0,
        despesas: item ? paraCentavos(item.despesas) : 0,
      };
    });

    const maior = Math.max(
      0,
      ...meses.flatMap((item) => [item.receitas, item.despesas]),
    );

    return { meses, maior };
  }, [dados]);

  function aplicarPeriodo(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setPeriodoAplicado({ mes: mesEscolhido, ano: anoEscolhido });
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-6 text-slate-900 md:px-8">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/PerfilSetorFin"
          className="mb-6 inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 shadow-sm hover:bg-blue-50 hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Voltar ao Financeiro
        </Link>
        {/* TÍTULO E FILTROS — SEM MENU LATERAL E SEM HEADER */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-5">
          <div className="flex items-center gap-4">
            <span className="rounded-2xl bg-blue-600 p-4 text-white">
              <BarChart3 size={30} />
            </span>
            <div>
              <h1 className="text-3xl font-bold sm:text-4xl">Fluxo de Caixa</h1>
              <p className="mt-1 text-sm text-slate-500 sm:text-base">
                Pagamentos confirmados, lançamentos manuais e estornos integrados. Simulações não movimentam dinheiro real.
              </p>
            </div>
          </div>

          <form
            onSubmit={aplicarPeriodo}
            className="flex flex-wrap items-end gap-3"
          >
            <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
              Mês
              <select
                value={mesEscolhido}
                onChange={(e) => setMesEscolhido(Number(e.target.value))}
                className="min-w-40 rounded-xl border border-slate-300 bg-white px-3 py-3 outline-none focus:border-blue-500"
              >
                {MESES.map((nome, indice) => (
                  <option key={nome} value={indice + 1}>
                    {nome}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
              Ano
              <select
                value={anoEscolhido}
                onChange={(e) => setAnoEscolhido(Number(e.target.value))}
                className="min-w-28 rounded-xl border border-slate-300 bg-white px-3 py-3 outline-none focus:border-blue-500"
              >
                {anosDisponiveis.map((ano) => (
                  <option key={ano} value={ano}>
                    {ano}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="submit"
              disabled={carregando}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {carregando ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Search size={18} />
              )}
              Aplicar
            </button>
          </form>
        </div>

        {dados && <div className="mb-5 flex flex-wrap gap-6 rounded-xl bg-white p-4 shadow-sm">
          <p>Saldo anterior: <strong>{moeda(paraCentavos(dados.saldoInicial))}</strong></p>
          <p>Saldo ao fim do mês: <strong>{moeda(paraCentavos(dados.saldoFinal))}</strong></p>
          <Link href="/PerfilSetorFin/BalancoPatrimonial" className="font-semibold text-blue-700">Registrar lançamento</Link>
        </div>}
        {erro && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {erro}
          </div>
        )}
        {carregando && (
          <p className="mb-5 flex items-center gap-2 text-sm text-slate-500">
            <Loader2 size={16} className="animate-spin" /> Consultando
            PostgreSQL pelo backend...
          </p>
        )}

        {/* CARTÕES: NÃO EXIBIR ZERO COMO SE FOSSE DADO REAL EM CASO DE ERRO */}
        {dados && !carregando && (
          <>
            <div className="mb-5 grid gap-4 lg:grid-cols-3">
              <Indicador
                icone={<ArrowUpRight size={27} />}
                titulo="RECEITA BRUTA"
                valor={moeda(totais.receita)}
                descricao="Pagamentos confirmados no período."
                tema="verde"
              />
              <Indicador
                icone={<ArrowDownRight size={27} />}
                titulo="TOTAL DE DESPESAS"
                valor={moeda(totais.despesa)}
                descricao="Despesas efetivamente registradas no período."
                tema="vermelho"
              />
              <Indicador
                icone={<Wallet size={27} />}
                titulo="RECEITA LÍQUIDA"
                valor={moeda(totais.resultado)}
                descricao="Resultado simplificado: Receita Bruta − Despesas."
                tema="azul"
              />
            </div>

            <div className="grid items-start gap-5 lg:grid-cols-[1.08fr_1fr]">
              {/* DESPESAS */}
              <section className="min-h-[430px] rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <CabecalhoSecao
                  icone={<ReceiptText size={22} />}
                  titulo="Despesas do Período"
                  descricao="Despesas registradas no banco de dados."
                />
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr>
                        <CabecalhoTabela>Data</CabecalhoTabela>
                        <CabecalhoTabela>Descrição</CabecalhoTabela>
                        <CabecalhoTabela>Categoria</CabecalhoTabela>
                        <th className="bg-slate-100 px-4 py-3 text-right text-xs font-semibold text-slate-700 sm:text-sm">
                          Valor (R$)
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {dados.despesas.map((despesa) => (
                        <tr
                          key={despesa.id}
                          className="border-b border-slate-100"
                        >
                          <td className="whitespace-nowrap px-4 py-3">
                            {dataBR(despesa.data)}
                          </td>
                          <td className="px-4 py-3">{despesa.descricao}<p className="text-xs text-slate-500">{despesa.simulado ? "Simulado" : "Confirmação manual"}</p></td>
                          <td className="px-4 py-3">
                            <span className="rounded-lg bg-slate-100 px-2 py-1 text-xs text-slate-700">
                              {despesa.categoria}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-right font-medium text-red-600">
                            {moeda(paraCentavos(despesa.valor))}
                          </td>
                        </tr>
                      ))}
                      {dados.despesas.length === 0 && (
                        <tr>
                          <td
                            colSpan={4}
                            className="px-4 py-8 text-center text-slate-500"
                          >
                            Nenhuma despesa registrada nesse período.
                          </td>
                        </tr>
                      )}
                    </tbody>
                    <tfoot>
                      <tr className="bg-slate-100 font-bold">
                        <td colSpan={3} className="px-4 py-4">
                          Total de Despesas
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-right text-red-600">
                          {moeda(totais.despesa)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </section>

              <div className="space-y-5">
                {/* RECEITAS */}
                <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <CabecalhoSecao
                    icone={<ArrowUpRight size={22} />}
                    titulo="Receitas do Período"
                    descricao="Pagamentos confirmados e receitas manuais do mês."
                  />
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr>
                          <CabecalhoTabela>Data</CabecalhoTabela>
                          <CabecalhoTabela>Origem</CabecalhoTabela>
                          <CabecalhoTabela>Descrição</CabecalhoTabela>
                          <th className="bg-slate-100 px-4 py-3 text-right text-xs font-semibold text-slate-700 sm:text-sm">
                            Valor (R$)
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {dados.receitas.map((receita) => (
                          <tr
                            key={receita.id}
                            className="border-b border-slate-100"
                          >
                            <td className="whitespace-nowrap px-4 py-3">
                              {dataBR(receita.data)}
                            </td>
                            <td className="px-4 py-3">{receita.origem}</td>
                            <td className="px-4 py-3">{receita.descricao}<p className="text-xs text-slate-500">{receita.simulado ? "Simulado" : "Confirmação manual"}</p></td>
                            <td className="whitespace-nowrap px-4 py-3 text-right font-medium text-green-700">
                              {moeda(paraCentavos(receita.valor))}
                            </td>
                          </tr>
                        ))}
                        {dados.receitas.length === 0 && (
                          <tr>
                            <td
                              colSpan={4}
                              className="px-4 py-8 text-center text-slate-500"
                            >
                              Nenhum pagamento confirmado nesse período.
                            </td>
                          </tr>
                        )}
                      </tbody>
                      <tfoot>
                        <tr className="bg-slate-100 font-bold">
                          <td colSpan={3} className="px-4 py-4">
                            Total de Receitas
                          </td>
                          <td className="whitespace-nowrap px-4 py-4 text-right text-green-700">
                            {moeda(totais.receita)}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </section>

                {/* GRÁFICO ANUAL, SEM DADOS FALSOS E SEM DEPENDÊNCIA EXTRA */}
                <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <CabecalhoSecao
                      icone={<BarChart3 size={22} />}
                      titulo="Resumo do Período"
                      descricao={`Receitas e despesas mensais de ${periodoAplicado.ano}.`}
                    />
                    <div className="flex gap-3 text-xs text-slate-600">
                      <span className="flex items-center gap-1">
                        <i className="h-2.5 w-2.5 rounded-full bg-blue-600" />
                        Receitas
                      </span>
                      <span className="flex items-center gap-1">
                        <i className="h-2.5 w-2.5 rounded-full bg-red-500" />
                        Despesas
                      </span>
                    </div>
                  </div>

                  {grafico.maior === 0 ? (
                    <div className="flex h-48 items-center justify-center text-center text-sm text-slate-500">
                      Nenhuma movimentação anual encontrada.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <div className="grid h-52 min-w-[550px] grid-cols-12 items-end gap-2 border-b border-slate-200 px-2 pt-4">
                        {grafico.meses.map((item) => (
                          <div
                            key={item.mes}
                            className="flex h-full min-w-0 flex-col justify-end"
                          >
                            <div className="flex h-[170px] items-end justify-center gap-1">
                              <div
                                title={`${item.nome}: receitas ${moeda(item.receitas)}`}
                                className="w-3 rounded-t bg-blue-600 sm:w-4"
                                style={{
                                  height: `${(item.receitas / grafico.maior) * 100}%`,
                                }}
                              />
                              <div
                                title={`${item.nome}: despesas ${moeda(item.despesas)}`}
                                className="w-3 rounded-t bg-red-500 sm:w-4"
                                style={{
                                  height: `${(item.despesas / grafico.maior) * 100}%`,
                                }}
                              />
                            </div>
                            <p className="mt-2 text-center text-xs text-slate-500">
                              {item.nome}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </section>
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
}

function Indicador({
  icone,
  titulo,
  valor,
  descricao,
  tema,
}: {
  icone: ReactNode;
  titulo: string;
  valor: string;
  descricao: string;
  tema: "verde" | "vermelho" | "azul";
}) {
  const cores = {
    verde: {
      fundo: "bg-green-100",
      icone: "text-green-700",
      valor: "text-green-700",
    },
    vermelho: {
      fundo: "bg-red-100",
      icone: "text-red-600",
      valor: "text-red-600",
    },
    azul: {
      fundo: "bg-blue-100",
      icone: "text-blue-600",
      valor: "text-blue-600",
    },
  }[tema];

  return (
    <section className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <span
        className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full ${cores.fundo} ${cores.icone}`}
      >
        {icone}
      </span>
      <div className="min-w-0">
        <h2 className="text-sm font-bold text-slate-700">{titulo}</h2>
        <p
          className={`mt-1 break-words text-2xl font-bold sm:text-3xl ${cores.valor}`}
        >
          {valor}
        </p>
        <p className="mt-1 text-sm text-slate-500">{descricao}</p>
      </div>
    </section>
  );
}

function CabecalhoSecao({
  icone,
  titulo,
  descricao,
}: {
  icone: ReactNode;
  titulo: string;
  descricao: string;
}) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <span className="rounded-full bg-blue-100 p-3 text-blue-600">
        {icone}
      </span>
      <div>
        <h2 className="text-lg font-bold text-slate-900">{titulo}</h2>
        <p className="text-sm text-slate-500">{descricao}</p>
      </div>
    </div>
  );
}
