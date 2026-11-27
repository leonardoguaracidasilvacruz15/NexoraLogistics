"use client";

import { apiUrl } from "@/lib/api";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft } from "lucide-react";

type ClienteResumo = {
  id: number;
  nome: string;
  cpf: string;
  cidade: string | null;
  uf: string | null;
};

type Contratacao = {
  id: number;
  numero: string | null;
  origemCidade: string | null;
  origemUf: string | null;
  destinoCidade: string | null;
  destinoUf: string | null;
  tipoCarga: string | null;
  criadoEm: string | null;
  valor: number | null;
  status: string;
};

type ClienteDetalhe = ClienteResumo & {
  email: string | null;
  telefone: string | null;
  contratacoes: Contratacao[];
};


async function consultarApi<T>(
  rota: string,
  token: string,
  signal: AbortSignal,
): Promise<T> {
  const resposta = await fetch(apiUrl(rota), {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
    signal,
  });

  if (resposta.status === 401)
    throw new Error("Sessão expirada ou inválida. Faça login novamente.");
  if (resposta.status === 403)
    throw new Error("Seu usuário não tem permissão para acessar o Financeiro.");
  if (!resposta.ok)
    throw new Error(`Erro ${resposta.status} ao consultar o Financeiro.`);

  return (await resposta.json()) as T;
}

function formatarCpf(cpf: string): string {
  const numeros = cpf.replace(/\D/g, "");
  if (numeros.length !== 11) return cpf;
  return numeros.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
}

function formatarData(data: string | null): string {
  if (!data) return "Não informado";
  const [ano, mes, dia] = data.substring(0, 10).split("-");
  return ano && mes && dia ? `${dia}/${mes}/${ano}` : data;
}

function formatarMoeda(valor: number | null): string {
  if (valor === null) return "A definir";
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(valor);
}

function nomeStatus(status: string): string {
  return status.replaceAll("_", " ").toLocaleLowerCase("pt-BR");
}

function localidade(cidade: string | null, uf: string | null): string {
  if (cidade && uf) return `${cidade}/${uf}`;
  return cidade ?? uf ?? "Não informado";
}

export default function FinanceiroClientesPage() {
  const [clientes, setClientes] = useState<ClienteResumo[]>([]);
  const [busca, setBusca] = useState("");
  const [selecionadoId, setSelecionadoId] = useState<number | null>(null);
  const [detalhe, setDetalhe] = useState<ClienteDetalhe | null>(null);
  const [carregandoLista, setCarregandoLista] = useState(true);
  const [carregandoDetalhe, setCarregandoDetalhe] = useState(false);
  const [erroLista, setErroLista] = useState("");
  const [erroDetalhe, setErroDetalhe] = useState("");

  useEffect(() => {
    let cancelado = false;
    let limpar: void | (() => void);
    queueMicrotask(() => {
      if (cancelado) return;
      limpar = (() => {
        const controller = new AbortController();
        async function carregarClientes() {
          const token = sessionStorage.getItem("token");
          if (!token) {
            setErroLista("Token não encontrado. Faça login no Financeiro.");
            setCarregandoLista(false);
            return;
          }
          try {
            setCarregandoLista(true);
            const dados = await consultarApi<ClienteResumo[]>(
              "/api/financeiro/clientes",
              token,
              controller.signal,
            );
            setClientes(dados);
            setSelecionadoId(dados[0]?.id ?? null);
          } catch (erro) {
            if (controller.signal.aborted) return;
            setErroLista(
              erro instanceof Error
                ? erro.message
                : "Falha ao carregar clientes.",
            );
          } finally {
            if (!controller.signal.aborted) setCarregandoLista(false);
          }
        }
        void carregarClientes();
        return () => controller.abort();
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
        setDetalhe(null);
        setErroDetalhe("");
        if (selecionadoId === null) return;

        const controller = new AbortController();
        async function carregarDetalhe() {
          const token = sessionStorage.getItem("token");
          if (!token) {
            setErroDetalhe("Faça login novamente.");
            return;
          }
          try {
            setCarregandoDetalhe(true);
            const [cadastros, contratacoes] = await Promise.all([
              consultarApi<
                (ClienteResumo & {
                  email: string | null;
                  telefone: string | null;
                })[]
              >("/api/financeiro/clientes", token, controller.signal),
              consultarApi<(Contratacao & { clienteId: number })[]>(
                "/api/financeiro/contratacoes",
                token,
                controller.signal,
              ),
            ]);
            const cliente = cadastros.find((c) => c.id === selecionadoId);
            if (!cliente) throw new Error("Cliente não encontrado.");
            const dados: ClienteDetalhe = {
              ...cliente,
              contratacoes: contratacoes
                .filter((c) => c.clienteId === selecionadoId)
                .map((c) => ({ ...c, numero: c.numero ?? null, valor: c.valor ?? null })),
            };
            setDetalhe(dados);
          } catch (erro) {
            if (controller.signal.aborted) return;
            setErroDetalhe(
              erro instanceof Error
                ? erro.message
                : "Falha ao consultar cliente.",
            );
          } finally {
            if (!controller.signal.aborted) setCarregandoDetalhe(false);
          }
        }
        void carregarDetalhe();
        return () => controller.abort();
      })();
    });
    return () => {
      cancelado = true;
      limpar?.();
    };
  }, [selecionadoId]);

  const clientesFiltrados = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase("pt-BR");
    const numeros = busca.replace(/\D/g, "");
    if (!termo) return clientes;
    return clientes.filter(
      (cliente) =>
        cliente.nome.toLocaleLowerCase("pt-BR").includes(termo) ||
        (numeros.length > 0 &&
          cliente.cpf.replace(/\D/g, "").includes(numeros)) ||
        (cliente.cidade ?? "").toLocaleLowerCase("pt-BR").includes(termo),
    );
  }, [clientes, busca]);

  const ultimaContratacao =
    detalhe?.contratacoes?.reduce<string | null>((ultima, atual) => {
      if (!atual.criadoEm) return ultima;
      return !ultima || atual.criadoEm > ultima ? atual.criadoEm : ultima;
    }, null) ?? null;

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-6 text-slate-900 md:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <Link
              href="/PerfilSetorFin"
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
              Voltar ao Financeiro
            </Link>

            <h1 className="text-3xl font-bold">Clientes</h1>
            <p className="mt-1 text-sm text-slate-500">
              Cadastros existentes e contratações de serviços vinculadas a cada
              cliente.
            </p>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-[330px_minmax(0,1fr)]">
          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Lista de Clientes</h2>
              <span className="text-sm text-slate-500">{clientes.length}</span>
            </div>
            <input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar por nome, CPF ou cidade"
              aria-label="Buscar clientes"
              className="mb-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
            {erroLista && (
              <p
                role="alert"
                className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700"
              >
                {erroLista}
              </p>
            )}
            {carregandoLista ? (
              <p className="text-sm text-slate-500">Carregando clientes...</p>
            ) : !erroLista && clientesFiltrados.length === 0 ? (
              <p className="text-sm text-slate-500">
                Nenhum cliente encontrado.
              </p>
            ) : (
              <div className="max-h-[700px] space-y-2 overflow-y-auto">
                {clientesFiltrados.map((cliente) => (
                  <button
                    key={cliente.id}
                    type="button"
                    onClick={() => setSelecionadoId(cliente.id)}
                    aria-pressed={selecionadoId === cliente.id}
                    className={`w-full rounded-xl border p-3 text-left transition hover:border-blue-400 ${
                      selecionadoId === cliente.id
                        ? "border-blue-500 bg-blue-50"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <span className="block font-semibold">{cliente.nome}</span>
                    <span className="mt-1 block text-xs text-slate-500">
                      CPF: {formatarCpf(cliente.cpf)}
                    </span>
                    <span className="mt-1 block text-xs text-slate-500">
                      {localidade(cliente.cidade, cliente.uf)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>

          <div className="space-y-5">
            {!selecionadoId && !carregandoLista ? (
              <section className="rounded-2xl border bg-white p-6 text-sm text-slate-500">
                Selecione um cliente para consultar seus dados.
              </section>
            ) : carregandoDetalhe ? (
              <section className="rounded-2xl border bg-white p-6 text-sm text-slate-500">
                Carregando dados do cliente...
              </section>
            ) : erroDetalhe ? (
              <section
                role="alert"
                className="rounded-2xl border border-red-200 bg-white p-6 text-sm text-red-700"
              >
                {erroDetalhe}
              </section>
            ) : detalhe ? (
              <>
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="border-b border-slate-200 pb-4">
                    <h2 className="text-xl font-semibold">{detalhe.nome}</h2>
                    <p className="text-sm text-slate-500">
                      CPF: {formatarCpf(detalhe.cpf)}
                    </p>
                  </div>
                  <h3 className="mt-4 font-semibold">Informações do Cliente</h3>
                  <dl className="mt-3 grid gap-4 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-slate-500">E-mail</dt>
                      <dd className="font-medium">
                        {detalhe.email ?? "Não informado"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Telefone</dt>
                      <dd className="font-medium">
                        {detalhe.telefone ?? "Não informado"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Cidade/UF</dt>
                      <dd className="font-medium">
                        {localidade(detalhe.cidade, detalhe.uf)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Contratações</dt>
                      <dd className="font-medium">
                        {detalhe.contratacoes.length}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Última contratação</dt>
                      <dd className="font-medium">
                        {formatarData(ultimaContratacao)}
                      </dd>
                    </div>
                  </dl>
                </section>

                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <h3 className="mb-4 text-lg font-semibold">
                    Contratações de Serviços
                  </h3>
                  {detalhe.contratacoes.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      Este cliente ainda não possui contratações.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[680px] text-left text-sm">
                        <thead className="bg-slate-50 text-slate-500">
                          <tr>
                            <th className="px-3 py-3">Pedido</th>
                            <th className="px-3 py-3">Rota</th>
                            <th className="px-3 py-3">Carga</th>
                            <th className="px-3 py-3">Data</th>
                            <th className="px-3 py-3">Valor</th>
                            <th className="px-3 py-3">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {detalhe.contratacoes.map((contratacao) => (
                            <tr
                              key={contratacao.id}
                              className="border-t border-slate-100"
                            >
                              <td className="px-3 py-3 font-medium">
                                {contratacao.numero ?? `#${contratacao.id}`}
                              </td>
                              <td className="px-3 py-3">
                                {localidade(
                                  contratacao.origemCidade,
                                  contratacao.origemUf,
                                )}{" "}
                                →{" "}
                                {localidade(
                                  contratacao.destinoCidade,
                                  contratacao.destinoUf,
                                )}
                              </td>
                              <td className="whitespace-nowrap px-3 py-3">
                                {contratacao.tipoCarga ?? "Não informado"}
                              </td>
                              <td className="px-3 py-3">
                                {formatarData(contratacao.criadoEm)}
                              </td>
                              <td className="px-3 py-3">
                                {formatarMoeda(contratacao.valor)}
                              </td>
                              <td className="px-3 py-3 capitalize">
                                {nomeStatus(contratacao.status)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </main>
  );
}
