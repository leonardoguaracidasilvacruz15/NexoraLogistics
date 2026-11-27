"use client";

import { useEffect, useMemo, useState } from "react";
import { consultar, dataHora } from "@/lib/consulta";
import PainelPagina, {
  Aviso,
  campo,
  botao,
} from "@/Componentes/Interface/PainelPagina";
type Contratacao = {
  id: number;
  clienteId: number;
  origemCidade: string;
  origemUf: string;
  destinoCidade: string;
  destinoUf: string;
  tipoCarga: string;
  descricaoCarga: string;
  pesoTotal: number | null;
  quantidadeVolumes: number | null;
  dataDesejada: string | null;
  observacoes: string | null;
  status: string;
  estornoStatus: string | null;
  valor: number | null;
  pagamentoConfirmadoEm: string | null;
  pagamentoSimulado: boolean | null;
  criadoEm: string;
};
export default function LiberacaoServicos() {
  const [lista, setLista] = useState<Contratacao[]>([]),
    [id, setId] = useState<number | null>(null),
    [busca, setBusca] = useState(""),
    [erro, setErro] = useState(""),
    [sucesso, setSucesso] = useState(""),
    [loading, setLoading] = useState(true),
    [salvando, setSalvando] = useState(false),
    [revisao, setRevisao] = useState(0),
    [edicaoValor, setEdicaoValor] = useState<{id: number | null; valor: string}>({id: null, valor: ""});
  const valor = edicaoValor.id === id ? edicaoValor.valor : "";
  const setValor = (valor: string) => setEdicaoValor({id, valor});
  useEffect(() => {
    const atualizar=()=>setRevisao(r=>r+1);
    const timer = window.setInterval(atualizar, 15000);window.addEventListener("focus",atualizar);
    return () => {window.clearInterval(timer);window.removeEventListener("focus",atualizar);};
  }, []);

  useEffect(() => {
    const control = new AbortController();
    consultar<Contratacao[]>("/financeiro/contratacoes", {
      signal: control.signal,
    })
      .then((data) => {
        if (!control.signal.aborted) {
          setLista(data);
          setId((atual) =>
            data.some((c) => c.id === atual) ? atual : (data.find(c=>String(c.id)===new URLSearchParams(window.location.search).get("contratacao"))?.id ?? data[0]?.id ?? null),
          );
          setErro("");
        }
      })
      .catch((e) => {
        if (!control.signal.aborted)
          setErro(
            e instanceof Error
              ? e.message
              : "Não foi possível consultar contratações.",
          );
      })
      .finally(() => {
        if (!control.signal.aborted) setLoading(false);
      });
    return () => control.abort();
  }, [revisao]);
  const selecionada = lista.find((c) => c.id === id),
    filtradas = useMemo(
      () =>
        lista.filter((c) =>
          (c.id + " " + c.origemCidade + " " + c.destinoCidade + " " + c.status)
            .toLowerCase()
            .includes(busca.toLowerCase()),
        ),
      [lista, busca],
    );
  async function executar(acao: string, decisao?: string) {
    if (!selecionada || salvando) return;
    if (
      acao === "confirmar-pagamento" &&
      !window.confirm(
        "Confirma que o pagamento desta contratação foi verificado?",
      )
    )
      return;
    const precisaValor = decisao === "APROVAR" || acao === "definir-valor";
    const valorNumero = Number(valor.replace(",", "."));
    if (precisaValor && (!/^\d+([.,]\d{1,2})?$/.test(valor) || valorNumero <= 0 || valorNumero > 999999999999.99)) {
      setErro("Informe um valor positivo com até duas casas decimais.");
      return;
    }
    setSalvando(true);
    setErro("");
    setSucesso("");
    try {
      await consultar(
        decisao
          ? (decisao === "APROVAR" ? "/financeiro/aprovar-e-liberar" : "/financeiro/analisar")
          : "/financeiro/" + acao + "/" + selecionada.id,
        {
          method: "POST",
          ...(decisao
            ? {
                body: JSON.stringify({
                  contratacaoId: selecionada.id,
                  decisao,
                  ...(decisao === "APROVAR" ? { valor: valorNumero } : {}),
                }),
              }
            : acao === "definir-valor" ? { body: JSON.stringify({ valor: valorNumero }) } : {}),
        },
      );
      setSucesso(decisao === "APROVAR" ? "Pedido aprovado. O pagamento já está disponível para o Cliente, que recebeu uma notificação." : "Alteração confirmada e registrada.");
      setRevisao((r) => r + 1);
    } catch (e) {
      setErro(
        e instanceof Error
          ? e.message
          : "Não foi possível concluir a operação.",
      );
    } finally {
      setSalvando(false);
    }
  }
  return (
    <PainelPagina
      titulo="Liberação de serviços"
      descricao="Análise financeira, confirmação de pagamento e emissão da ordem de serviço."
      voltar="/PerfilSetorFin"
    >
      {erro && <Aviso>{erro}</Aviso>}
      {sucesso && (
        <p
          role="status"
          className="mb-5 rounded-xl bg-green-50 p-4 text-green-800"
        >
          {sucesso}
        </p>
      )}
      <div className="mb-5 flex gap-3">
        <input
          className={campo + " max-w-md"}
          placeholder="Buscar contratação, cidade ou status"
          aria-label="Buscar contratação"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
        <button className={botao} onClick={() => setRevisao((r) => r + 1)}>
          Atualizar
        </button>
      </div>
      <div className="grid gap-5 lg:grid-cols-[360px_minmax(0,1fr)]">
        <section className="rounded-2xl bg-white p-5 shadow-sm">
          {loading ? (
            <p role="status">Carregando…</p>
          ) : filtradas.length === 0 ? (
            <p>Nenhuma contratação encontrada.</p>
          ) : (
            filtradas.map((c) => (
              <button
                className={
                  "mb-3 w-full rounded-xl border p-4 text-left " +
                  (id === c.id
                    ? "border-blue-500 bg-blue-50"
                    : "border-slate-200")
                }
                key={c.id}
                onClick={() => {
                  setId(c.id);
                  setSucesso("");
                }}
              >
                <strong>Contratação #{c.id}</strong>
                <p className="text-sm">
                  {c.origemCidade} → {c.destinoCidade}
                </p>
                <p className="mt-2 text-xs text-blue-700">
                  {c.status.replaceAll("_", " ")}
                </p>
              </button>
            ))
          )}
        </section>
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          {selecionada ? (
            <>
              <h2 className="text-xl font-bold">
                Contratação #{selecionada.id}
              </h2>
              <p className="mt-2 text-blue-700">
                {selecionada.status.replaceAll("_", " ")}
              </p>
              <dl className="mt-6 grid gap-4 sm:grid-cols-2">
                {[
                  [
                    "Origem",
                    selecionada.origemCidade + "/" + selecionada.origemUf,
                  ],
                  [
                    "Destino",
                    selecionada.destinoCidade + "/" + selecionada.destinoUf,
                  ],
                  ["Carga", selecionada.tipoCarga],
                  [
                    "Peso",
                    selecionada.pesoTotal == null
                      ? "Não informado"
                      : selecionada.pesoTotal + " kg",
                  ],
                  ["Volumes", selecionada.quantidadeVolumes ?? "Não informado"],
                  ["Solicitada em", dataHora(selecionada.criadoEm)],
                  ["Valor do serviço", selecionada.valor == null ? "A definir" : Number(selecionada.valor).toLocaleString("pt-BR", {style:"currency", currency:"BRL"})],
                  ["Pagamento", selecionada.pagamentoConfirmadoEm ? (selecionada.pagamentoSimulado ? "Simulado confirmado — " : "Confirmado — ") + dataHora(selecionada.pagamentoConfirmadoEm) : "Não confirmado"],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-sm text-slate-500">{label}</dt>
                    <dd className="font-semibold">{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-5 whitespace-pre-wrap">
                {selecionada.descricaoCarga}
              </p>
              {selecionada.observacoes && (
                <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm">
                  {selecionada.observacoes}
                </p>
              )}
              {(selecionada.status === "SOLICITADO" || (selecionada.valor == null && ["APROVADO_FINANCEIRO", "AGUARDANDO_PAGAMENTO"].includes(selecionada.status))) && (
                <label className="mt-6 block font-semibold">Valor do serviço (R$)
                  <input className={campo + " mt-2 max-w-xs block"} inputMode="decimal" value={valor}
                    onChange={e => setValor(e.target.value)} placeholder="0,00" disabled={salvando} />
                </label>
              )}
              <p className="mt-4 text-sm text-slate-600">Pagamentos feitos pelo Cliente nesta tela de simulação não envolvem dinheiro real. A lista é atualizada a cada 15 segundos.</p>
              {["SOLICITACAO_RECEBIDA", "ESTORNO_CONFIRMADO"].includes(selecionada.estornoStatus ?? "") && <p className="mt-4 rounded-xl bg-amber-50 p-4 text-amber-900">OS bloqueada: {selecionada.estornoStatus === "ESTORNO_CONFIRMADO" ? "estorno fictício confirmado" : "estorno aguardando análise"}. Consulte a área Estornos.</p>}
              <div className="mt-7 flex flex-wrap gap-3 border-t pt-5">
                {selecionada.valor == null && ["APROVADO_FINANCEIRO", "AGUARDANDO_PAGAMENTO"].includes(selecionada.status) && (
                  <button className={botao} disabled={salvando} onClick={() => void executar("definir-valor")}>Definir valor</button>
                )}
                {selecionada.status === "SOLICITADO" && (
                  <>
                    <button
                      className={botao}
                      disabled={salvando}
                      onClick={() => void executar("analisar", "APROVAR")}
                    >
                      Aprovar e liberar pagamento
                    </button>
                    <button
                      className="rounded-xl border border-red-300 px-4 py-2 text-red-700"
                      disabled={salvando}
                      onClick={() => {
                        if (window.confirm("Rejeitar esta contratação?"))
                          void executar("analisar", "REJEITAR");
                      }}
                    >
                      Rejeitar
                    </button>
                  </>
                )}
                {selecionada.status === "APROVADO_FINANCEIRO" && (
                  <button
                    className={botao}
                    disabled={salvando}
                    onClick={() => void executar("liberar-pagamento")}
                  >
                    Liberar para pagamento
                  </button>
                )}
                {selecionada.status === "AGUARDANDO_PAGAMENTO" && (
                  <button
                    className={botao}
                    disabled={salvando}
                    onClick={() => void executar("confirmar-pagamento")}
                  >
                    Confirmar pagamento verificado
                  </button>
                )}
                {selecionada.status === "PAGAMENTO_CONFIRMADO" && !["SOLICITACAO_RECEBIDA", "ESTORNO_CONFIRMADO"].includes(selecionada.estornoStatus ?? "") && (
                  <button
                    className={botao}
                    disabled={salvando}
                    onClick={() => void executar("liberar-ordem-servico")}
                  >
                    Liberar ordem de serviço
                  </button>
                )}
                {![
                  "SOLICITADO",
                  "APROVADO_FINANCEIRO",
                  "AGUARDANDO_PAGAMENTO",
                  "PAGAMENTO_CONFIRMADO",
                ].includes(selecionada.status) && (
                  <p className="text-slate-500">
                    Nenhuma ação financeira disponível neste status.
                  </p>
                )}
              </div>
            </>
          ) : (
            <p>Selecione uma contratação.</p>
          )}
        </section>
      </div>
    </PainelPagina>
  );
}
