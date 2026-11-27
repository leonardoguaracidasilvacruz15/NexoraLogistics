"use client";

import { useEffect, useMemo, useState } from "react";
import { consultar, baixar, dataHora } from "@/lib/consulta";
import PainelPagina, {
  Aviso,
  campo,
  botao,
} from "@/Componentes/Interface/PainelPagina";
type Candidato = {
  id: number;
  nome: string;
  email: string;
  telefone: string | null;
  vaga: string;
  status: string;
  entrevistaEm: string | null;
  criadoEm: string;
};
export default function CandidatosAdmin() {
  const [lista, setLista] = useState<Candidato[]>([]),
    [id, setId] = useState<number | null>(null),
    [busca, setBusca] = useState(""),
    [erro, setErro] = useState(""),
    [sucesso, setSucesso] = useState(""),
    [salvando, setSalvando] = useState(false),
    [data, setData] = useState(""),
    [loading, setLoading] = useState(true),
    [revisao, setRevisao] = useState(0);
  useEffect(() => {
    const control = new AbortController();
    consultar<Candidato[]>("/adm/candidatos", { signal: control.signal })
      .then((d) => {
        if (!control.signal.aborted) {
          setLista(d);
          setId((atual) =>
            d.some((c) => c.id === atual) ? atual : (d[0]?.id ?? null),
          );
          setErro("");
        }
      })
      .catch((e) => {
        if (!control.signal.aborted)
          setErro(
            e instanceof Error ? e.message : "Falha ao carregar candidatos.",
          );
      })
      .finally(() => {
        if (!control.signal.aborted) setLoading(false);
      });
    return () => control.abort();
  }, [revisao]);
  const selecionado = lista.find((c) => c.id === id);
  const filtrados = useMemo(
    () =>
      lista.filter((c) =>
        (c.nome + " " + c.vaga + " " + c.status)
          .toLowerCase()
          .includes(busca.toLowerCase()),
      ),
    [lista, busca],
  );
  async function acao(rota: string, corpo?: object) {
    if (id == null || salvando) return;
    if (rota === "agendar" && (!data || new Date(data) <= new Date())) {
      setErro("Selecione uma data futura para a entrevista.");
      return;
    }
    setSalvando(true);
    setErro("");
    try {
      await consultar("/adm/candidatos/" + id + "/" + rota, {
        method: "POST",
        ...(corpo ? { body: JSON.stringify(corpo) } : {}),
      });
      setSucesso("Alteração registrada.");
      setData("");
      setRevisao((r) => r + 1);
    } catch (e) {
      setErro(
        e instanceof Error
          ? e.message
          : "Não foi possível concluir a alteração.",
      );
    } finally {
      setSalvando(false);
    }
  }
  return (
    <PainelPagina
      titulo="Candidatos"
      descricao="Currículos e acompanhamento do processo seletivo."
      voltar="/PerfilSetorAdmin"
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
      <input
        className={campo + " mb-5 max-w-md"}
        aria-label="Buscar candidato"
        placeholder="Buscar nome, vaga ou status"
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
      />
      <div className="grid gap-5 lg:grid-cols-[350px_minmax(0,1fr)]">
        <section className="rounded-2xl bg-white p-5 shadow-sm">
          {loading ? (
            <p role="status">Carregando…</p>
          ) : filtrados.length === 0 ? (
            <p>Nenhum candidato encontrado.</p>
          ) : (
            filtrados.map((c) => (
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
                  setData("");
                  setSucesso("");
                }}
              >
                <strong>{c.nome}</strong>
                <p className="text-sm text-slate-500">{c.vaga}</p>
                <span className="mt-2 inline-block text-xs text-blue-700">
                  {c.status.replaceAll("_", " ")}
                </span>
              </button>
            ))
          )}
        </section>
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          {selecionado ? (
            <>
              <h2 className="text-xl font-bold">{selecionado.nome}</h2>
              <p className="mt-2">{selecionado.vaga}</p>
              <p className="mt-2 text-sm text-slate-500">
                {selecionado.email} •{" "}
                {selecionado.telefone ?? "Telefone não informado"}
              </p>
              <p className="mt-2 text-sm">
                Candidatura: {dataHora(selecionado.criadoEm)}
              </p>
              <p className="mt-2 text-sm">
                Entrevista: {dataHora(selecionado.entrevistaEm)}
              </p>
              <button
                className={botao + " mt-5"}
                onClick={() =>
                  void baixar(
                    "/adm/candidatos/" + id + "/curriculo",
                    "curriculo.pdf",
                  ).catch((e) =>
                    setErro(
                      e instanceof Error
                        ? e.message
                        : "Falha ao baixar currículo.",
                    ),
                  )
                }
              >
                Baixar currículo
              </button>
              <div className="mt-7 space-y-4 border-t pt-5">
                {["RECEBIDO", "ENTREVISTA_AGENDADA"].includes(
                  selecionado.status,
                ) && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void acao("agendar", { dataHora: data });
                    }}
                  >
                    <label className="block text-sm font-semibold">
                      Agendar entrevista
                      <input
                        type="datetime-local"
                        required
                        className={campo + " mt-2 max-w-sm"}
                        value={data}
                        onChange={(e) => setData(e.target.value)}
                      />
                    </label>
                    <button
                      className={botao + " mt-3"}
                      disabled={salvando || !data}
                    >
                      Confirmar agendamento
                    </button>
                  </form>
                )}
                {selecionado.status === "ENTREVISTA_AGENDADA" && (
                  <button
                    className={botao}
                    disabled={salvando}
                    onClick={() => void acao("entrevistado")}
                  >
                    Marcar entrevista realizada
                  </button>
                )}
                {selecionado.status === "ENTREVISTADO" && (
                  <div className="flex gap-3">
                    <button
                      className={botao}
                      disabled={salvando}
                      onClick={() => {
                        if (
                          window.confirm("Confirmar aprovação deste candidato?")
                        )
                          void acao("aprovar");
                      }}
                    >
                      Aprovar
                    </button>
                    <button
                      className="rounded-xl border border-red-300 px-4 py-2 text-red-700 disabled:opacity-50"
                      disabled={salvando}
                      onClick={() => {
                        if (
                          window.confirm(
                            "Confirmar reprovação deste candidato?",
                          )
                        )
                          void acao("reprovar");
                      }}
                    >
                      Reprovar
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <p>Selecione um candidato.</p>
          )}
        </section>
      </div>
    </PainelPagina>
  );
}
