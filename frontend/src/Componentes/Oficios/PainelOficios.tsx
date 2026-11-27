"use client";

import { useEffect, useState, type FormEvent } from "react";
import { consultar, baixar, dataHora } from "@/lib/consulta";
import PainelPagina, {
  Aviso,
  botao,
  campo,
} from "@/Componentes/Interface/PainelPagina";
type Oficio = {
  id: number;
  protocolo: string;
  remetente: string;
  destinatario: string;
  assunto: string;
  descricao: string;
  dataEnvio: string;
  status: string;
  temAnexo: boolean;
  nomeArquivo: string | null;
};
const setores = ["CENTRAL", "FINANCEIRO", "OPERACIONAL", "ADMINISTRADOR"];
export default function PainelOficios({
  origem,
  endpoint,
  voltar,
}: {
  origem: string;
  endpoint: string;
  voltar: string;
}) {
  const [lista, setLista] = useState<Oficio[]>([]),
    [aba, setAba] = useState<"recebidos" | "enviados">("recebidos"),
    [detalhe, setDetalhe] = useState<Oficio | null>(null),
    [destino, setDestino] = useState(""),
    [assunto, setAssunto] = useState(""),
    [descricao, setDescricao] = useState(""),
    [arquivo, setArquivo] = useState<File | null>(null),
    [erro, setErro] = useState(""),
    [sucesso, setSucesso] = useState(""),
    [salvando, setSalvando] = useState(false),
    [loading, setLoading] = useState(true),
    [revisao, setRevisao] = useState(0),
    [arquivoKey, setArquivoKey] = useState(0);
  useEffect(() => {
    const escolhido = new URLSearchParams(window.location.search).get("destino");
    let ativo = true;
    if (escolhido && setores.includes(escolhido) && escolhido !== origem)
      queueMicrotask(() => { if (ativo) setDestino(escolhido); });
    return () => { ativo = false; };
  }, [origem]);
  useEffect(() => {
    const control = new AbortController();
    consultar<Oficio[]>(endpoint + (aba === "recebidos" ? "/recebidos" : ""), {
      signal: control.signal,
    })
      .then((data) => {
        if (!control.signal.aborted) {
          setLista(data);
          setErro("");
        }
      })
      .catch((e) => {
        if (!control.signal.aborted)
          setErro(
            e instanceof Error
              ? e.message
              : "Não foi possível consultar os ofícios.",
          );
      })
      .finally(() => {
        if (!control.signal.aborted) setLoading(false);
      });
    return () => control.abort();
  }, [endpoint, aba, revisao]);
  async function abrir(id: number) {
    try {
      const data = await consultar<Oficio>(endpoint + "/" + id);
      setDetalhe(data);
      setLista((atual) => atual.map((o) => (o.id === id ? data : o)));
    } catch (e) {
      setErro(
        e instanceof Error ? e.message : "Não foi possível abrir o ofício.",
      );
    }
  }
  async function enviar(event: FormEvent) {
    event.preventDefault();
    if (salvando) return;
    setErro("");
    setSucesso("");
    if (arquivo && arquivo.size > 10 * 1024 * 1024) {
      setErro("O anexo deve ter no máximo 10 MB.");
      return;
    }
    const tipos = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "image/jpeg",
      "image/png",
    ];
    if (arquivo && !tipos.includes(arquivo.type)) {
      setErro("Selecione um arquivo PDF, Word, JPEG ou PNG.");
      return;
    }
    setSalvando(true);
    try {
      const form = new FormData();
      form.append(
        "dados",
        new Blob(
          [
            JSON.stringify({
              destinatario: destino,
              assunto: assunto.trim(),
              descricao: descricao.trim(),
            }),
          ],
          { type: "application/json" },
        ),
      );
      if (arquivo) form.append("arquivo", arquivo);
      await consultar<Oficio>(endpoint, { method: "POST", body: form });
      setDestino("");
      setAssunto("");
      setDescricao("");
      setArquivo(null);
      setArquivoKey((k) => k + 1);
      setSucesso("Ofício enviado e registrado.");
      setAba("enviados");
      setRevisao((r) => r + 1);
    } catch (e) {
      setErro(
        e instanceof Error ? e.message : "Não foi possível enviar o ofício.",
      );
    } finally {
      setSalvando(false);
    }
  }
  return (
    <PainelPagina
      titulo="Comunicação entre setores"
      descricao="Ofícios, mensagens formais e documentos."
      voltar={voltar}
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
      <div className="grid gap-6 xl:grid-cols-[420px_minmax(0,1fr)]">
        <form
          onSubmit={enviar}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h2 className="text-xl font-bold">Novo ofício</h2>
          <label className="block text-sm font-semibold">
            Setor destinatário
            <select
              required
              className={campo + " mt-2"}
              value={destino}
              onChange={(e) => setDestino(e.target.value)}
            >
              <option value="">Selecione o setor</option>
              {setores
                .filter((s) => s !== origem)
                .map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
            </select>
          </label>
          <label className="block text-sm font-semibold">
            Assunto
            <input
              required
              maxLength={120}
              className={campo + " mt-2"}
              value={assunto}
              onChange={(e) => setAssunto(e.target.value)}
            />
          </label>
          <label className="block text-sm font-semibold">
            Descrição
            <textarea
              required
              maxLength={4000}
              rows={6}
              className={campo + " mt-2"}
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
            />
          </label>
          <label className="block text-sm font-semibold">
            Anexo opcional, até 10 MB
            <input
              key={arquivoKey}
              type="file"
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
              className="mt-2 block w-full text-sm"
              onChange={(e) => setArquivo(e.target.files?.[0] ?? null)}
            />
          </label>
          <button
            disabled={
              salvando || !destino || !assunto.trim() || !descricao.trim()
            }
            className={botao}
          >
            {salvando ? "Enviando…" : "Enviar ofício"}
          </button>
        </form>
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-wrap gap-3">
            <button
              className={
                aba === "recebidos" ? botao : "rounded-xl border px-4 py-2"
              }
              onClick={() => {
                setAba("recebidos");
                setDetalhe(null);
              }}
            >
              Recebidos
            </button>
            <button
              className={
                aba === "enviados" ? botao : "rounded-xl border px-4 py-2"
              }
              onClick={() => {
                setAba("enviados");
                setDetalhe(null);
              }}
            >
              Enviados
            </button>
            <button
              className="ml-auto text-blue-700"
              onClick={() => setRevisao((r) => r + 1)}
            >
              Atualizar
            </button>
          </div>
          {loading ? (
            <p role="status">Carregando…</p>
          ) : lista.length === 0 ? (
            <p className="text-slate-500">Nenhum ofício encontrado.</p>
          ) : (
            <div className="max-h-[560px] space-y-3 overflow-y-auto">
              {lista.map((o) => (
                <button
                  key={o.id}
                  onClick={() => void abrir(o.id)}
                  className="block w-full rounded-xl border border-slate-200 p-4 text-left hover:border-blue-400"
                >
                  <div className="flex justify-between gap-3">
                    <strong>{o.assunto}</strong>
                    <span className="text-xs text-blue-700">{o.status}</span>
                  </div>
                  <p className="mt-2 text-sm text-slate-500">
                    {o.protocolo} •{" "}
                    {aba === "recebidos" ? o.remetente : o.destinatario} •{" "}
                    {dataHora(o.dataEnvio)}
                  </p>
                  {o.temAnexo && (
                    <p className="mt-1 text-xs">Anexo disponível</p>
                  )}
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
      {detalhe && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          onClick={() => setDetalhe(null)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label={detalhe.assunto}
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="float-right rounded border px-3 py-1"
              aria-label="Fechar ofício"
              onClick={() => setDetalhe(null)}
            >
              Fechar
            </button>
            <h2 className="pr-20 text-xl font-bold">{detalhe.assunto}</h2>
            <p className="mt-2 text-sm text-slate-500">
              {detalhe.remetente} → {detalhe.destinatario}
            </p>
            <p className="mt-5 whitespace-pre-wrap">{detalhe.descricao}</p>
            {detalhe.temAnexo && (
              <button
                className={botao + " mt-6"}
                onClick={() =>
                  void baixar(
                    endpoint + "/" + detalhe.id + "/arquivo",
                    detalhe.nomeArquivo ?? "anexo",
                  ).catch((e) =>
                    setErro(
                      e instanceof Error ? e.message : "Falha ao baixar anexo.",
                    ),
                  )
                }
              >
                Baixar {detalhe.nomeArquivo ?? "anexo"}
              </button>
            )}
          </section>
        </div>
      )}
    </PainelPagina>
  );
}
