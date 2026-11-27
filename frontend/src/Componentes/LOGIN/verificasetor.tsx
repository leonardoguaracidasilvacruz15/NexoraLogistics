"use client";

import { apiUrl } from "@/lib/api";
// src/Componentes/LOGIN/verificasetor.tsx

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Clock3,
  UsersRound,
  UserRound,
  LockKeyhole,
  MailCheck,
  Clock,
  Info,
  ArrowLeft,
} from "lucide-react";

export default function VerificaSetor() {
  const router = useRouter();
  const [emailLogin, setEmailLogin] = useState("");
  const [nomePendente, setNomePendente] = useState("");
  const [setorPendente, setSetorPendente] = useState("");

  useEffect(() => {
    setEmailLogin(sessionStorage.getItem("emailUsuario")?.trim() ?? "");
    setNomePendente(sessionStorage.getItem("nomeSetorPendente")?.trim() ?? "");
    setSetorPendente(sessionStorage.getItem("setorPendente")?.trim() ?? "");
  }, []);

  const [pin, setPin] = useState(Array(10).fill(""));
  const [codigo, setCodigo] = useState(Array(6).fill(""));
  const [verificando, setVerificando] = useState(false);
  const verificandoRef = useRef(false);

  // Referências aos quadradinhos para avançar o foco.
  const pinRefs = useRef<Array<HTMLInputElement | null>>([]);
  const codigoRefs = useRef<Array<HTMLInputElement | null>>([]);

  // Ctrl+V preenche todos os quadradinhos do PIN, a partir do primeiro.
  function colarPin(event: React.ClipboardEvent<HTMLInputElement>) {
    event.preventDefault();
    const texto = event.clipboardData.getData("text").trim().slice(0, 10);
    const novoPin = Array(10).fill("");
    texto.split("").forEach((caractere, index) => {
      novoPin[index] = caractere;
    });
    setPin(novoPin);
    pinRefs.current[Math.min(texto.length, 10) - 1]?.focus();
  }

  // Ctrl+V preenche os seis quadradinhos do código de e-mail.
  function colarCodigo(event: React.ClipboardEvent<HTMLInputElement>) {
    event.preventDefault();
    const texto = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    const novoCodigo = Array(6).fill("");
    texto.split("").forEach((numero, index) => {
      novoCodigo[index] = numero;
    });
    setCodigo(novoCodigo);
    codigoRefs.current[Math.min(texto.length, 6) - 1]?.focus();
  }

  function alterarPin(index: number, valor: string) {
    const caractere = valor.slice(-1);
    setPin((anterior) =>
      anterior.map((atual, posicao) => (posicao === index ? caractere : atual)),
    );
    if (caractere && index < 9) pinRefs.current[index + 1]?.focus();
  }

  function alterarCodigo(index: number, valor: string) {
    const numero = valor.replace(/\D/g, "").slice(-1);
    setCodigo((anterior) =>
      anterior.map((atual, posicao) => (posicao === index ? numero : atual)),
    );
    if (numero && index < 5) codigoRefs.current[index + 1]?.focus();
  }

  function voltarCampo(
    event: React.KeyboardEvent<HTMLInputElement>,
    index: number,
    valor: string,
    tipo: "pin" | "codigo",
  ) {
    if (event.key === "Backspace" && !valor && index > 0) {
      (tipo === "pin" ? pinRefs : codigoRefs).current[index - 1]?.focus();
    }
  }

  async function verificarAcesso() {
    if (verificandoRef.current) return;
    const pinCompleto = pin.join("");
    const codigoCompleto = codigo.join("");
    const email = sessionStorage.getItem("emailUsuario");

    if (!email) {
      alert("E-mail não encontrado. Faça login novamente.");
      router.replace("/login");
      return;
    }

    if (
      pinCompleto.length !== 10 ||
      codigoCompleto.length !== 6 ||
      !/^\d{6}$/.test(codigoCompleto)
    ) {
      alert("Informe o PIN de 10 caracteres e o código de 6 dígitos.");
      return;
    }

    verificandoRef.current = true;
    setVerificando(true);
    try {
      const resposta = await fetch(apiUrl("/api/verificacao/setor"), {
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
        alert(dados.mensagem || "Não foi possível verificar o acesso.");
        return;
      }

      const rotas: Record<string, string> = {
        FINANCEIRO: "/PerfilSetorFin",
        OPERACIONAL: "/PerfilSetorOper",
        CENTRAL: "/PerfilSetorCen",
      };

      const setor =
        typeof dados.setor === "string" ? dados.setor.toUpperCase() : "";
      const destino = rotas[setor];

      if (dados.tipoUsuario !== "SETOR" || !dados.token || !destino) {
        alert("Resposta de autenticação incompleta ou setor não autorizado.");
        return;
      }

      sessionStorage.setItem("token", dados.token);
      sessionStorage.setItem("tipoUsuario", dados.tipoUsuario);
      sessionStorage.setItem("setor", setor);
      if (typeof dados.nome === "string" && dados.nome.trim()) {
        sessionStorage.setItem("nomeUsuario", dados.nome.trim());
      } else {
        sessionStorage.removeItem("nomeUsuario");
      }

      sessionStorage.removeItem("nomeSetorPendente");
      sessionStorage.removeItem("setorPendente");
      router.replace(destino);
    } catch (erro) {
      console.error("Erro ao verificar setor:", erro);
      alert("Falha de conexão ou resposta inválida do servidor.");
    } finally {
      verificandoRef.current = false;
      setVerificando(false);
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
        {/* LADO DIREITO - VERIFICAÇÃO DO SETOR */}
        {/* ====================================================== */}

        <section className="min-h-[900px] p-10 lg:p-14 flex flex-col justify-center">
          {/* CABEÇALHO */}
          <div className="text-center">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-blue-50 flex items-center justify-center">
              <ShieldCheck size={48} className="text-blue-600" />
            </div>

            <h2 className="text-4xl font-bold text-slate-900">
              Verificação do Setor
            </h2>

            <p className="mt-4 text-lg text-gray-500">
              Para acessar seu setor, confirme seu PIN
              <br />e o código enviado para o seu e-mail.
            </p>
          </div>

          {/* ====================================================== */}
          {/* FUNCIONÁRIO IDENTIFICADO */}
          {/* ====================================================== */}

          <div className="mt-8 flex items-center gap-5 border border-blue-200 rounded-xl p-5">
            <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center">
              <UserRound size={34} className="text-blue-600" />
            </div>

            <div>
              <p className="font-bold text-blue-600">
                Conta em verificação
              </p>

              <p className="mt-2 text-gray-600">
                E-mail:
                <span className="ml-2 font-semibold text-gray-800 break-all">
                  {emailLogin || "E-mail não identificado"}
                </span>
              </p>

              <p className="mt-1 text-gray-600">
                Nome:
                <span className="ml-2 font-semibold text-gray-800">
                  {nomePendente || "Nome não informado"}
                </span>
              </p>
              <p className="mt-1 text-gray-600">
                Setor:
                <span className="ml-2 font-bold text-blue-600">
                  {setorPendente || "Setor não informado"}
                </span>
              </p>
            </div>
          </div>

          {/* DIVISÓRIA */}
          <div className="h-px bg-gray-200 my-8" />

          {/* ====================================================== */}
          {/* PIN */}
          {/* ====================================================== */}

          <div>
            <div className="flex items-center gap-3">
              <LockKeyhole size={24} className="text-blue-600" />

              <div>
                <p className="text-lg font-bold text-gray-800">
                  PIN de segurança (10 caracteres)
                </p>

                <p className="text-gray-500">
                  Digite seu PIN de 10 caracteres para continuar.
                </p>
              </div>
            </div>

            <div className="flex justify-center gap-3 mt-6">
              {Array.from({ length: 10 }).map((_, index) => (
                <input
                  key={index}
                  type="password"
                  maxLength={1}
                  value={pin[index]}
                  ref={(elemento) => {
                    pinRefs.current[index] = elemento;
                  }}
                  onChange={(e) => alterarPin(index, e.target.value)}
                  onPaste={colarPin}
                  onKeyDown={(e) => voltarCampo(e, index, pin[index], "pin")}
                  className="w-12 h-14 text-center text-xl font-bold border border-gray-300 rounded-xl outline-none focus:border-blue-500 text-gray-800"
                />
              ))}
            </div>
          </div>

          {/* ====================================================== */}
          {/* CÓDIGO DO E-MAIL */}
          {/* ====================================================== */}

          <div className="mt-8">
            <div className="flex items-center gap-3">
              <MailCheck size={24} className="text-blue-600" />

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
                  maxLength={1}
                  value={codigo[index]}
                  ref={(elemento) => {
                    codigoRefs.current[index] = elemento;
                  }}
                  inputMode="numeric"
                  onChange={(e) => alterarCodigo(index, e.target.value)}
                  onPaste={colarCodigo}
                  onKeyDown={(e) =>
                    voltarCampo(e, index, codigo[index], "codigo")
                  }
                  className="w-16 h-16 text-center text-2xl font-bold border border-gray-300 rounded-xl outline-none focus:border-blue-500 text-gray-800"
                />
              ))}
            </div>
          </div>

          {/* TEMPO */}
          <div className="mt-6 flex items-center justify-center gap-2 text-gray-500">
            <Clock size={20} className="text-blue-600" />

            <p>
              O código expira em
              <span className="ml-1 font-bold text-blue-600">04:55</span>
            </p>
          </div>

          {/* AVISO */}
          <div className="mt-7 flex items-start gap-4 bg-blue-50 border border-blue-200 rounded-xl p-5">
            <Info size={24} className="text-blue-600 mt-1" />

            <div>
              <p className="font-semibold text-gray-700">
                Não recebeu o código?
              </p>

              <p className="text-gray-500">
                Verifique sua caixa de spam ou lixo eletrônico.
              </p>
            </div>
          </div>

          {/* BOTÃO */}
          <button
            type="button"
            onClick={verificarAcesso}
            disabled={verificando}
            className="mt-7 w-full flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-700 text-white text-lg font-semibold py-4 rounded-xl transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <LockKeyhole size={22} />

            {verificando ? "Verificando..." : "Verificar acesso"}
          </button>

          {/* VOLTAR */}
          <button
            type="button"
            onClick={() => router.push("/login")}
            className="mt-5 flex items-center justify-center gap-2 text-blue-600 font-medium hover:underline"
          >
            <ArrowLeft size={19} />
            Voltar para o login
          </button>

          {/* SEGURANÇA */}
          <div className="mt-8 pt-6 border-t border-gray-200 flex items-center justify-center gap-4">
            <ShieldCheck size={28} className="text-gray-500" />

            <div>
              <p className="font-semibold text-gray-700">
                Acesso seguro e protegido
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
