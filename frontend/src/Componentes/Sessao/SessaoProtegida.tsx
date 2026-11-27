"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { apiUrl, mensagemApi } from "@/lib/api";
import {
  tokenAtual,
  limparSessao,
  atualizarSessao,
  rotaPerfil,
  type Perfil,
  type Setor,
  type Sessao,
} from "@/lib/sessao";
export default function SessaoProtegida({
  perfil,
  setor,
  children,
}: {
  perfil: Perfil;
  setor?: Setor;
  children: ReactNode;
}) {
  const router = useRouter();
  const [pronta, setPronta] = useState(false);
  const [erro, setErro] = useState("");
  useEffect(() => {
    const control = new AbortController();
    async function validar() {
      const token = tokenAtual();
      if (!token) {
        router.replace("/login");
        return;
      }
      try {
        const response = await fetch(apiUrl("/perfil"), {
          headers: { Authorization: "Bearer " + token },
          cache: "no-store",
          signal: control.signal,
        });
        if (response.status === 401) {
          limparSessao();
          router.replace("/login");
          return;
        }
        if (!response.ok) throw new Error(await mensagemApi(response));
        const sessao: Sessao = await response.json();
        atualizarSessao(sessao);
        const admNoSetor = perfil === "SETOR" && sessao.tipoUsuario === "ADM";
        if (
          !admNoSetor &&
          (sessao.tipoUsuario !== perfil || (setor && sessao.setor !== setor))
        ) {
          router.replace(rotaPerfil(sessao.tipoUsuario, sessao.setor));
          return;
        }
        if (!control.signal.aborted) setPronta(true);
      } catch (error) {
        if (!control.signal.aborted)
          setErro(
            error instanceof Error
              ? error.message
              : "Não foi possível validar sua sessão.",
          );
      }
    }
    void validar();
    return () => control.abort();
  }, [router, perfil, setor]);
  if (erro)
    return (
      <main className="min-h-screen bg-slate-100 p-8 flex items-center justify-center">
        <section
          role="alert"
          className="max-w-lg rounded-2xl bg-white p-8 shadow-sm"
        >
          <h1 className="text-xl font-bold text-slate-900">
            Não foi possível abrir o painel
          </h1>
          <p className="mt-3 text-slate-600">{erro}</p>
          <button
            className="mt-5 rounded-xl bg-blue-600 px-4 py-2 text-white"
            onClick={() => window.location.reload()}
          >
            Tentar novamente
          </button>
          <button
            className="ml-3 px-4 py-2 text-blue-700"
            onClick={() => {
              limparSessao();
              router.replace("/login");
            }}
          >
            Entrar novamente
          </button>
        </section>
      </main>
    );
  if (!pronta)
    return (
      <main
        className="min-h-screen flex items-center justify-center bg-slate-100 text-slate-600"
        role="status"
      >
        Validando acesso…
      </main>
    );
  return children;
}
