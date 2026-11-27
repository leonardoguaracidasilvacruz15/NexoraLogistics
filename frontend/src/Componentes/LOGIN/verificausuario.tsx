"use client";

import { apiUrl } from "@/lib/api";
import { useEffect, useRef, useState } from "react";

import { useRouter } from "next/navigation";

import {
  ShieldCheck,
  Clock3,
  UsersRound,
  MailCheck,
  Clock,
  Info,
  LockKeyhole,
  ArrowLeft,
  UserRound,
  Truck,
} from "lucide-react";

export default function VerificaUsuario() {
  const router = useRouter();

  // ============================================================
  // CÓDIGO
  // ============================================================

  const [codigo, setCodigo] = useState<string[]>(Array(6).fill(""));

  // ============================================================
  // EMAIL
  // ============================================================

  const [emailUsuario, setEmailUsuario] = useState("");
  // Informações exibidas antes da verificação (não são autorização).
  const [nomePendente, setNomePendente] = useState("");
  const [tipoPendente, setTipoPendente] = useState("");

  // ============================================================
  // TEMPO
  // BACKEND = 10 MINUTOS
  // ============================================================

  const [tempoRestante, setTempoRestante] = useState(600);

  // ============================================================
  // CARREGAMENTO
  // ============================================================

  const [verificando, setVerificando] = useState(false);

  // ============================================================
  // REFERÊNCIAS DOS INPUTS
  // ============================================================

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  // ============================================================
  // CARREGA EMAIL DO CLIENTE SALVO NO CADASTRO
  // ============================================================

  useEffect(() => {
    let cancelado = false;
    let limpar: void | (() => void);
    queueMicrotask(() => {
      if (cancelado) return;
      limpar = (() => {
        const email = sessionStorage.getItem("emailUsuario");

        if (!email) {
          alert("E-mail do usuário não encontrado.");

          router.push("/login");

          return;
        }

        setEmailUsuario(email);
        setNomePendente(sessionStorage.getItem("nomeVerificacaoPendente")?.trim() ?? "");
        const tipo = sessionStorage.getItem("tipoVerificacaoPendente")?.trim() ?? "";
        setTipoPendente(tipo === "CLIENTE" || tipo === "MOTORISTA" ? tipo : "");

        // COLOCA O CURSOR NO PRIMEIRO QUADRADO

        setTimeout(() => {
          inputRefs.current[0]?.focus();
        }, 100);
      })();
    });
    return () => {
      cancelado = true;
      limpar?.();
    };
  }, [router]);

  // ============================================================
  // CONTADOR
  // ============================================================

  useEffect(() => {
    let cancelado = false;
    let limpar: void | (() => void);
    queueMicrotask(() => {
      if (cancelado) return;
      limpar = (() => {
        if (tempoRestante <= 0) {
          return;
        }

        const intervalo = setInterval(() => {
          setTempoRestante((tempoAnterior) => tempoAnterior - 1);
        }, 1000);

        return () => {
          clearInterval(intervalo);
        };
      })();
    });
    return () => {
      cancelado = true;
      limpar?.();
    };
  }, [tempoRestante]);

  // ============================================================
  // FORMATA TEMPO
  // ============================================================

  function formatarTempo(segundos: number) {
    const minutos = Math.floor(segundos / 60);

    const segundosRestantes = segundos % 60;

    return (
      String(minutos).padStart(2, "0") +
      ":" +
      String(segundosRestantes).padStart(2, "0")
    );
  }

  // ============================================================
  // VERIFICAR CÓDIGO
  // ============================================================

  async function verificarCodigo() {
    const codigoCompleto = codigo.join("");

    const email = sessionStorage.getItem("emailUsuario");

    const fluxoVerificacao = sessionStorage.getItem("fluxoVerificacao");

    // ========================================================
    // VALIDA EMAIL
    // ========================================================

    if (!email) {
      alert("E-mail do usuário não encontrado.");

      router.push("/login");

      return;
    }

    // ========================================================
    // VALIDA CÓDIGO
    // ========================================================

    if (codigoCompleto.length !== 6) {
      alert("Digite os 6 dígitos do código.");

      return;
    }

    // ========================================================
    // CÓDIGO EXPIRADO
    // ========================================================

    if (tempoRestante <= 0) {
      alert("O código expirou. Solicite um novo código.");

      return;
    }

    // ========================================================
    // DEFINE QUAL ENDPOINT SERÁ USADO
    // ========================================================

    console.log("FLUXO:", fluxoVerificacao);

    console.log("EMAIL:", email);

    const endpoint =
      fluxoVerificacao === "cadastro"
        ? apiUrl("/api/verificacao/cadastro")
        : apiUrl("/api/verificacao/usuario");

    try {
      setVerificando(true);

      // ====================================================
      // ENVIA PARA O BACKEND
      // ====================================================

      const resposta = await fetch(endpoint, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          email: email,

          codigo: codigoCompleto,
        }),
      });

      const texto = await resposta.text();

      let dados: {
        sucesso?: boolean;
        mensagem?: string;
        token?: string;
        tipoUsuario?: string;
        nome?: string;
      };

      try {
        dados = texto
          ? JSON.parse(texto)
          : {
              sucesso: false,
              mensagem: "O servidor não retornou uma resposta válida.",
            };
      } catch {
        dados = {
          sucesso: false,
          mensagem: texto || "O servidor retornou uma resposta inválida.",
        };
      }

      // ====================================================
      // ERRO
      // ====================================================

      if (!resposta.ok) {
        alert(dados.mensagem || "Erro ao verificar código.");

        return;
      }

      // ====================================================
      // SALVA JWT
      // ====================================================

      if (dados.token) {
        sessionStorage.setItem("token", dados.token);

        sessionStorage.setItem("tipoUsuario", dados.tipoUsuario || "");
        sessionStorage.setItem("nomeUsuario", dados.nome || "");
      }
      // ====================================================
      // REMOVE MARCADOR DE CADASTRO
      // ====================================================

      sessionStorage.removeItem("fluxoVerificacao");
      sessionStorage.removeItem("nomeVerificacaoPendente");
      sessionStorage.removeItem("tipoVerificacaoPendente");

      // ====================================================
      // CLIENTE
      // ====================================================

      if (dados.tipoUsuario === "CLIENTE") {
        router.push("/PerfilCliente");

        return;
      }

      // ====================================================
      // MOTORISTA
      // ====================================================

      if (dados.tipoUsuario === "MOTORISTA") {
        router.push("/PerfilMotorista");

        return;
      }

      // ====================================================
      // TIPO NÃO ESPERADO
      // ====================================================

      alert("Tipo de usuário não reconhecido.");
    } catch (erro) {
      console.error("Erro ao verificar código:", erro);

      alert("Não foi possível conectar ao servidor.");
    } finally {
      setVerificando(false);
    }
  }

  // ============================================================
  // ALTERAR DÍGITO
  // ============================================================

  function alterarCodigo(index: number, valor: string) {
    // ========================================================
    // ACEITA APENAS NÚMERO
    // ========================================================

    const numero = valor.replace(/\D/g, "");

    if (numero.length > 1) {
      return;
    }

    const novoCodigo = [...codigo];

    novoCodigo[index] = numero;

    setCodigo(novoCodigo);

    // ========================================================
    // AVANÇA AUTOMATICAMENTE
    // ========================================================

    if (numero && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  // ============================================================
  // BACKSPACE / ENTER
  // ============================================================

  function tratarTecla(
    index: number,
    event: React.KeyboardEvent<HTMLInputElement>,
  ) {
    // ========================================================
    // BACKSPACE
    // ========================================================

    if (event.key === "Backspace" && !codigo[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }

    // ========================================================
    // ENTER
    // ========================================================

    if (event.key === "Enter") {
      verificarCodigo();
    }
  }

  // ============================================================
  // COLAR CÓDIGO
  // CTRL + V EM QUALQUER QUADRADO
  // ============================================================

  function colarCodigo(event: React.ClipboardEvent<HTMLInputElement>) {
    event.preventDefault();

    // PEGA O TEXTO COPIADO
    // REMOVE TUDO QUE NÃO FOR NÚMERO
    // PEGA NO MÁXIMO 6 DÍGITOS

    const texto = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (texto.length === 0) {
      return;
    }

    // ========================================================
    // DISTRIBUI OS NÚMEROS NOS 6 QUADRADOS
    // ========================================================

    const novoCodigo = Array(6).fill("");

    texto.split("").forEach((numero, index) => {
      novoCodigo[index] = numero;
    });

    setCodigo(novoCodigo);

    // ========================================================
    // SE COLAR 6 NÚMEROS, CURSOR FICA NO ÚLTIMO QUADRADO
    // ========================================================

    const ultimoIndex = Math.min(texto.length, 6) - 1;

    inputRefs.current[ultimoIndex]?.focus();
  }

  // ============================================================
  // RETURN
  // ============================================================

  return (
    <main
      className="
                min-h-screen
                bg-gray-50
                flex
                flex-col
                items-center
                justify-center
                p-4
            "
    >
      {/* ====================================================== */}
      {/* CONTAINER PRINCIPAL */}
      {/* ====================================================== */}

      <div
        className="
                    w-full
                    max-w-7xl
                    grid
                    grid-cols-1
                    lg:grid-cols-[44%_56%]
                    rounded-3xl
                    overflow-hidden
                    shadow-2xl
                    bg-white
                "
      >
        {/* ====================================================== */}
        {/* LADO ESQUERDO - NEXORA */}
        {/* ====================================================== */}

        <section
          className="
                        relative
                        min-h-[900px]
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

          <div className="text-center">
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

          <div className="mt-12">
            <div
              className="
                                w-20
                                h-1
                                bg-blue-500
                                mb-8
                                rounded-full
                                mx-auto
                            "
            />

            <p
              className="
                                text-2xl
                                text-gray-100
                                leading-10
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
                            mt-28
                        "
          >
            {/* SEGURANÇA */}

            <div>
              <ShieldCheck
                size={34}
                className="
                                    mx-auto
                                    mb-4
                                    text-blue-500
                                "
              />

              <p
                className="
                                    text-base
                                    text-gray-200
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
                size={34}
                className="
                                    mx-auto
                                    mb-4
                                    text-blue-500
                                "
              />

              <p
                className="
                                    text-base
                                    text-gray-200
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
                size={34}
                className="
                                    mx-auto
                                    mb-4
                                    text-blue-500
                                "
              />

              <p
                className="
                                    text-base
                                    text-gray-200
                                "
              >
                Soluções
                <br />
                que conectam
              </p>
            </div>
          </div>
        </section>

        {/* ====================================================== */}
        {/* LADO DIREITO - VERIFICAÇÃO */}
        {/* ====================================================== */}

        <section
          className="
                        min-h-[900px]
                        p-10
                        lg:p-14
                        flex
                        flex-col
                        justify-center
                    "
        >
          {/* CABEÇALHO */}

          <div className="text-center">
            <div
              className="
                                w-24
                                h-24
                                mx-auto
                                mb-6
                                rounded-full
                                bg-blue-50
                                flex
                                items-center
                                justify-center
                            "
            >
              <MailCheck size={48} className="text-blue-600" />
            </div>

            <h2
              className="
                                text-4xl
                                font-bold
                                text-slate-900
                            "
            >
              Verificação de usuário
            </h2>

            <p
              className="
                                mt-4
                                text-lg
                                text-gray-500
                            "
            >
              Enviamos um código de 6 dígitos para o e-mail
            </p>

            {/* ================================================= */}
            {/* EMAIL REAL DO CLIENTE */}
            {/* ================================================= */}

            <p
              className="
                                mt-2
                                text-xl
                                font-semibold
                                text-blue-600
                            "
            >
              {emailUsuario || "Carregando e-mail..."}
            </p>

            {/* IDENTIFICAÇÃO DINÂMICA DO LOGIN */}
            <div className="mx-auto mt-5 max-w-xl rounded-xl border border-blue-200 bg-blue-50 p-4 text-left text-sm text-slate-700">
              <p className="mb-2 font-bold text-blue-700">Conta em verificação</p>
              <p><span className="font-semibold">Nome:</span> {nomePendente || "Aguardando identificação"}</p>
              <p className="mt-1"><span className="font-semibold">Perfil:</span> {tipoPendente === "CLIENTE" ? "Cliente" : tipoPendente === "MOTORISTA" ? "Motorista" : "Aguardando identificação"}</p>
            </div>
          </div>

          {/* DIVISÓRIA */}

          <div
            className="
                            h-px
                            bg-gray-200
                            my-8
                        "
          />

          {/* INSTRUÇÃO */}

          <p
            className="
                            text-center
                            text-lg
                            font-medium
                            text-gray-600
                            mb-7
                        "
          >
            Digite o código recebido para continuar
          </p>

          {/* ====================================================== */}
          {/* CÓDIGO DE 6 DÍGITOS */}
          {/* ====================================================== */}

          <div
            className="
                            flex
                            justify-center
                            gap-4
                        "
          >
            {codigo.map((digito, index) => (
              <input
                key={index}
                ref={(elemento) => {
                  inputRefs.current[index] = elemento;
                }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digito}
                onChange={(e) => alterarCodigo(index, e.target.value)}
                onKeyDown={(e) => tratarTecla(index, e)}
                // =========================================
                // CTRL + V PREENCHE TODOS OS QUADRADOS
                // =========================================

                onPaste={(e) => colarCodigo(e)}
                className={`
                                        w-16
                                        h-16
                                        text-center
                                        text-2xl
                                        font-bold
                                        border
                                        rounded-xl
                                        outline-none
                                        text-gray-800
                                        transition

                                        ${
                                          index === 0
                                            ? "border-2 border-blue-500"
                                            : "border-gray-300 focus:border-blue-500"
                                        }
                                    `}
              />
            ))}
          </div>

          {/* ====================================================== */}
          {/* TEMPO */}
          {/* ====================================================== */}

          <div
            className="
                            mt-7
                            flex
                            items-center
                            justify-center
                            gap-2
                            text-gray-500
                        "
          >
            <Clock size={20} className="text-blue-600" />

            <p className="text-base">
              {tempoRestante > 0 ? "O código expira em" : "Código expirado"}

              {tempoRestante > 0 && (
                <span
                  className="
                                            ml-1
                                            font-bold
                                            text-blue-600
                                        "
                >
                  {formatarTempo(tempoRestante)}
                </span>
              )}
            </p>
          </div>

          {/* ====================================================== */}
          {/* AVISO */}
          {/* ====================================================== */}

          <div
            className="
                            mt-8
                            flex
                            items-start
                            gap-4
                            bg-blue-50
                            border
                            border-blue-200
                            rounded-xl
                            p-5
                        "
          >
            <Info
              size={24}
              className="
                                text-blue-600
                                mt-1
                            "
            />

            <div>
              <p
                className="
                                    font-semibold
                                    text-gray-700
                                "
              >
                Não recebeu o código?
              </p>

              <p className="text-gray-500">
                Verifique sua caixa de spam ou lixo eletrônico.
              </p>
            </div>
          </div>

          {/* ====================================================== */}
          {/* BOTÃO VERIFICAR */}
          {/* ====================================================== */}

          <button
            type="button"
            onClick={verificarCodigo}
            disabled={verificando || tempoRestante <= 0}
            className="
                            mt-7
                            w-full
                            flex
                            items-center
                            justify-center
                            gap-3
                            bg-blue-600
                            hover:bg-blue-700
                            text-white
                            text-lg
                            font-semibold
                            py-4
                            rounded-xl
                            transition

                            disabled:bg-slate-400
                            disabled:cursor-not-allowed
                        "
          >
            <LockKeyhole size={22} />

            {verificando ? "Verificando..." : "Verificar código"}
          </button>

          {/* ====================================================== */}
          {/* VOLTAR */}
          {/* ====================================================== */}

          <button
            type="button"
            onClick={() => router.push("/login")}
            className="
                            mt-5
                            flex
                            items-center
                            justify-center
                            gap-2
                            text-blue-600
                            font-medium
                            hover:underline
                        "
          >
            <ArrowLeft size={19} />
            Voltar para o login
          </button>

          {/* DIVISÓRIA */}

          <div
            className="
                            h-px
                            bg-gray-200
                            my-8
                        "
          />

          {/* ====================================================== */}
          {/* DESTINO */}
          {/* ====================================================== */}

          <p
            className="
                            text-center
                            text-lg
                            font-semibold
                            text-gray-800
                            mb-5
                        "
          >
            Após a verificação você será direcionado para:
          </p>

          {/* PORTAIS */}

          <div
            className="
                            grid
                            grid-cols-1
                            md:grid-cols-2
                            gap-4
                        "
          >
            {/* PORTAL CLIENTE */}

            <div
              className="
                                flex
                                items-center
                                gap-4
                                border
                                border-green-200
                                bg-green-50
                                rounded-xl
                                p-5
                            "
            >
              <div
                className="
                                    w-16
                                    h-16
                                    flex-shrink-0
                                    rounded-full
                                    bg-green-100
                                    flex
                                    items-center
                                    justify-center
                                "
              >
                <UserRound size={32} className="text-green-600" />
              </div>

              <div>
                <p
                  className="
                                        font-bold
                                        text-green-700
                                    "
                >
                  PORTAL CLIENTE
                </p>

                <p
                  className="
                                        mt-2
                                        text-sm
                                        leading-6
                                        text-gray-600
                                    "
                >
                  Acesso ao portal do cliente para acompanhar suas cargas,
                  pedidos e muito mais.
                </p>
              </div>
            </div>

            {/* PORTAL MOTORISTA */}

            <div
              className="
                                flex
                                items-center
                                gap-4
                                border
                                border-blue-200
                                bg-blue-50
                                rounded-xl
                                p-5
                            "
            >
              <div
                className="
                                    w-16
                                    h-16
                                    flex-shrink-0
                                    rounded-full
                                    bg-blue-100
                                    flex
                                    items-center
                                    justify-center
                                "
              >
                <Truck size={32} className="text-blue-600" />
              </div>

              <div>
                <p
                  className="
                                        font-bold
                                        text-blue-700
                                    "
                >
                  PORTAL MOTORISTA
                </p>

                <p
                  className="
                                        mt-2
                                        text-sm
                                        leading-6
                                        text-gray-600
                                    "
                >
                  Acesso ao portal do motorista para visualizar rotas, entregas
                  e ocorrências.
                </p>
              </div>
            </div>
          </div>

          {/* ====================================================== */}
          {/* SEGURANÇA */}
          {/* ====================================================== */}

          <div
            className="
                            mt-8
                            pt-6
                            border-t
                            border-gray-200
                            flex
                            items-center
                            justify-center
                            gap-4
                        "
          >
            <ShieldCheck size={28} className="text-blue-600" />

            <div>
              <p
                className="
                                    font-semibold
                                    text-gray-700
                                "
              >
                Acesso seguro e protegido
              </p>

              <p
                className="
                                    text-sm
                                    text-gray-500
                                "
              >
                Seus dados estão sempre protegidos conosco.
              </p>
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
    </main>
  );
}
