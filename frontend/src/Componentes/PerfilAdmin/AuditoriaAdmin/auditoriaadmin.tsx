"use client";

import { useEffect, useState, type FormEvent } from "react";
import DetalhesAuditoria from "./DetalhesAuditoria";
import { consultar, dataHora } from "@/lib/consulta";
import PainelPagina, {
  Aviso,
  campo,
  botao,
} from "@/Componentes/Interface/PainelPagina";
type Evento = {
  id: number;
  usuarioId: number;
  usuarioNome?: string;
  setor?: string;
  acao: string;
  entidade: string;
  registroId: number | null;
  valorAnterior: string | null;
  valorNovo: string | null;
  dataHora: string;
};
export default function AuditoriaAdmin() {
  const [lista, setLista] = useState<Evento[]>([]),
    [total, setTotal] = useState<number | null>(null),
    [pagina, setPagina] = useState(0),
    [setor,setSetor]=useState(""),
    [acao, setAcao] = useState(""),
    [entidade, setEntidade] = useState(""),
    [filtro, setFiltro] = useState(""),
    [erro, setErro] = useState(""),
    [loading, setLoading] = useState(true),
    [revisao, setRevisao] = useState(0),
    [selecionado, setSelecionado] = useState<Evento | null>(null);
  useEffect(() => {
    const control = new AbortController();
    const path = "/adm/auditoria?pagina=" + pagina + "&tamanho=20" + filtro;
    Promise.all([
      consultar<Evento[]>(path, { signal: control.signal }),
      consultar<number>("/adm/auditoria/total?"+filtro.replace(/^&/,""), { signal: control.signal }),
    ])
      .then(([eventos, n]) => {
        if (!control.signal.aborted) {
          setLista(eventos);
          setTotal(n);
          setErro("");
        }
      })
      .catch((e) => {
        if (!control.signal.aborted)
          setErro(
            e instanceof Error
              ? e.message
              : "Não foi possível consultar a auditoria.",
          );
      })
      .finally(() => {
        if (!control.signal.aborted) setLoading(false);
      });
    return () => control.abort();
  }, [pagina, filtro, revisao]);
  function aplicar(e: FormEvent) {
    e.preventDefault();
    setPagina(0);
    setSelecionado(null);
    setFiltro(
      (setor ? "&setor="+encodeURIComponent(setor) : "") +
      (acao.trim() ? "&acao=" + encodeURIComponent(acao.trim()) : "") +
        (entidade.trim()
          ? "&entidade=" + encodeURIComponent(entidade.trim())
          : ""),
    );
  }
  return (
    <PainelPagina
      titulo="Auditoria"
      descricao="Ações da Central, Financeiro e Operacional: mensagens, pagamentos e alterações, com data e hora."
      voltar="/PerfilSetorAdmin"
    >
      {erro && <Aviso>{erro}</Aviso>}
      <p className="mb-4 text-sm text-slate-600">
        Eventos dos setores encontrados: {total ?? "—"}
      </p>
      <form onSubmit={aplicar} className="mb-5 flex flex-wrap gap-3"><select aria-label="Setor" value={setor} onChange={e=>setSetor(e.target.value)} className={campo+" max-w-xs"}><option value="">Todos os setores</option><option value="CENTRAL">Central</option><option value="FINANCEIRO">Financeiro</option><option value="OPERACIONAL">Operacional</option></select>
        <input
          className={campo + " max-w-xs"}
          aria-label="Ação"
          placeholder="Ação exata"
          value={acao}
          onChange={(e) => setAcao(e.target.value)}
        />
        <input
          className={campo + " max-w-xs"}
          aria-label="Entidade"
          placeholder="Entidade exata"
          value={entidade}
          onChange={(e) => setEntidade(e.target.value)}
        />
        <button className={botao}>Filtrar</button>
        <button
          type="button"
          className="rounded-xl border px-4 py-2"
          onClick={() => setRevisao((r) => r + 1)}
        >
          Atualizar
        </button>
      </form>
      <section className="overflow-x-auto rounded-2xl bg-white p-5 shadow-sm">
        {loading ? (
          <p role="status">Carregando…</p>
        ) : lista.length === 0 ? (
          <p>Nenhum evento encontrado.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b text-slate-500">
                <th className="p-3">Data e hora</th>
                <th className="p-3">Usuário</th>
                <th className="p-3">Ação</th>
                <th className="p-3">Entidade</th>
                <th className="p-3">Detalhes</th>
              </tr>
            </thead>
            <tbody>
              {lista.map((e) => (
                <tr key={e.id} className="border-b border-slate-100">
                  <td className="p-3">{dataHora(e.dataHora)}</td>
                  <td className="p-3"><p>{e.usuarioNome || "Usuário #" + e.usuarioId}</p><p className="mt-1 text-xs text-slate-500">{e.setor || "Setor não registrado"}</p></td>
                  <td className="p-3">{e.acao}</td>
                  <td className="p-3">
                    {e.entidade}{" "}
                    {e.registroId == null ? "" : "#" + e.registroId}
                  </td>
                  <td className="p-3">
                    <button
                      className="text-blue-700"
                      aria-label={`Visualizar evento ${e.id}`}
                      onClick={() => setSelecionado(e)}
                    >
                      Visualizar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <div className="mt-5 flex items-center justify-between">
          <button
            className={botao}
            disabled={pagina === 0}
            onClick={() => {
              setPagina((p) => p - 1);
              setSelecionado(null);
            }}
          >
            Anterior
          </button>
          <span>Página {pagina + 1}</span>
          <button
            className={botao}
            disabled={loading||total==null||(pagina+1)*20>=total}
            onClick={() => {
              setPagina((p) => p + 1);
              setSelecionado(null);
            }}
          >
            Próxima
          </button>
        </div>
      </section>
      {selecionado && <DetalhesAuditoria key={selecionado.id} evento={selecionado} onFechar={()=>setSelecionado(null)}/>}
    </PainelPagina>
  );
}
