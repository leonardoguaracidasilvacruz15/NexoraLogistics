"use client";

import { apiUrl } from "@/lib/api";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  ChevronRight,
  FileText,
  IdCard,
  Mail,
  MapPin,
  Phone,
  Search,
  Truck,
  UsersRound,
} from "lucide-react";

// A API do Financeiro deve devolver SOMENTE os campos autorizados ao setor.
// Não usamos dados falsos: a tela permanece vazia enquanto não houver registros.
type MotoristaResumo = {
  id: number;
  nome: string;
  cpf: string;
  cidade: string | null;
  uf: string | null;
};

type ServicoMotorista = {
  servicoId: number;
  contratacaoId: number;
  origemCidade: string | null;
  origemUf: string | null;
  destinoCidade: string | null;
  destinoUf: string | null;
  tipoCarga: string | null;
  dataDesejada: string | null;
  valorContratacao: number | null;
  status: string;
  aceitoEm: string | null;
};

type MotoristaDetalhe = MotoristaResumo & {
  email: string | null;
  telefone: string | null;
  categoriaCnh: string | null;
  validadeCnh: string | null;
  veiculoDescricao: string | null;
  cadastradoEm: string | null;
  ativo: boolean | null;
  statusOperacional: string | null;
  servicos: ServicoMotorista[];
};


async function buscarNaApi<T>(
  caminho: string,
  token: string,
  signal: AbortSignal,
): Promise<T> {
  const resposta = await fetch(apiUrl(caminho), {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
    signal,
  });

  if (resposta.status === 401) {
    throw new Error("Sessão inválida ou expirada. Faça login novamente.");
  }
  if (resposta.status === 403) {
    throw new Error(
      "Seu usuário não tem permissão para consultar motoristas no Financeiro.",
    );
  }
  if (resposta.status === 404) {
    throw new Error(
      "Motorista não encontrado. Atualize a lista e tente novamente.",
    );
  }
  if (!resposta.ok) {
    let mensagem = `Não foi possível consultar os motoristas (HTTP ${resposta.status}).`;
    try {
      const erro: unknown = await resposta.json();
      if (
        erro &&
        typeof erro === "object" &&
        "mensagem" in erro &&
        typeof erro.mensagem === "string" &&
        erro.mensagem.trim()
      ) {
        mensagem = erro.mensagem;
      }
    } catch {
      // Conserva a mensagem HTTP quando a resposta não contém JSON.
    }
    throw new Error(mensagem);
  }

  return (await resposta.json()) as T;
}

function formatarCpf(cpf: string): string {
  const numeros = cpf.replace(/\D/g, "");
  return numeros.length === 11
    ? numeros.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4")
    : cpf;
}

function exibir(valor: string | null | undefined): string {
  return valor?.trim() || "Não informado";
}

function local(cidade: string | null, uf: string | null): string {
  if (cidade && uf) return `${cidade}/${uf}`;
  return cidade || uf || "Não informado";
}

function formatarData(valor: string | null): string {
  if (!valor) return "Não informado";
  const [ano, mes, dia] = valor.substring(0, 10).split("-");
  return ano && mes && dia ? `${dia}/${mes}/${ano}` : valor;
}

function formatarMoeda(valor: number | null): string {
  if (valor == null) return "A definir";
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(valor);
}

function rotuloStatus(valor: string | null): string {
  if (!valor) return "Não informado";
  const texto = valor.replaceAll("_", " ").toLocaleLowerCase("pt-BR");
  return texto.charAt(0).toLocaleUpperCase("pt-BR") + texto.slice(1);
}

function Info({
  titulo,
  valor,
  icone,
}: {
  titulo: string;
  valor: string;
  icone: ReactNode;
}) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <span className="mt-0.5 text-slate-400">{icone}</span>
      <div className="min-w-0">
        <dt className="text-xs text-slate-500">{titulo}</dt>
        <dd className="break-words text-sm font-medium text-slate-800">
          {valor}
        </dd>
      </div>
    </div>
  );
}

export default function Motorista() {
  const [motoristas, setMotoristas] = useState<MotoristaResumo[]>([]);
  const [busca, setBusca] = useState("");
  const [motoristaId, setMotoristaId] = useState<number | null>(null);
  const [detalhe, setDetalhe] = useState<MotoristaDetalhe | null>(null);
  const [carregandoLista, setCarregandoLista] = useState(true);
  const [carregandoDetalhe, setCarregandoDetalhe] = useState(false);
  const [erroLista, setErroLista] = useState("");
  const [erroDetalhe, setErroDetalhe] = useState("");

  // 1. Consulta a listagem real de motoristas autorizada ao Financeiro.
  useEffect(() => {
    const controller = new AbortController();

    async function carregar() {
      const token = sessionStorage.getItem("token");
      if (!token) {
        setErroLista("Token não encontrado. Faça login no Financeiro.");
        setCarregandoLista(false);
        return;
      }

      try {
        setCarregandoLista(true);
        setErroLista("");
        const dados = await buscarNaApi<MotoristaResumo[]>(
          "/api/financeiro/motoristas",
          token,
          controller.signal,
        );
        if (!Array.isArray(dados))
          throw new Error("Formato inválido na listagem de motoristas.");
        setMotoristas(dados);
        setMotoristaId(dados[0]?.id ?? null);
      } catch (erro) {
        if (controller.signal.aborted) return;
        setErroLista(
          erro instanceof Error
            ? erro.message
            : "Não foi possível carregar os motoristas.",
        );
      } finally {
        if (!controller.signal.aborted) setCarregandoLista(false);
      }
    }

    void carregar();
    return () => controller.abort();
  }, []);

  // 2. Ao selecionar um motorista, consulta seus dados e serviços reais.
  useEffect(() => {
    if (motoristaId === null) return;

    const controller = new AbortController();

    async function carregarDetalhes() {
      const token = sessionStorage.getItem("token");
      if (!token) {
        setErroDetalhe("Token não encontrado. Faça login novamente.");
        return;
      }

      try {
        setCarregandoDetalhe(true);
        const dados = await buscarNaApi<MotoristaDetalhe>(
          `/api/financeiro/motoristas/${motoristaId}`,
          token,
          controller.signal,
        );
        if (!Array.isArray(dados.servicos)) {
          throw new Error(
            "Resposta inválida: serviços do motorista não foram retornados.",
          );
        }
        setDetalhe(dados);
      } catch (erro) {
        if (controller.signal.aborted) return;
        setErroDetalhe(
          erro instanceof Error
            ? erro.message
            : "Não foi possível carregar o motorista.",
        );
      } finally {
        if (!controller.signal.aborted) setCarregandoDetalhe(false);
      }
    }

    void carregarDetalhes();
    return () => controller.abort();
  }, [motoristaId]);

  const filtrados = useMemo(() => {
    const texto = busca.trim().toLocaleLowerCase("pt-BR");
    const numeros = busca.replace(/\D/g, "");
    if (!texto) return motoristas;

    return motoristas.filter(
      (motorista) =>
        motorista.nome.toLocaleLowerCase("pt-BR").includes(texto) ||
        (numeros.length > 0 &&
          motorista.cpf.replace(/\D/g, "").includes(numeros)) ||
        (motorista.cidade ?? "").toLocaleLowerCase("pt-BR").includes(texto),
    );
  }, [motoristas, busca]);

  const ultimoServico =
    detalhe?.servicos.reduce<ServicoMotorista | null>((anterior, atual) => {
      const dataAtual = atual.aceitoEm ?? atual.dataDesejada ?? "";
      const dataAnterior = anterior?.aceitoEm ?? anterior?.dataDesejada ?? "";
      return !anterior || dataAtual > dataAnterior ? atual : anterior;
    }, null) ?? null;

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-7 text-slate-900 md:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Página independente: sem barra superior, perfil ou menu lateral */}
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Motoristas</h1>
            <p className="mt-2 text-sm text-slate-500">
              Cadastros existentes e serviços de transporte vinculados a cada
              motorista.
            </p>
          </div>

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
        </div>

        <div className="grid items-start gap-5 lg:grid-cols-[340px_minmax(0,1fr)]">
          {/* Coluna esquerda: apenas registros devolvidos pelo banco */}
          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <UsersRound size={21} className="text-blue-600" /> Lista de
                Motoristas
              </h2>
              <span className="text-sm text-slate-500">
                {motoristas.length}
              </span>
            </div>

            <label className="relative mb-4 block">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={busca}
                onChange={(evento) => setBusca(evento.target.value)}
                placeholder="Buscar nome, CPF ou cidade"
                aria-label="Buscar motoristas"
                className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
              />
            </label>

            {erroLista && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
              >
                {erroLista}
              </p>
            )}
            {carregandoLista ? (
              <p className="text-sm text-slate-500">Carregando motoristas...</p>
            ) : !erroLista && filtrados.length === 0 ? (
              <p className="text-sm text-slate-500">
                Nenhum motorista encontrado.
              </p>
            ) : (
              <div className="max-h-[730px] space-y-2 overflow-y-auto">
                {filtrados.map((motorista) => (
                  <button
                    key={motorista.id}
                    type="button"
                    onClick={() => {
                      if (motorista.id === motoristaId) return;
                      setDetalhe(null);
                      setErroDetalhe("");
                      setMotoristaId(motorista.id);
                    }}
                    aria-pressed={motoristaId === motorista.id}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left transition hover:border-blue-400 ${
                      motoristaId === motorista.id
                        ? "border-blue-500 bg-blue-50"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="block truncate text-sm font-semibold">
                        {motorista.nome}
                      </span>
                      <span className="mt-1 block text-xs text-slate-500">
                        CPF: {formatarCpf(motorista.cpf)}
                      </span>
                      <span className="block text-xs text-slate-500">
                        {local(motorista.cidade, motorista.uf)}
                      </span>
                    </div>
                    <ChevronRight
                      size={18}
                      className="shrink-0 text-blue-600"
                    />
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Coluna direita: dados essenciais e histórico do motorista selecionado */}
          <div className="min-w-0 space-y-5">
            {motoristaId === null && !carregandoLista ? (
              <section className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
                Selecione um motorista para consultar seus dados.
              </section>
            ) : carregandoDetalhe ? (
              <section className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
                Carregando dados do motorista...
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
                  <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 pb-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-lg font-bold text-blue-700">
                      {detalhe.nome.trim().charAt(0).toLocaleUpperCase("pt-BR")}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h2 className="text-xl font-bold">{detalhe.nome}</h2>
                      <p className="text-sm text-slate-500">
                        CPF: {formatarCpf(detalhe.cpf)}
                      </p>
                    </div>
                    {detalhe.ativo !== null && (
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          detalhe.ativo
                            ? "bg-green-100 text-green-800"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {detalhe.ativo ? "Cadastro ativo" : "Cadastro inativo"}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-5 font-semibold">
                    Informações do Motorista
                  </h3>
                  <dl className="mt-4 grid gap-x-5 gap-y-5 sm:grid-cols-2 xl:grid-cols-3">
                    <Info
                      titulo="E-mail"
                      valor={exibir(detalhe.email)}
                      icone={<Mail size={19} />}
                    />
                    <Info
                      titulo="Telefone"
                      valor={exibir(detalhe.telefone)}
                      icone={<Phone size={19} />}
                    />
                    <Info
                      titulo="Cidade/UF"
                      valor={local(detalhe.cidade, detalhe.uf)}
                      icone={<MapPin size={19} />}
                    />
                    <Info
                      titulo="Categoria CNH"
                      valor={exibir(detalhe.categoriaCnh)}
                      icone={<IdCard size={19} />}
                    />
                    <Info
                      titulo="Validade CNH"
                      valor={formatarData(detalhe.validadeCnh)}
                      icone={<CalendarDays size={19} />}
                    />
                    <Info
                      titulo="Veículo"
                      valor={exibir(detalhe.veiculoDescricao)}
                      icone={<Truck size={19} />}
                    />
                    <Info
                      titulo="Cadastrado em"
                      valor={formatarData(detalhe.cadastradoEm)}
                      icone={<CalendarDays size={19} />}
                    />
                    <Info
                      titulo="Status operacional"
                      valor={rotuloStatus(detalhe.statusOperacional)}
                      icone={<Truck size={19} />}
                    />
                    <Info
                      titulo="Serviços vinculados"
                      valor={String(detalhe.servicos.length)}
                      icone={<FileText size={19} />}
                    />
                    <Info
                      titulo="Último serviço"
                      valor={formatarData(
                        ultimoServico?.aceitoEm ??
                          ultimoServico?.dataDesejada ??
                          null,
                      )}
                      icone={<CalendarDays size={19} />}
                    />
                  </dl>
                </section>

                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <h3 className="mb-1 flex items-center gap-2 text-lg font-semibold">
                    <FileText size={20} className="text-blue-600" /> Serviços do
                    Motorista
                  </h3>
                  <p className="mb-5 text-sm text-slate-500">
                    Serviços atribuídos a este motorista e situação de cada
                    transporte.
                  </p>

                  {detalhe.servicos.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      Este motorista ainda não possui serviços vinculados.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[730px] text-left text-sm">
                        <thead className="bg-slate-50 text-slate-500">
                          <tr>
                            <th className="px-3 py-3">Contratação</th>
                            <th className="px-3 py-3">Rota</th>
                            <th className="px-3 py-3">Carga</th>
                            <th className="px-3 py-3">Data desejada</th>
                            <th className="px-3 py-3">Valor do transporte</th>
                            <th className="px-3 py-3">Status do serviço</th>
                          </tr>
                        </thead>
                        <tbody>
                          {detalhe.servicos.map((servico) => (
                            <tr
                              key={servico.servicoId}
                              className="border-t border-slate-100"
                            >
                              <td className="px-3 py-3 font-semibold">
                                #{servico.contratacaoId}
                              </td>
                              <td className="px-3 py-3">
                                {local(servico.origemCidade, servico.origemUf)}{" "}
                                →{" "}
                                {local(
                                  servico.destinoCidade,
                                  servico.destinoUf,
                                )}
                              </td>
                              <td className="whitespace-nowrap px-3 py-3">
                                {exibir(servico.tipoCarga)}
                              </td>
                              <td className="px-3 py-3">
                                {formatarData(servico.dataDesejada)}
                              </td>
                              <td className="px-3 py-3">
                                {formatarMoeda(servico.valorContratacao)}
                              </td>
                              <td className="px-3 py-3">
                                {rotuloStatus(servico.status)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  <p className="mt-4 text-xs text-slate-500">
                    O valor do transporte não representa o repasse ou pagamento
                    ao motorista.
                  </p>
                </section>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </main>
  );
}
