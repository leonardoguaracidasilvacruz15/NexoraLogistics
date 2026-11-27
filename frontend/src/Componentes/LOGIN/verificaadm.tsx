"use client";

import { apiUrl } from "@/lib/api";
// src/Componentes/LOGIN/verificaadm.tsx

import { useState } from "react";
import { useRouter } from "next/navigation";

import {
  ShieldCheck,
  Clock3,
  UsersRound,
  Crown,
  LockKeyhole,
  MailCheck,
  Clock,
  Info,
  ArrowLeft,
} from "lucide-react";

export default function VerificaAdm() {
  const router = useRouter();

  const [pin, setPin] = useState<string[]>(Array(15).fill(""));

  const [codigo, setCodigo] = useState<string[]>(Array(6).fill(""));

  // ======================================================
  // VERIFICAR ACESSO ADMINISTRATIVO
  // ======================================================

  async function verificarAcessoAdm() {
    const pinCompleto = pin.join("");
    const codigoCompleto = codigo.join("");
    const email = sessionStorage.getItem("emailUsuario");

    if (!email) {
      alert("E-mail não encontrado. Faça login novamente.");
      router.replace("/login");
      return;
    }
    if (pinCompleto.length !== 15) {
      alert("Digite os 15 caracteres do PIN.");
      return;
    }
    if (!/^\d{6}$/.test(codigoCompleto)) {
      alert("Digite os 6 dígitos do código.");
      return;
    }

    try {
      const resposta = await fetch(apiUrl("/api/verificacao/adm"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          pin: pinCompleto,
          codigo: codigoCompleto,
        }),
      });

      const dados = await resposta.json();

      if (!resposta.ok || dados.sucesso !== true) {
        alert(dados.mensagem || "Erro ao verificar acesso administrativo.");
        return;
      }

      if (dados.tipoUsuario !== "ADM" || !dados.token) {
        alert("Resposta de autenticação administrativa inválida.");
        return;
      }

      sessionStorage.setItem("token", dados.token);
      sessionStorage.setItem("tipoUsuario", "ADM");
      sessionStorage.removeItem("setor");
      if (dados.nome) sessionStorage.setItem("nomeUsuario", dados.nome);

      router.replace("/PerfilSetorAdmin");
    } catch (erro) {
      console.error("Erro ao verificar administrador:", erro);
      alert("Falha de conexão ou resposta inválida do servidor.");
    }
  }

  // ======================================================
  // ALTERAR PIN
  // ======================================================

  function alterarPin(
    index: number,
    valor: string,
    elemento: HTMLInputElement,
  ) {
    const caractere = valor.slice(-1);

    const novoPin = [...pin];

    novoPin[index] = caractere;

    setPin(novoPin);

    // Avança automaticamente
    if (caractere && index < 14) {
      const proximo = elemento.nextElementSibling as HTMLInputElement | null;

      proximo?.focus();
    }
  }

  // ======================================================
  // COLAR PIN COMPLETO
  // ======================================================

  function colarPin(e: React.ClipboardEvent<HTMLInputElement>) {
    e.preventDefault();

    const texto = e.clipboardData.getData("text").trim().slice(0, 15);

    if (!texto) {
      return;
    }

    const novoPin = Array(15).fill("");

    texto.split("").forEach((caractere, index) => {
      novoPin[index] = caractere;
    });

    setPin(novoPin);
  }

  // ======================================================
  // ALTERAR CÓDIGO
  // ======================================================

  function alterarCodigo(
    index: number,
    valor: string,
    elemento: HTMLInputElement,
  ) {
    const numero = valor.replace(/\D/g, "").slice(-1);

    const novoCodigo = [...codigo];

    novoCodigo[index] = numero;

    setCodigo(novoCodigo);

    // Avança automaticamente
    if (numero && index < 5) {
      const proximo = elemento.nextElementSibling as HTMLInputElement | null;

      proximo?.focus();
    }
  }

  // ======================================================
  // COLAR CÓDIGO COMPLETO
  // ======================================================

  function colarCodigo(e: React.ClipboardEvent<HTMLInputElement>) {
    e.preventDefault();

    const texto = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (!texto) {
      return;
    }

    const novoCodigo = Array(6).fill("");

    texto.split("").forEach((numero, index) => {
      novoCodigo[index] = numero;
    });

    setCodigo(novoCodigo);
  }

  // ======================================================
  // BACKSPACE
  // ======================================================

  function voltarCampo(
    e: React.KeyboardEvent<HTMLInputElement>,
    valorAtual: string,
    index: number,
  ) {
    if (e.key === "Backspace" && !valorAtual && index > 0) {
      const anterior = e.currentTarget
        .previousElementSibling as HTMLInputElement | null;

      anterior?.focus();
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      {/* CONTAINER PRINCIPAL */}
      <div className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-[44%_56%] rounded-3xl overflow-hidden shadow-2xl bg-white">
        {/* ====================================================== */}
        {/* LADO ESQUERDO - NEXORA */}
        {/* ====================================================== */}

        <section
          className="relative min-h-[900px] text-white p-10 lg:p-16 flex flex-col justify-center bg-cover bg-center"
          style={{
            backgroundImage: "url('/imagem/login.png')",
          }}
        >
          {/* LOGO */}
          <div className="text-center">
            <div className="text-8xl lg:text-9xl font-bold text-blue-500 leading-none">
              N
            </div>

            <h1 className="mt-4 text-5xl font-bold tracking-wide">NEXORA</h1>

            <p className="text-xl tracking-[0.35em] text-blue-400">LOGISTICS</p>
          </div>

          {/* FRASE */}
          <div className="mt-12">
            <div className="w-20 h-1 bg-blue-500 mb-8 rounded-full mx-auto" />

            <p className="text-2xl text-gray-100 leading-10 text-center">
              Conectando cargas.
              <br />
              Entregando confiança.
            </p>
          </div>

          {/* INFORMAÇÕES */}
          <div className="grid grid-cols-3 gap-6 text-center mt-28">
            <div>
              <ShieldCheck size={34} className="mx-auto mb-4 text-blue-500" />

              <p className="text-base text-gray-200">
                Segurança
                <br />
                em cada acesso
              </p>
            </div>

            <div>
              <Clock3 size={34} className="mx-auto mb-4 text-blue-500" />

              <p className="text-base text-gray-200">
                Disponível
                <br />
                24 horas
              </p>
            </div>

            <div>
              <UsersRound size={34} className="mx-auto mb-4 text-blue-500" />

              <p className="text-base text-gray-200">
                Soluções
                <br />
                que conectam
              </p>
            </div>
          </div>
        </section>

        {/* ====================================================== */}
        {/* LADO DIREITO - VERIFICAÇÃO ADMINISTRATIVA */}
        {/* ====================================================== */}

        <section className="min-h-[900px] p-10 lg:p-14 flex flex-col justify-center">
          {/* CABEÇALHO */}
          <div className="text-center">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-violet-50 flex items-center justify-center">
              <ShieldCheck size={48} className="text-violet-600" />
            </div>

            <div className="flex items-center justify-center gap-3">
              <h2 className="text-4xl font-bold text-slate-900">
                Verificação Administrativa
              </h2>

              <span className="text-xs font-bold text-violet-700 border border-violet-300 bg-violet-50 px-2 py-1 rounded-md">
                NÍVEL MÁXIMO
              </span>
            </div>

            <p className="mt-4 text-lg text-gray-500">
              Para acessar o portal administrativo, confirme seu PIN
              <br />e o código enviado para o seu e-mail.
            </p>
          </div>

          {/* ====================================================== */}
          {/* ADMINISTRADOR IDENTIFICADO */}
          {/* ====================================================== */}

          <div className="mt-8 flex items-center gap-5 border border-violet-200 rounded-xl p-5">
            <div className="w-16 h-16 rounded-full bg-violet-600 flex items-center justify-center">
              <Crown size={34} className="text-white" />
            </div>

            <div>
              <p className="font-bold text-violet-700">
                Administrador identificado
              </p>

              <p className="mt-2 text-gray-600">
                Nome:
                <span className="ml-2 font-semibold text-gray-800">
                  Leonardo Silva
                </span>
              </p>

              <p className="mt-1 text-gray-600">
                Nível:
                <span className="ml-2 font-semibold text-gray-800">
                  Administrador Master
                </span>
                <span className="ml-3 text-xs font-bold text-violet-700 border border-violet-300 bg-violet-50 px-2 py-1 rounded-md">
                  ACESSO TOTAL
                </span>
              </p>
            </div>
          </div>

          {/* ====================================================== */}
          {/* ACESSO MONITORADO */}
          {/* ====================================================== */}

          <div className="mt-6 flex items-start gap-4 bg-violet-50 border border-violet-200 rounded-xl p-5">
            <LockKeyhole size={24} className="text-violet-600 mt-1" />

            <div>
              <p className="font-semibold text-violet-800">
                Acesso restrito e monitorado
              </p>

              <p className="text-gray-600">
                Todas as ações realizadas neste ambiente são registradas e
                auditadas automaticamente.
              </p>
            </div>
          </div>

          {/* ====================================================== */}
          {/* PIN */}
          {/* ====================================================== */}

          <div className="mt-7">
            <div className="flex items-center gap-3">
              <LockKeyhole size={24} className="text-violet-600" />

              <div>
                <p className="text-lg font-bold text-gray-800">
                  PIN administrativo (15 caracteres)
                </p>

                <p className="text-gray-500">
                  Digite seu PIN de 15 caracteres para continuar.
                </p>
              </div>
            </div>

            <div className="flex justify-center gap-2 mt-6">
              {Array.from({ length: 15 }).map((_, index) => (
                <input
                  key={index}
                  type="password"
                  maxLength={1}
                  value={pin[index]}
                  onChange={(e) =>
                    alterarPin(index, e.target.value, e.currentTarget)
                  }
                  onPaste={colarPin}
                  onKeyDown={(e) => voltarCampo(e, pin[index], index)}
                  className="w-10 h-14 text-center text-xl font-bold border border-gray-300 rounded-xl outline-none focus:border-violet-500 text-gray-800"
                />
              ))}
            </div>

            <p className="mt-3 text-right text-gray-500">
              {pin.filter((valor) => valor !== "").length} / 15
            </p>
          </div>

          {/* ====================================================== */}
          {/* CÓDIGO DO E-MAIL */}
          {/* ====================================================== */}

          <div className="mt-6">
            <div className="flex items-center gap-3">
              <MailCheck size={24} className="text-violet-600" />

              <div>
                <p className="text-lg font-bold text-gray-800">
                  Código enviado para o e-mail
                </p>

                <p className="text-gray-500">
                  Enviamos um código de 6 dígitos para o e-mail cadastrado.
                </p>
              </div>
            </div>

            <div className="flex justify-center gap-4 mt-6">
              {Array.from({ length: 6 }).map((_, index) => (
                <input
                  key={index}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={codigo[index]}
                  onChange={(e) =>
                    alterarCodigo(index, e.target.value, e.currentTarget)
                  }
                  onPaste={colarCodigo}
                  onKeyDown={(e) => voltarCampo(e, codigo[index], index)}
                  className="w-16 h-16 text-center text-2xl font-bold border border-gray-300 rounded-xl outline-none focus:border-violet-500 text-gray-800"
                />
              ))}
            </div>
          </div>

          {/* ====================================================== */}
          {/* TEMPO */}
          {/* ====================================================== */}

          <div className="mt-6 flex items-center justify-center gap-2 text-gray-500">
            <Clock size={20} className="text-violet-600" />

            <p>
              O código expira em
              <span className="ml-1 font-bold text-violet-600">04:55</span>
            </p>
          </div>

          {/* ====================================================== */}
          {/* AVISO */}
          {/* ====================================================== */}

          <div className="mt-7 flex items-start gap-4 bg-violet-50 border border-violet-200 rounded-xl p-5">
            <Info size={24} className="text-violet-600 mt-1" />

            <div>
              <p className="font-semibold text-gray-700">
                Não recebeu o código?
              </p>

              <p className="text-gray-500">
                Verifique sua caixa de spam ou lixo eletrônico.
              </p>
            </div>
          </div>

          {/* ====================================================== */}
          {/* BOTÃO */}
          {/* ====================================================== */}

          <button
            type="button"
            onClick={verificarAcessoAdm}
            className="mt-7 w-full flex items-center justify-center gap-3 bg-violet-600 hover:bg-violet-700 text-white text-lg font-semibold py-4 rounded-xl transition"
          >
            <LockKeyhole size={22} />
            Verificar acesso administrativo
          </button>

          {/* ====================================================== */}
          {/* VOLTAR */}
          {/* ====================================================== */}

          <button
            type="button"
            onClick={() => router.push("/login")}
            className="mt-5 flex items-center justify-center gap-2 text-violet-600 font-medium hover:underline"
          >
            <ArrowLeft size={19} />
            Voltar para o login
          </button>

          {/* ====================================================== */}
          {/* SEGURANÇA */}
          {/* ====================================================== */}

          <div className="mt-8 pt-6 border-t border-gray-200 flex items-center justify-center gap-4">
            <ShieldCheck size={28} className="text-gray-500" />

            <div>
              <p className="font-semibold text-gray-700">
                Ambiente seguro e protegido
              </p>

              <p className="text-sm text-gray-500">
                Seus dados estão sempre protegidos conosco.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* RODAPÉ */}
      <p className="mt-6 text-center text-sm text-gray-500">
        © 2026 <span className="font-semibold text-blue-600">NEXORA</span>{" "}
        Logistics. Todos os direitos reservados.
      </p>
    </main>
  );
}
