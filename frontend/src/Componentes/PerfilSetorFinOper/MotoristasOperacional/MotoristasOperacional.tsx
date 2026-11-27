"use client";

import { useEffect, useMemo, useState } from "react";
import { consultar, dataHora } from "@/lib/consulta";
import PainelPagina, {
  Aviso,
  campo,
  botao,
} from "@/Componentes/Interface/PainelPagina";
type Motorista = {
  motoristaId: number;
  habilitadoReboque:boolean;
  nome: string;
  email: string;
  telefone: string | null;
  cidade: string | null;
  uf: string | null;
  categoriaCnh: string | null;
  validadeCnh: string | null;
  statusCadastro: string | null;
  usuarioAtivo: boolean;
  usuarioBloqueado: boolean;
  situacaoAtendimento: string;
  servicoAtivoId: number | null;
  totalServicos: number;
};
type Historico = {
  servicoId: number;
  contratacaoId: number;
  status: string;
  aceitoEm: string | null;
  atualizadoEm: string | null;
};
export default function MotoristasOperacional() {
  const [salvandoReboque,setSalvandoReboque]=useState(false);
  const [lista, setLista] = useState<Motorista[]>([]),
    [id, setId] = useState<number | null>(null),
    [busca, setBusca] = useState(""),
    [aba, setAba] = useState("TODOS"),
    [erro, setErro] = useState(""),
    [carregando, setCarregando] = useState(true),
    [historico, setHistorico] = useState<Historico[]>([]),
    [erroHistorico, setErroHistorico] = useState(""),
    [revisao, setRevisao] = useState(0);
  useEffect(() => {
    const control = new AbortController();
    consultar<Motorista[]>("/operacional/motoristas", {
      signal: control.signal,
    })
      .then((data) => {
        if (!control.signal.aborted) {
          setLista(data);
          setId((atual) =>
            data.some((m) => m.motoristaId === atual)
              ? atual
              : (data[0]?.motoristaId ?? null),
          );
          setErro("");
        }
      })
      .catch((e) => {
        if (!control.signal.aborted)
          setErro(
            e instanceof Error ? e.message : "Falha ao carregar motoristas.",
          );
      })
      .finally(() => {
        if (!control.signal.aborted) setCarregando(false);
      });
  return () => control.abort();
  }, [revisao]);
  useEffect(() => {
    if (id === null) return;
    const control = new AbortController();
    consultar<Historico[]>("/operacional/motoristas/" + id + "/historico", {
      signal: control.signal,
    })
      .then((data) => {
        if (!control.signal.aborted) {
          setHistorico(data);
          setErroHistorico("");
        }
      })
      .catch((e) => {
        if (!control.signal.aborted)
          setErroHistorico(
            e instanceof Error ? e.message : "Falha ao carregar histórico.",
          );
      });
    return () => control.abort();
  }, [id]);
  const filtrados = useMemo(
    () =>
      lista.filter(
        (m) =>
          (aba === "TODOS" || m.situacaoAtendimento === aba) &&
          (m.nome + " " + (m.cidade ?? ""))
            .toLowerCase()
            .includes(busca.toLowerCase()),
      ),
    [lista, aba, busca],
  );
  const selecionado = lista.find((m) => m.motoristaId === id);
    async function habilitarReboque(){
    if(!selecionado||salvandoReboque)return;setSalvandoReboque(true);setErro("");
    try{await consultar(`/operacional/motoristas/${selecionado.motoristaId}/habilitacao-reboque`,{method:"PATCH",body:JSON.stringify({habilitado:!selecionado.habilitadoReboque})});setRevisao(r=>r+1);}
    catch(e){setErro(e instanceof Error?e.message:"Não foi possível alterar a habilitação para reboque.");}
    finally{setSalvandoReboque(false);}
  }
  return (
    <PainelPagina
      titulo="Motoristas"
      descricao="Cadastros, disponibilidade e histórico de serviços."
      voltar="/PerfilSetorOper"
    >
      {erro && <Aviso>{erro}</Aviso>}
      <div className="mb-5 flex flex-wrap gap-3">
        <input
          className={campo + " max-w-sm"}
          aria-label="Buscar motorista"
          placeholder="Buscar motorista ou cidade"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
        <select
          className={campo + " max-w-xs"}
          aria-label="Situação"
          value={aba}
          onChange={(e) => setAba(e.target.value)}
        >
          <option value="TODOS">Todos ({lista.length})</option>
          <option value="EM_ATENDIMENTO">Em atendimento</option>
          <option value="SEM_ATENDIMENTO">Sem atendimento</option>
        </select>
        <button className={botao} onClick={() => setRevisao((r) => r + 1)}>
          Atualizar
        </button>
      </div>
      <div className="grid gap-5 lg:grid-cols-[360px_minmax(0,1fr)]">
        <section className="rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="mb-4 font-bold">Lista de motoristas</h2>
          {carregando ? (
            <p role="status">Carregando…</p>
          ) : filtrados.length === 0 ? (
            <p>Nenhum motorista encontrado.</p>
          ) : (
            filtrados.map((m) => (
              <button
                key={m.motoristaId}
                onClick={() => {
                  setId(m.motoristaId);
                  setHistorico([]);
                  setErroHistorico("");
                }}
                className={
                  "mb-3 w-full rounded-xl border p-4 text-left " +
                  (id === m.motoristaId
                    ? "border-blue-500 bg-blue-50"
                    : "border-slate-200")
                }
              >
                <strong>{m.nome}</strong>
                <p className="mt-1 text-sm text-slate-500">
                  {m.cidade ?? "Cidade não informada"} {m.uf}
                </p>
                <p className="mt-1 text-xs text-blue-700">
                  {m.situacaoAtendimento.replaceAll("_", " ")}
                </p>
              </button>
            ))
          )}
        </section>
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          {selecionado ? (
            <>
              <h2 className="text-xl font-bold">{selecionado.nome}</h2>
              <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                <div>
                  <dt>Telefone</dt>
                  <dd>{selecionado.telefone ?? "Não informado"}</dd>
                </div>
                <div>
                  <dt>E-mail</dt>
                  <dd>{selecionado.email}</dd>
                </div>
                <div>
                  <dt>Categoria CNH</dt>
                  <dd>{selecionado.categoriaCnh ?? "Não informada"}</dd>
                </div>
                <div>
                  <dt>Cadastro</dt>
                  <dd>
                    {selecionado.usuarioBloqueado
                      ? "Bloqueado"
                      : selecionado.usuarioAtivo
                        ? "Ativo"
                        : "Inativo"}
                  </dd>
                </div>
              </dl>
              <section className="mt-6 rounded-xl border border-violet-200 bg-violet-50 p-4"><h3 className="font-bold text-violet-950">Serviços de reboque</h3><p className="mt-2 text-sm">{selecionado.habilitadoReboque?"Motorista habilitado para receber e aceitar chamados de reboque.":"Motorista ainda não habilitado para chamados de reboque."}</p><button type="button" className="mt-3 rounded-xl bg-violet-700 px-4 py-2 text-sm font-bold text-white disabled:opacity-50" disabled={salvandoReboque} onClick={()=>void habilitarReboque()}>{salvandoReboque?"Salvando…":selecionado.habilitadoReboque?"Desabilitar para reboque":"Habilitar para reboque"}</button></section>
              <h3 className="mb-3 mt-7 font-bold">Histórico de serviços</h3>
              {erroHistorico ? (
                <Aviso>{erroHistorico}</Aviso>
              ) : historico.length === 0 ? (
                <p className="text-slate-500">Nenhum serviço registrado.</p>
              ) : (
                historico.map((h) => (
                  <article
                    key={h.servicoId}
                    className="mb-2 rounded-xl border border-slate-200 p-4"
                  >
                    <strong>Serviço #{h.servicoId}</strong>
                    <p>{h.status.replaceAll("_", " ")}</p>
                    <p className="text-sm text-slate-500">
                      Aceito em: {dataHora(h.aceitoEm)}
                    </p>
                  </article>
                ))
              )}
            </>
          ) : (
            <p>Selecione um motorista.</p>
          )}
        </section>
      </div>
    </PainelPagina>
  );
}
