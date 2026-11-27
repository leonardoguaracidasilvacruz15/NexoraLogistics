"use client";

import { useEffect, useMemo, useState } from "react";
import { consultar, dataHora } from "@/lib/consulta";
import PainelPagina, {
  Aviso,
  campo,
  botao,
} from "@/Componentes/Interface/PainelPagina";
type Servico = {
  servicoId: number;
  contratacaoId: number;
  pedidoNumero: string | null;
  statusServico: string;
  statusContratacao: string;
  origemCidade: string;
  origemUf: string;
  destinoCidade: string;
  destinoUf: string;
  tipoCarga: string;
  pesoTotal: number | null;
  quantidadeVolumes: number | null;
  descricaoCarga: string | null;
  dataDesejada: string | null;
  motoristaNome: string | null;
  motoristaTelefone: string | null;
  liberadoEm: string | null;
  aceitoEm: string | null;
};
export default function ServicosOperacional() {
  const [servicos, setServicos] = useState<Servico[]>([]),
    [id, setId] = useState<number | null>(null),
    [busca, setBusca] = useState(""),
    [aba, setAba] = useState("TODOS"),
    [erro, setErro] = useState(""),
    [loading, setLoading] = useState(true),
    [revisao, setRevisao] = useState(0);
  useEffect(() => {
    const control = new AbortController();
    consultar<Servico[]>("/operacional/servicos", { signal: control.signal })
      .then((data) => {
        if (!control.signal.aborted) {
          setServicos(data);
          setId((atual) =>
            data.some((s) => s.servicoId === atual)
              ? atual
              : (data[0]?.servicoId ?? null),
          );
          setErro("");
        }
      })
      .catch((e) => {
        if (!control.signal.aborted)
          setErro(
            e instanceof Error ? e.message : "Falha ao carregar serviços.",
          );
      })
      .finally(() => {
        if (!control.signal.aborted) setLoading(false);
      });
    return () => control.abort();
  }, [revisao]);
  const filtrados = useMemo(
    () =>
      servicos.filter(
        (s) =>
          (aba === "TODOS" ||
            (aba === "DISPONIVEIS" && s.statusServico === "LIBERADO") ||
            (aba === "ATENDIMENTOS" &&
              ["ACEITO", "EM_VIAGEM"].includes(s.statusServico))) &&
          (
            s.origemCidade +
            " " +
            s.destinoCidade +
            " " +
            (s.motoristaNome ?? "") +
            " " +
            s.servicoId
          )
            .toLowerCase()
            .includes(busca.toLowerCase()),
      ),
    [servicos, aba, busca],
  );
  const detalhe = servicos.find((s) => s.servicoId === id);
  return (
    <PainelPagina
      titulo="Serviços operacionais"
      descricao="Ordens liberadas e viagens em atendimento."
      voltar="/PerfilSetorOper"
    >
      {erro && <Aviso>{erro}</Aviso>}
      <div className="mb-5 flex flex-wrap gap-3">
        <input
          className={campo + " max-w-sm"}
          placeholder="Buscar serviço, cidade ou motorista"
          aria-label="Buscar serviço"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
        <select
          className={campo + " max-w-xs"}
          aria-label="Filtrar serviços"
          value={aba}
          onChange={(e) => setAba(e.target.value)}
        >
          <option value="TODOS">Todos</option>
          <option value="DISPONIVEIS">Disponíveis</option>
          <option value="ATENDIMENTOS">Em atendimento</option>
        </select>
        <button className={botao} onClick={() => setRevisao((r) => r + 1)}>
          Atualizar
        </button>
      </div>
      <div className="grid gap-5 lg:grid-cols-[360px_minmax(0,1fr)]">
        <section className="rounded-2xl bg-white p-5 shadow-sm">
          {loading ? (
            <p role="status">Carregando…</p>
          ) : filtrados.length === 0 ? (
            <p>Nenhum serviço encontrado.</p>
          ) : (
            filtrados.map((s) => (
              <button
                key={s.servicoId}
                onClick={() => setId(s.servicoId)}
                className={
                  "mb-3 w-full rounded-xl border p-4 text-left " +
                  (id === s.servicoId
                    ? "border-blue-500 bg-blue-50"
                    : "border-slate-200")
                }
              >
                <strong>OS #{s.servicoId}</strong>
                <p>
                  {s.origemCidade} → {s.destinoCidade}
                </p>
                <p className="mt-1 text-xs text-blue-700">
                  {s.statusServico.replaceAll("_", " ")}
                </p>
              </button>
            ))
          )}
        </section>
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          {detalhe ? (
            <>
              <h2 className="text-xl font-bold">
                Ordem de serviço #{detalhe.servicoId}
              </h2>
              <p className="mt-2 text-slate-500">
                Contratação #{detalhe.contratacaoId} {detalhe.pedidoNumero}
              </p>
              <dl className="mt-6 grid gap-5 sm:grid-cols-2">
                {[
                  ["Origem", detalhe.origemCidade + "/" + detalhe.origemUf],
                  ["Destino", detalhe.destinoCidade + "/" + detalhe.destinoUf],
                  ["Carga", detalhe.tipoCarga],
                  ["Motorista", detalhe.motoristaNome ?? "Aguardando aceite"],
                  ["Telefone", detalhe.motoristaTelefone ?? "Não informado"],
                  [
                    "Peso",
                    detalhe.pesoTotal == null
                      ? "Não informado"
                      : detalhe.pesoTotal + " kg",
                  ],
                  ["Liberado em", dataHora(detalhe.liberadoEm)],
                  ["Aceito em", dataHora(detalhe.aceitoEm)],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-sm text-slate-500">{label}</dt>
                    <dd className="font-semibold">{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-6 whitespace-pre-wrap">
                {detalhe.descricaoCarga}
              </p>
              <p className="mt-6 rounded-xl bg-blue-50 p-4 text-sm text-blue-800">
                O motorista aceita a ordem pelo próprio perfil. Acompanhe a
                posição na área de Monitoramento.
              </p>
            </>
          ) : (
            <p>Selecione uma ordem de serviço.</p>
          )}
        </section>
      </div>
    </PainelPagina>
  );
}
