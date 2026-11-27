"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { limparSessao } from "@/lib/sessao";
type Menu = {
  titulo: string;
  href: string;
  descricao: string;
  pendente?: boolean;
};
type Indicador = { titulo: string; valor: number | null };
export default function PainelPerfil({
  titulo,
  descricao,
  menus,
  indicadores,
  erro,
  imagem,
}: {
  titulo: string;
  descricao: string;
  menus: Menu[];
  indicadores: Indicador[];
  erro?: string;
  imagem?: string;
}) {
  const router = useRouter();
  const [nome, setNome] = useState("Conta autenticada"),
    [agora, setAgora] = useState<Date | null>(null),
    [menuAberto, setMenuAberto] = useState(false);
  useEffect(() => {
    let ativo = true;
    queueMicrotask(() => {
      if (ativo) {
        setNome(sessionStorage.getItem("nomeUsuario") || "Conta autenticada");
        setAgora(new Date());
      }
    });
    const timer = setInterval(() => setAgora(new Date()), 1000);
    return () => {
      ativo = false;
      clearInterval(timer);
    };
  }, []);
  return (
    <div className="min-h-screen bg-slate-100 lg:flex">
      <aside
        className={
          (menuAberto ? "block " : "hidden ") +
          "border-b border-slate-800 bg-slate-950 p-6 text-white lg:sticky lg:top-0 lg:block lg:h-screen lg:w-72 lg:shrink-0 lg:overflow-y-auto"
        }
      >
        <Link href="/" className="text-2xl font-black tracking-wide">
          NEXORA
          <span className="block text-xs font-medium tracking-[.3em] text-blue-300">
            LOGISTICS
          </span>
        </Link>
        <p className="mb-6 mt-7 font-semibold text-blue-200">{titulo}</p>
        <nav aria-label="Áreas do perfil" className="space-y-2">
          {menus.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block rounded-xl px-4 py-3 font-semibold text-slate-200 hover:bg-blue-600 hover:text-white"
            >
              {item.titulo}
              {item.pendente && (
                <span className="ml-2 text-[10px] text-slate-400">
                  Indisponível
                </span>
              )}
            </Link>
          ))}
        </nav>
        <button
          className="mt-8 rounded-xl border border-slate-700 px-4 py-2 hover:bg-slate-800"
          onClick={() => {
            limparSessao();
            router.replace("/login");
          }}
        >
          Sair da conta
        </button>
      </aside>
      <main className="min-w-0 flex-1">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-5 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              className="rounded-lg border p-2 lg:hidden"
              aria-label="Abrir ou fechar menu"
              aria-expanded={menuAberto}
              onClick={() => setMenuAberto(!menuAberto)}
            >
              ☰
            </button>
            <div>
              <h1 className="text-xl font-bold text-slate-900">{titulo}</h1>
              <p className="text-sm text-slate-500">{nome}</p>
            </div>
          </div>
          <time
            className="text-sm text-slate-500"
            dateTime={agora?.toISOString()}
          >
            {agora ? agora.toLocaleString("pt-BR") : "Carregando horário…"}
          </time>
        </header>
        <div className="p-5 lg:p-8">
          <section
            className="relative overflow-hidden rounded-2xl bg-blue-950 p-8 text-white shadow-sm md:min-h-48"
            style={
              imagem
                ? {
                    backgroundImage:
                      "linear-gradient(90deg,rgba(2,6,23,.9),rgba(2,6,23,.4)),url(" +
                      imagem +
                      ")",
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                  }
                : undefined
            }
          >
            <h2 className="max-w-2xl text-3xl font-bold">{titulo}</h2>
            <p className="mt-3 max-w-2xl text-blue-100">{descricao}</p>
          </section>
          {erro && (
            <p
              role="alert"
              className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
            >
              Algumas informações não puderam ser carregadas: {erro}
            </p>
          )}
          <section
            aria-label="Indicadores"
            className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            {indicadores.map((item) => (
              <article
                key={item.titulo}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <p className="text-sm text-slate-500">{item.titulo}</p>
                <p className="mt-2 text-3xl font-bold text-slate-900">
                  {item.valor == null
                    ? "—"
                    : item.valor.toLocaleString("pt-BR")}
                </p>
              </article>
            ))}
          </section>
          <section
            aria-label="Acesso às áreas"
            className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3"
          >
            {menus.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-400 hover:shadow-md"
              >
                <h3 className="text-lg font-bold text-slate-900">
                  {item.titulo} →
                </h3>
                <p className="mt-2 text-sm text-slate-500">{item.descricao}</p>
                {item.pendente && (
                  <span className="mt-3 inline-block rounded bg-amber-50 px-2 py-1 text-xs text-amber-800">
                    Ainda indisponível
                  </span>
                )}
              </Link>
            ))}
          </section>
        </div>
      </main>
    </div>
  );
}
