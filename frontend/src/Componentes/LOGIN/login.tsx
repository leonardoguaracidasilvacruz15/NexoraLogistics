"use client";

import { limparSessao } from "@/lib/sessao";
import { apiUrl, mensagemApi } from "@/lib/api";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
  Mail,
  LockKeyhole,
  Eye,
  LogIn,
  UserPlus,
  ShieldCheck,
  Clock3,
  UsersRound,
  Truck,
  X,
} from "lucide-react";

export default function LoginUsuario() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [enviando, setEnviando] = useState(false);

  // ======================================================
  // POPUP DE CADASTRO
  // ======================================================

  const [mostrarCadastro, setMostrarCadastro] = useState(false);

  // ======================================================
  // LOGIN
  // ======================================================

  async function fazerLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (enviando) return;
    setEnviando(true);
    try {
      const resposta = await fetch(apiUrl("/login"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), senha }),
      });
      const dados: { mensagem?: string; tipoUsuario?: string; nome?: string; setor?: string; email?: string } = await resposta
        .clone()
        .json()
        .catch(() => ({}));
      if (!resposta.ok)
        throw new Error(dados.mensagem || (await mensagemApi(resposta)));
      if (
        !dados.tipoUsuario ||
        !["CLIENTE", "MOTORISTA", "SETOR", "ADM"].includes(dados.tipoUsuario)
      )
        throw new Error("O servidor não confirmou o perfil de acesso.");
      limparSessao();
      sessionStorage.setItem("emailUsuario", email.trim().toLowerCase());
      // Dados informativos retornados pelo backend após validar a senha.
      // Não representam autorização; PIN + código ainda são obrigatórios.
      if (dados.tipoUsuario === "SETOR") {
        if (typeof dados.nome === "string" && dados.nome.trim()) {
          sessionStorage.setItem("nomeSetorPendente", dados.nome.trim());
        }
        if (typeof dados.setor === "string" && dados.setor.trim()) {
          sessionStorage.setItem("setorPendente", dados.setor.trim().toUpperCase());
        }
      }
      // Cliente e Motorista também exibem identificação na verificação.
      // Valores informativos: não substituem o código de e-mail nem o JWT.
      if (dados.tipoUsuario === "CLIENTE" || dados.tipoUsuario === "MOTORISTA") {
        if (typeof dados.nome === "string" && dados.nome.trim()) {
          sessionStorage.setItem("nomeVerificacaoPendente", dados.nome.trim());
        }
        sessionStorage.setItem("tipoVerificacaoPendente", dados.tipoUsuario);
      }
      if (dados.tipoUsuario === "ADM") router.push("/verificaadm");
      else if (dados.tipoUsuario === "SETOR") router.push("/verificasetor");
      else router.push("/verificausuario");
    } catch (erro) {
      alert(
        erro instanceof TypeError
          ? "Não foi possível conectar ao servidor. Tente novamente."
          : erro instanceof Error
            ? erro.message
            : "Não foi possível entrar.",
      );
    } finally {
      setEnviando(false);
    }
  }

  // ======================================================
  // RETURN
  // ======================================================

  return (
    <main
      className="
                min-h-screen
                bg-gray-50
                flex
                flex-col
                items-center
                justify-center
                p-6
            "
    >
      {/* ====================================================== */}
      {/* CONTAINER PRINCIPAL */}
      {/* ====================================================== */}

      <div
        className="
                    w-full
                    max-w-6xl
                    grid
                    grid-cols-1
                    lg:grid-cols-2
                    rounded-3xl
                    overflow-hidden
                    shadow-2xl
                    bg-white
                "
      >
        {/* ====================================================== */}
        {/* LADO ESQUERDO - NEXORA */}
        {/* BANNER INTEIRO LEVA PARA HOME */}
        {/* ====================================================== */}

        <Link
          href="/"
          className="
                        block
                        h-full
                        cursor-pointer
                    "
        >
          <section
            className="
                            relative
                            h-full
                            text-white
                            p-10
                            lg:p-16
                            flex
                            flex-col
                            justify-center
                            bg-cover
                            bg-center
                        "
            style={{
              backgroundImage: "url('/imagem/login.png')",
            }}
          >
            {/* LOGO */}

            <div className="mb-10 text-center">
              <div
                className="
                                    text-8xl
                                    lg:text-9xl
                                    font-bold
                                    text-blue-500
                                    leading-none
                                "
              >
                N
              </div>

              <h1
                className="
                                    mt-4
                                    text-5xl
                                    font-bold
                                    tracking-wide
                                "
              >
                NEXORA
              </h1>

              <p
                className="
                                    text-xl
                                    tracking-[0.35em]
                                    text-blue-400
                                "
              >
                LOGISTICS
              </p>
            </div>

            {/* FRASE */}

            <div className="mb-12">
              <div
                className="
                                    w-16
                                    h-1
                                    bg-blue-500
                                    mb-6
                                    rounded-full
                                    mx-auto
                                "
              />

              <p
                className="
                                    text-xl
                                    text-gray-200
                                    leading-8
                                    text-center
                                "
              >
                Conectando cargas.
                <br />
                Entregando confiança.
              </p>
            </div>

            {/* INFORMAÇÕES */}

            <div
              className="
                                grid
                                grid-cols-3
                                gap-6
                                text-center
                            "
            >
              {/* SEGURANÇA */}

              <div>
                <ShieldCheck
                  size={28}
                  className="
                                        mx-auto
                                        mb-3
                                        text-blue-500
                                    "
                />

                <p
                  className="
                                        text-sm
                                        text-gray-300
                                    "
                >
                  Segurança
                  <br />
                  em cada acesso
                </p>
              </div>

              {/* DISPONIBILIDADE */}

              <div>
                <Clock3
                  size={28}
                  className="
                                        mx-auto
                                        mb-3
                                        text-blue-500
                                    "
                />

                <p
                  className="
                                        text-sm
                                        text-gray-300
                                    "
                >
                  Disponível
                  <br />
                  24 horas
                </p>
              </div>

              {/* SOLUÇÕES */}

              <div>
                <UsersRound
                  size={28}
                  className="
                                        mx-auto
                                        mb-3
                                        text-blue-500
                                    "
                />

                <p
                  className="
                                        text-sm
                                        text-gray-300
                                    "
                >
                  Soluções
                  <br />
                  que conectam
                </p>
              </div>
            </div>
          </section>
        </Link>

        {/* ====================================================== */}
        {/* LADO DIREITO - LOGIN */}
        {/* ====================================================== */}

        <section
          className="
                        p-10
                        lg:p-16
                        flex
                        flex-col
                        justify-center
                    "
        >
          {/* CABEÇALHO */}

          <div className="text-center mb-10">
            <div
              className="
                                w-20
                                h-20
                                mx-auto
                                mb-6
                                rounded-full
                                bg-blue-50
                                flex
                                items-center
                                justify-center
                            "
            >
              <UsersRound size={38} className="text-blue-600" />
            </div>

            <h2
              className="
                                text-3xl
                                font-bold
                                text-slate-900
                            "
            >
              Acesse sua conta
            </h2>

            <p
              className="
                                mt-3
                                text-gray-500
                            "
            >
              Entre com seu e-mail e senha para continuar
            </p>
          </div>

          {/* ====================================================== */}
          {/* FORMULÁRIO */}
          {/* ====================================================== */}

          <form
            aria-busy={enviando}
            className="space-y-6"
            onSubmit={fazerLogin}
          >
            {/* EMAIL */}

            <div>
              <label
                className="
                                    block
                                    mb-2
                                    font-semibold
                                    text-gray-800
                                "
              >
                E-mail
              </label>

              <div
                className="
                                    flex
                                    items-center
                                    border
                                    border-gray-300
                                    rounded-xl
                                    px-4
                                    focus-within:border-blue-500
                                "
              >
                <Mail size={20} className="text-gray-400" />

                <input
                  type="email"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="
                                        w-full
                                        p-4
                                        outline-none
                                        text-gray-800
                                        placeholder:text-gray-500
                                    "
                />
              </div>
            </div>

            {/* SENHA */}

            <div>
              <label
                className="
                                    block
                                    mb-2
                                    font-semibold
                                    text-gray-800
                                "
              >
                Senha
              </label>

              <div
                className="
                                    flex
                                    items-center
                                    border
                                    border-gray-300
                                    rounded-xl
                                    px-4
                                    focus-within:border-blue-500
                                "
              >
                <LockKeyhole size={20} className="text-gray-400" />

                <input
                  type={mostrarSenha ? "text" : "password"}
                  placeholder="Digite sua senha"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  className="
                                        w-full
                                        p-4
                                        outline-none
                                        text-gray-800
                                        placeholder:text-gray-500
                                    "
                />

                <button
                  aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                  aria-pressed={mostrarSenha}
                  onClick={() => setMostrarSenha(!mostrarSenha)}
                  type="button"
                  className="
                                        text-gray-400
                                        hover:text-blue-600
                                    "
                >
                  <Eye size={20} />
                </button>
              </div>
            </div>

            {/* ESQUECEU A SENHA */}

            <div className="text-right">
              <button
                onClick={() =>
                  alert(
                    "Para recuperar seu acesso, entre em contato com a administração da NEXORA. Sua senha não será exibida nem enviada por esta tela.",
                  )
                }
                type="button"
                className="
                                    text-sm
                                    font-medium
                                    text-blue-600
                                    hover:underline
                                "
              >
                Esqueceu sua senha?
              </button>
            </div>

            {/* BOTÃO ENTRAR */}

            <button
              disabled={enviando}
              type="submit"
              className="
                                w-full
                                flex
                                items-center
                                justify-center
                                gap-2
                                bg-blue-600
                                hover:bg-blue-700
                                text-white
                                font-semibold
                                py-4
                                rounded-xl
                                transition
                            "
            >
              <LogIn size={20} />
              Entrar
            </button>
          </form>

          {/* ====================================================== */}
          {/* DIVISÓRIA */}
          {/* ====================================================== */}

          <div
            className="
                            flex
                            items-center
                            gap-4
                            my-8
                        "
          >
            <div
              className="
                                h-px
                                bg-gray-200
                                flex-1
                            "
            />

            <span className="text-gray-400">ou</span>

            <div
              className="
                                h-px
                                bg-gray-200
                                flex-1
                            "
            />
          </div>

          {/* ====================================================== */}
          {/* CADASTRO */}
          {/* ====================================================== */}

          <button
            type="button"
            onClick={() => setMostrarCadastro(true)}
            className="
                            w-full
                            flex
                            items-center
                            justify-center
                            gap-2
                            border
                            border-gray-300
                            text-blue-600
                            font-semibold
                            py-4
                            rounded-xl
                            hover:bg-blue-50
                            transition
                        "
          >
            <UserPlus size={20} />
            Cadastrar nova conta
          </button>

          {/* ====================================================== */}
          {/* SEGURANÇA */}
          {/* ====================================================== */}

          <div
            className="
                            mt-10
                            flex
                            items-center
                            justify-center
                            gap-3
                            text-gray-500
                        "
          >
            <ShieldCheck size={26} className="text-blue-600" />

            <div>
              <p
                className="
                                    font-semibold
                                    text-gray-700
                                "
              >
                Acesso seguro e protegido
              </p>

              <p className="text-sm">Seus dados estão protegidos conosco.</p>
            </div>
          </div>
        </section>
      </div>

      {/* ====================================================== */}
      {/* RODAPÉ */}
      {/* ====================================================== */}

      <p
        className="
                    mt-6
                    text-center
                    text-sm
                    text-gray-500
                "
      >
        © 2026{" "}
        <span
          className="
                        font-semibold
                        text-blue-600
                    "
        >
          NEXORA
        </span>{" "}
        Logistics. Todos os direitos reservados.
      </p>

      {/* ====================================================== */}
      {/* POPUP - ESCOLHER TIPO DE CADASTRO */}
      {/* ====================================================== */}

      {mostrarCadastro && (
        <div
          className="
                        fixed
                        inset-0
                        z-50
                        flex
                        items-center
                        justify-center
                        bg-black/55
                        p-4
                    "
          onClick={() => setMostrarCadastro(false)}
        >
          {/* POPUP */}

          <div
            className="
                            relative
                            w-full
                            max-w-[520px]
                            rounded-3xl
                            bg-white
                            p-8
                            shadow-2xl
                        "
            onClick={(e) => e.stopPropagation()}
          >
            {/* FECHAR */}

            <button
              type="button"
              onClick={() => setMostrarCadastro(false)}
              className="
                                absolute
                                right-5
                                top-5
                                flex
                                h-9
                                w-9
                                items-center
                                justify-center
                                rounded-full
                                text-gray-400
                                transition
                                hover:bg-gray-100
                                hover:text-gray-700
                            "
            >
              <X size={22} />
            </button>

            {/* ÍCONE */}

            <div
              className="
                                mx-auto
                                flex
                                h-20
                                w-20
                                items-center
                                justify-center
                                rounded-full
                                bg-blue-50
                                text-blue-600
                            "
            >
              <UserPlus size={40} strokeWidth={2} />
            </div>

            {/* TÍTULO */}

            <h2
              className="
                                mt-5
                                text-center
                                text-2xl
                                font-bold
                                text-[#10245d]
                            "
            >
              Como deseja se cadastrar?
            </h2>

            <p
              className="
                                mt-2
                                text-center
                                text-gray-500
                            "
            >
              Escolha o tipo de conta para continuar.
            </p>

            {/* OPÇÕES */}

            <div
              className="
                                mt-8
                                grid
                                grid-cols-2
                                gap-4
                            "
            >
              {/* CLIENTE */}

              <button
                type="button"
                onClick={() => router.push("/cadastrocliente")}
                className="
                                    group
                                    flex
                                    min-h-[210px]
                                    flex-col
                                    items-center
                                    justify-center
                                    rounded-2xl
                                    border
                                    border-blue-200
                                    bg-blue-50/50
                                    p-5
                                    text-center
                                    transition
                                    hover:-translate-y-1
                                    hover:border-blue-500
                                    hover:bg-blue-50
                                    hover:shadow-lg
                                "
              >
                <div
                  className="
                                        flex
                                        h-14
                                        w-14
                                        items-center
                                        justify-center
                                        rounded-full
                                        bg-white
                                        text-blue-600
                                        shadow-sm
                                    "
                >
                  <UsersRound size={30} />
                </div>

                <h3
                  className="
                                        mt-4
                                        text-xl
                                        font-bold
                                        text-[#10245d]
                                    "
                >
                  Cliente
                </h3>

                <p
                  className="
                                        mt-2
                                        text-sm
                                        text-gray-500
                                    "
                >
                  Quero contratar
                  <br />
                  transporte
                </p>

                <span
                  className="
                                        mt-4
                                        text-2xl
                                        font-bold
                                        text-blue-600
                                        transition
                                        group-hover:translate-x-1
                                    "
                >
                  →
                </span>
              </button>

              {/* MOTORISTA */}

              <button
                type="button"
                onClick={() => router.push("/cadastromotorista")}
                className="
                                    group
                                    flex
                                    min-h-[210px]
                                    flex-col
                                    items-center
                                    justify-center
                                    rounded-2xl
                                    border
                                    border-emerald-200
                                    bg-emerald-50/60
                                    p-5
                                    text-center
                                    transition
                                    hover:-translate-y-1
                                    hover:border-emerald-500
                                    hover:bg-emerald-50
                                    hover:shadow-lg
                                "
              >
                <div
                  className="
                                        flex
                                        h-14
                                        w-14
                                        items-center
                                        justify-center
                                        rounded-full
                                        bg-white
                                        text-emerald-600
                                        shadow-sm
                                    "
                >
                  <Truck size={31} />
                </div>

                <h3
                  className="
                                        mt-4
                                        text-xl
                                        font-bold
                                        text-emerald-700
                                    "
                >
                  Motorista
                </h3>

                <p
                  className="
                                        mt-2
                                        text-sm
                                        text-emerald-700
                                    "
                >
                  Quero trabalhar
                  <br />
                  como motorista
                </p>

                <span
                  className="
                                        mt-4
                                        text-2xl
                                        font-bold
                                        text-emerald-600
                                        transition
                                        group-hover:translate-x-1
                                    "
                >
                  →
                </span>
              </button>
            </div>

            {/* CANCELAR */}

            <div
              className="
                                mt-7
                                border-t
                                border-gray-200
                                pt-5
                                text-center
                            "
            >
              <button
                type="button"
                onClick={() => setMostrarCadastro(false)}
                className="
                                    text-sm
                                    font-medium
                                    text-gray-500
                                    transition
                                    hover:text-gray-800
                                "
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
