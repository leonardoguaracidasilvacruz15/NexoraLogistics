"use client";
import PainelChamadoReboque from "./PainelChamadoReboque";

import { useEffect, useState, type FormEvent } from "react";
import { consultar, baixar, dataHora } from "@/lib/consulta";
import PainelPagina, {
  Aviso,
  campo,
  botao,
} from "@/Componentes/Interface/PainelPagina";
type Atendimento = {
  id: number;
  tipo: string;
  assunto: string;
  descricao: string;
  arquivoUrl: string | null;
  status: string;
  criadoEm: string;
  respostaCentral?: string | null;
};
export default function PainelAtendimento({
  endpoint,
  voltar,
  tipos,
}: {
  endpoint: string;
  voltar: string;
  tipos: { valor: string; nome: string }[];
}) {
  const [lista, setLista] = useState<Atendimento[]>([]),
    [tipo, setTipo] = useState(""),
    [assunto, setAssunto] = useState(""),
    [descricao, setDescricao] = useState(""),
    [arquivo, setArquivo] = useState<File | null>(null),
    [erro, setErro] = useState(""),
    [erroLista, setErroLista] = useState(""),
    [sucesso, setSucesso] = useState(""),
    [loading, setLoading] = useState(true),
    [salvando, setSalvando] = useState(false),
    [revisao, setRevisao] = useState(0),
    [arquivoKey, setArquivoKey] = useState(0);
  useEffect(() => {
    const control = new AbortController();
    consultar<Atendimento[]>(endpoint, { signal: control.signal })
      .then((data) => {
        if (!control.signal.aborted) {
          setLista(data);
          setErroLista("");
        }
      })
      .catch((e) => {
        if (!control.signal.aborted)
          setErroLista(
            e instanceof Error
              ? e.message
              : "Não foi possível consultar os atendimentos.",
          );
      })
      .finally(() => {
        if (!control.signal.aborted) setLoading(false);
      });
    return () => control.abort();
  }, [endpoint, revisao]);
  useEffect(() => {
    const atualizar=()=>setRevisao(r=>r+1);
    const timer=window.setInterval(atualizar,10000);window.addEventListener("focus",atualizar);
    return()=>{window.clearInterval(timer);window.removeEventListener("focus",atualizar);};
  }, []);
  async function enviar(event: FormEvent) {
    event.preventDefault();
    if (salvando) return;
    setErro("");
    setSucesso("");
    if (arquivo && arquivo.size > 5 * 1024 * 1024) {
      setErro("O anexo deve ter no máximo 5 MB.");
      return;
    }
    if (arquivo && !/\.(pdf|jpg|jpeg|png)$/i.test(arquivo.name)) {
      setErro("Selecione um arquivo PDF, JPEG ou PNG.");
      return;
    }
    setSalvando(true);
    try {
      const form = new FormData();
      form.append("tipo", tipo);
      form.append("assunto", assunto.trim());
      form.append("descricao", descricao.trim());
      if (arquivo) form.append("arquivo", arquivo);
      const novo = await consultar<Atendimento>(endpoint, {
        method: "POST",
        body: form,
      });
      setLista((atual) => [novo, ...atual]);
      setTipo("");
      setAssunto("");
      setDescricao("");
      setArquivo(null);
      setArquivoKey((k) => k + 1);
      setSucesso("Atendimento registrado. Acompanhe a resposta nesta página.");
      setRevisao((r) => r + 1);
    } catch (e) {
      setErro(
        e instanceof Error
          ? e.message
          : "Não foi possível enviar o atendimento.",
      );
    } finally {
      setSalvando(false);
    }
  }
  return (
    <PainelPagina
      titulo="Central de atendimento"
      descricao="Envie uma solicitação e acompanhe as respostas da equipe."
      voltar={voltar}
    >
      <div className="grid gap-6 xl:grid-cols-[420px_minmax(0,1fr)]">
        <form
          onSubmit={enviar}
          className="space-y-4 rounded-2xl bg-white p-6 shadow-sm"
        >
          <h2 className="text-xl font-bold">Nova solicitação</h2>
          {erro && <Aviso>{erro}</Aviso>}
          {sucesso && (
            <p
              role="status"
              className="rounded-xl bg-green-50 p-4 text-sm text-green-800"
            >
              {sucesso}
            </p>
          )}
          <label className="block text-sm font-semibold">
            Tipo
            <select
              required
              className={campo + " mt-2"}
              value={tipo}
              onChange={(e) => setTipo(e.target.value)}
            >
              <option value="">Selecione</option>
              {tipos.map((t) => (
                <option key={t.valor} value={t.valor}>
                  {t.nome}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-semibold">
            Assunto
            <input
              required
              maxLength={100}
              className={campo + " mt-2"}
              value={assunto}
              onChange={(e) => setAssunto(e.target.value)}
            />
          </label>
          <label className="block text-sm font-semibold">
            Descrição
            <textarea
              required
              rows={7}
              maxLength={500}
              className={campo + " mt-2"}
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
            />
          </label>
          <label className="block text-sm font-semibold">
            Anexo opcional, até 5 MB
            <input
              key={arquivoKey}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              className="mt-2 block w-full text-sm"
              onChange={(e) => setArquivo(e.target.files?.[0] ?? null)}
            />
          </label>
          <button
            className={botao}
            disabled={salvando || !tipo || !assunto.trim() || !descricao.trim()}
          >
            {salvando ? "Enviando…" : "Enviar solicitação"}
          </button>
        </form>
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-bold">Meus atendimentos</h2>
            <button
              className="text-blue-700"
              onClick={() => setRevisao((r) => r + 1)}
            >
              Atualizar
            </button>
          </div>
          {erroLista && <Aviso>{erroLista}</Aviso>}
          {loading ? (
            <p role="status">Carregando…</p>
          ) : lista.length === 0 ? (
            <p className="text-slate-500">Nenhum atendimento registrado.</p>
          ) : (
            <div className="space-y-4">
              {lista.map((a) => (
                <article
                  key={a.id}
                  className="rounded-xl border border-slate-200 p-5"
                >
                  <div className="flex flex-wrap justify-between gap-2">
                    <h3 className="font-bold">{a.assunto}</h3>
                    <span className="text-xs text-blue-700">
                      {a.status.replaceAll("_", " ")}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    #{a.id} • {dataHora(a.criadoEm)} •{" "}
                    {a.tipo.replaceAll("_", " ")}
                  </p>
                  <p className="mt-4 whitespace-pre-wrap text-sm">
                    {a.descricao}
                  </p>
                  {endpoint.startsWith("/motorista/")&&a.tipo==="REBOQUE"&&<PainelChamadoReboque id={a.id} origem="motorista"/>}
                  {a.arquivoUrl && (
                    <button
                      className="mt-3 text-sm text-blue-700"
                      onClick={() =>
                        void baixar(
                          endpoint + "/" + a.id + "/arquivo",
                          "anexo-atendimento-" + a.id,
                        ).catch((e) =>
                          setErroLista(
                            e instanceof Error
                              ? e.message
                              : "Falha ao baixar anexo.",
                          ),
                        )
                      }
                    >
                      Baixar anexo
                    </button>
                  )}
                  {a.respostaCentral && (
                    <div className="mt-4 rounded-xl bg-blue-50 p-4">
                      <h4 className="text-sm font-semibold text-blue-900">
                        Resposta da equipe
                      </h4>
                      <p className="mt-2 whitespace-pre-wrap text-sm text-blue-900">
                        {a.respostaCentral}
                      </p>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </PainelPagina>
  );
}
