import Link from "next/link";
import type { ReactNode } from "react";
export default function PainelPagina({
  titulo,
  descricao,
  voltar,
  children,
}: {
  titulo: string;
  descricao?: string;
  voltar: string;
  children: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-slate-100 px-4 py-6 text-slate-900 md:px-8">
      <div className="mx-auto max-w-7xl">
        <Link
          href={voltar}
          className="mb-5 inline-flex rounded-xl border border-slate-200 bg-white px-4 py-2 font-semibold text-blue-700"
        >
          ← Voltar ao painel
        </Link>
        <h1 className="text-3xl font-bold">{titulo}</h1>
        {descricao && <p className="mt-2 text-slate-500">{descricao}</p>}
        <div className="mt-6">{children}</div>
      </div>
    </main>
  );
}
export function Aviso({ children }: { children: ReactNode }) {
  return (
    <p
      role="alert"
      className="mb-4 rounded-xl border border-red-200 bg-white p-4 text-red-700"
    >
      {children}
    </p>
  );
}
export const campo =
  "w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none focus:border-blue-500";
export const botao =
  "rounded-xl bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-50";
