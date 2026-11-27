"use client";
import { LogOut } from "lucide-react";
import { limparSessao } from "@/lib/sessao";
export default function BotaoSair() {
  return <button type="button" onClick={() => { limparSessao(); window.location.replace("/login"); }}
    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:border-red-300 hover:bg-red-50 hover:text-red-700">
    <LogOut size={17} aria-hidden="true" /><span>Sair</span>
  </button>;
}
