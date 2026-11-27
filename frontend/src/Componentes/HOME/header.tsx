"use client";
import Image from "next/image";

import Link from "next/link";

import { useState } from "react";
import { UserRound } from "lucide-react";

export default function Header() {
  const [menuAtivo, setMenuAtivo] = useState("inicio");

  return (
    <header className="w-full bg-[#03152e] text-white">
      {/* CONTEÚDO DO HEADER */}
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-4 md:flex-row md:px-8">
        {/* LOGO NEXORA */}
        <Link href="/" className="flex items-center">
          <Image
            src="/imagem/logo.png"
            alt="NEXORA Logistics"
            width={230}
            height={80}
            className="w-[230px] h-auto"
          />
        </Link>
        {/* FIM LOGO NEXORA */}

        {/* NAVEGAÇÃO */}
        <nav className="flex flex-wrap items-center justify-center gap-4 md:gap-10">
          <Link
            href="/"
            onClick={() => setMenuAtivo("inicio")}
            className={`border-b-2 pb-2 text-lg font-medium transition ${
              menuAtivo === "inicio"
                ? "border-blue-500 text-blue-400"
                : "border-transparent hover:border-blue-500 hover:text-blue-400"
            }`}
          >
            Início
          </Link>

          <Link
            href="#servicos"
            onClick={() => setMenuAtivo("servicos")}
            className={`border-b-2 pb-2 text-lg font-medium transition ${
              menuAtivo === "servicos"
                ? "border-blue-500 text-blue-400"
                : "border-transparent hover:border-blue-500 hover:text-blue-400"
            }`}
          >
            Serviços
          </Link>

          <Link
            href="#como-funciona"
            onClick={() => setMenuAtivo("como-funciona")}
            className={`border-b-2 pb-2 text-lg font-medium transition ${
              menuAtivo === "como-funciona"
                ? "border-blue-500 text-blue-400"
                : "border-transparent hover:border-blue-500 hover:text-blue-400"
            }`}
          >
            Como funciona
          </Link>

          <Link
            href="#sobre"
            onClick={() => setMenuAtivo("sobre")}
            className={`border-b-2 pb-2 text-lg font-medium transition ${
              menuAtivo === "sobre"
                ? "border-blue-500 text-blue-400"
                : "border-transparent hover:border-blue-500 hover:text-blue-400"
            }`}
          >
            Sobre nós
          </Link>

          <Link
            href="#contato"
            onClick={() => setMenuAtivo("contato")}
            className={`border-b-2 pb-2 text-lg font-medium transition ${
              menuAtivo === "contato"
                ? "border-blue-500 text-blue-400"
                : "border-transparent hover:border-blue-500 hover:text-blue-400"
            }`}
          >
            Contato
          </Link>
        </nav>
        {/* FIM NAVEGAÇÃO */}

        {/* BOTÃO ENTRAR */}
        <Link
          href="/login"
          className="flex items-center gap-2 rounded-full bg-blue-600 px-12 py-4 text-lg font-semibold transition hover:bg-blue-700"
        >
          <UserRound size={19} />
          Entrar
        </Link>
        {/* FIM BOTÃO ENTRAR */}
      </div>
      {/* FIM CONTEÚDO DO HEADER */}
    </header>
  );
}
