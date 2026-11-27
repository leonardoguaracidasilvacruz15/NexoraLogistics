"use client";
import { mensagemApi } from "@/lib/api";

import { apiUrl } from "@/lib/api";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  UserRound,
  MapPin,
  FileText,
  LockKeyhole,
  Eye,
  EyeOff,
  Truck,
  Upload,
  ShieldCheck,
  ChartNoAxesColumnIncreasing,
  Headphones,
} from "lucide-react";

export default function CadastroMotorista() {
  const router = useRouter();

  function converterDataParaBackend(data: string) {
    if (!data) {
      return "";
    }

    const [dia, mes, ano] = data.split("/");

    return `${ano}-${mes}-${dia}`;
  }

  /* ================================================= */
  /* SENHA */
  /* ================================================= */

  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [aceitouTermos, setAceitouTermos] = useState(false);
  const [cnhFrenteArquivo, setCnhFrenteArquivo] = useState<File | null>(null);
  const [cnhVersoArquivo, setCnhVersoArquivo] = useState<File | null>(null);
  const [curriculoArquivo, setCurriculoArquivo] = useState<File | null>(null);

  const [documentoFrenteArquivo, setDocumentoFrenteArquivo] =
    useState<File | null>(null);
  const [documentoVersoArquivo, setDocumentoVersoArquivo] =
    useState<File | null>(null);
  const [fotoPerfilArquivo, setFotoPerfilArquivo] = useState<File | null>(null);

  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarConfirmarSenha, setMostrarConfirmarSenha] = useState(false);

  function senhaValida(senha: string) {
    const temMinimo8 = senha.length >= 8;
    const temMaiuscula = /[A-Z]/.test(senha);
    const temMinuscula = /[a-z]/.test(senha);
    const temNumero = /[0-9]/.test(senha);
    const temEspecial = /[^A-Za-z0-9]/.test(senha);

    return (
      temMinimo8 && temMaiuscula && temMinuscula && temNumero && temEspecial
    );
  }

  /* ================================================= */
  /* DADOS PESSOAIS */
  /* ================================================= */

  const [nome, setNome] = useState("");
  const [cpf, setCpf] = useState("");
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");

  /* ================================================= */
  /* DATA DE NASCIMENTO */
  /* ================================================= */

  const [dataNascimento, setDataNascimento] = useState("");
  const [mostrarCalendario, setMostrarCalendario] = useState(false);

  const hoje = new Date();

  const [mesAtual, setMesAtual] = useState(hoje.getMonth());
  const [anoAtual, setAnoAtual] = useState(hoje.getFullYear());

  const nomesMeses = [
    "Janeiro",
    "Fevereiro",
    "Março",
    "Abril",
    "Maio",
    "Junho",
    "Julho",
    "Agosto",
    "Setembro",
    "Outubro",
    "Novembro",
    "Dezembro",
  ];

  const diasSemana = ["D", "S", "T", "Q", "Q", "S", "S"];

  /* ================================================= */
  /* ENDEREÇO */
  /* ================================================= */

  const [cep, setCep] = useState("");
  const [rua, setRua] = useState("");
  const [numero, setNumero] = useState("");
  const [complemento, setComplemento] = useState("");
  const [bairro, setBairro] = useState("");
  const [cidade, setCidade] = useState("");
  const [estado, setEstado] = useState("");
  const [buscandoCep, setBuscandoCep] = useState(false);
  const [erroCep, setErroCep] = useState("");

  /* ================================================= */
  /* DADOS DO MOTORISTA */
  /* ================================================= */

  const [numeroCnh, setNumeroCnh] = useState("");
  const [categoriaCnh, setCategoriaCnh] = useState("");
  const [validadeCnh, setValidadeCnh] = useState("");

  /* ================================================= */
  /* FUNÇÕES - NOME */
  /* ================================================= */

  function formatarNome(valor: string) {
    const somenteLetras = valor.replace(/[^\p{L}\s]/gu, "");

    setNome(somenteLetras);
  }

  /* ================================================= */
  /* FUNÇÕES - CPF */
  /* ================================================= */

  function formatarCpf(valor: string) {
    const numeros = valor.replace(/\D/g, "").slice(0, 11);

    let cpfFormatado = numeros;

    if (numeros.length > 3) {
      cpfFormatado = numeros.slice(0, 3) + "." + numeros.slice(3);
    }

    if (numeros.length > 6) {
      cpfFormatado =
        numeros.slice(0, 3) +
        "." +
        numeros.slice(3, 6) +
        "." +
        numeros.slice(6);
    }

    if (numeros.length > 9) {
      cpfFormatado =
        numeros.slice(0, 3) +
        "." +
        numeros.slice(3, 6) +
        "." +
        numeros.slice(6, 9) +
        "-" +
        numeros.slice(9, 11);
    }

    setCpf(cpfFormatado);
  }

  /* ================================================= */
  /* FUNÇÕES - TELEFONE */
  /* ================================================= */

  function formatarTelefone(valor: string) {
    let numeros = valor.replace(/\D/g, "");

    numeros = numeros.slice(0, 13);

    let telefoneFormatado = numeros;

    if (numeros.length > 2) {
      telefoneFormatado = numeros.slice(0, 2) + "(" + numeros.slice(2);
    }

    if (numeros.length > 4) {
      telefoneFormatado =
        numeros.slice(0, 2) +
        "(" +
        numeros.slice(2, 4) +
        ")" +
        numeros.slice(4);
    }

    if (numeros.length > 9) {
      telefoneFormatado =
        numeros.slice(0, 2) +
        "(" +
        numeros.slice(2, 4) +
        ")" +
        numeros.slice(4, 9) +
        "-" +
        numeros.slice(9, 13);
    }

    setTelefone(telefoneFormatado);
  }

  /* ================================================= */
  /* FUNÇÕES - CALENDÁRIO */
  /* ================================================= */

  function quantidadeDiasMes(ano: number, mes: number) {
    return new Date(ano, mes + 1, 0).getDate();
  }

  function primeiroDiaMes(ano: number, mes: number) {
    return new Date(ano, mes, 1).getDay();
  }

  function mesAnterior() {
    if (mesAtual === 0) {
      setMesAtual(11);
      setAnoAtual(anoAtual - 1);
    } else {
      setMesAtual(mesAtual - 1);
    }
  }

  function proximoMes() {
    if (mesAtual === 11) {
      setMesAtual(0);
      setAnoAtual(anoAtual + 1);
    } else {
      setMesAtual(mesAtual + 1);
    }
  }

  function selecionarDia(dia: number) {
    const dataSelecionada = new Date(anoAtual, mesAtual, dia);

    if (dataSelecionada > hoje) {
      return;
    }

    const diaFormatado = String(dia).padStart(2, "0");

    const mesFormatado = String(mesAtual + 1).padStart(2, "0");

    setDataNascimento(`${diaFormatado}/${mesFormatado}/${anoAtual}`);

    setMostrarCalendario(false);
  }

  /* ================================================= */
  /* FUNÇÕES - CEP */
  /* ================================================= */

  function formatarCep(valor: string) {
    const numeros = valor.replace(/\D/g, "").slice(0, 8);

    if (numeros.length > 5) {
      setCep(numeros.slice(0, 5) + "-" + numeros.slice(5));
    } else {
      setCep(numeros);
    }

    setErroCep("");
  }

  async function buscarCep() {
    const cepSomenteNumeros = cep.replace(/\D/g, "");

    if (cepSomenteNumeros.length !== 8) {
      setErroCep("Digite um CEP válido com 8 números.");

      return;
    }

    try {
      setBuscandoCep(true);

      setErroCep("");

      const resposta = await fetch(
        `https://viacep.com.br/ws/${cepSomenteNumeros}/json/`,
      );

      if (!resposta.ok) {
        throw new Error("Erro ao consultar CEP.");
      }

      const dados = await resposta.json();

      if (dados.erro) {
        setErroCep("CEP não encontrado.");

        setRua("");
        setBairro("");
        setCidade("");
        setEstado("");

        return;
      }

      setRua(dados.logradouro || "");

      setBairro(dados.bairro || "");

      setCidade(dados.localidade || "");

      setEstado(dados.uf || "");
    } catch (erro) {
      console.error("Erro ao buscar CEP:", erro);

      setErroCep("Não foi possível consultar o CEP. Tente novamente.");
    } finally {
      setBuscandoCep(false);
    }
  }
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    // =================================================
    // VALIDAR CAMPOS OBRIGATÓRIOS
    // =================================================

    if (
      !nome ||
      !cpf ||
      !dataNascimento ||
      !telefone ||
      !email ||
      !numeroCnh ||
      !categoriaCnh ||
      !validadeCnh ||
      !cep ||
      !rua ||
      !numero ||
      !bairro ||
      !cidade ||
      !estado
    ) {
      alert("Preencha todos os campos obrigatórios.");

      return;
    }

    // =================================================
    // VALIDAR SENHA
    // =================================================

    if (!senhaValida(senha)) {
      alert("A senha não atende aos requisitos de segurança.");

      return;
    }

    if (senha !== confirmarSenha) {
      alert("Senha e confirmação de senha não coincidem.");

      return;
    }

    // =================================================
    // VALIDAR TERMOS
    // =================================================

    if (!aceitouTermos) {
      alert("Você precisa aceitar os termos para continuar.");

      return;
    }

    // =================================================
    // VALIDAR ARQUIVOS OBRIGATÓRIOS
    // =================================================

    if (!cnhFrenteArquivo) {
      alert("Envie a frente da CNH.");

      return;
    }

    if (!cnhVersoArquivo) {
      alert("Envie o verso da CNH.");

      return;
    }

    if (!curriculoArquivo) {
      alert("Envie o currículo.");

      return;
    }

    if (!documentoFrenteArquivo) {
      alert("Envie a frente do documento.");

      return;
    }

    if (!documentoVersoArquivo) {
      alert("Envie o verso do documento.");

      return;
    }

    try {
      // =================================================
      // DADOS TEXTUAIS
      // =================================================

      const dadosMotorista = {
        nome,

        cpf,

        dataNascimento: converterDataParaBackend(dataNascimento),

        telefone,

        email,

        cnh: numeroCnh,

        categoriaCnh,

        validadeCnh,

        cep,

        logradouro: rua,

        numero,

        complemento,

        bairro,

        cidade,

        uf: estado,

        senha,

        confirmarSenha,
      };

      // =================================================
      // MONTAR MULTIPART / FORMDATA
      // =================================================

      const formData = new FormData();

      // =================================================
      // JSON DO CADASTRO
      // =================================================

      formData.append(
        "dados",
        new Blob([JSON.stringify(dadosMotorista)], {
          type: "application/json",
        }),
      );

      // =================================================
      // ARQUIVOS OBRIGATÓRIOS
      // =================================================

      formData.append("cnhFrente", cnhFrenteArquivo);

      formData.append("cnhVerso", cnhVersoArquivo);

      formData.append("curriculo", curriculoArquivo);

      formData.append("documentoFrente", documentoFrenteArquivo);

      formData.append("documentoVerso", documentoVersoArquivo);

      // =================================================
      // FOTO OPCIONAL
      // =================================================

      if (fotoPerfilArquivo) {
        formData.append("fotoPerfil", fotoPerfilArquivo);
      }

      // =================================================
      // ENVIAR PARA O BACKEND
      // NÃO definir Content-Type manualmente.
      // O navegador adiciona o boundary do multipart.
      // =================================================

      const resposta = await fetch(apiUrl("/api/cadastro/motorista"), {
        method: "POST",

        body: formData,
      });

      // =================================================
      // TRATAR ERRO DO BACKEND
      // =================================================

      if (!resposta.ok) {
        const erro = await mensagemApi(resposta);

        throw new Error(erro || "Erro ao cadastrar motorista");
      }

      // =================================================
      // RESPOSTA DO BACKEND
      // =================================================

      const motoristaCriado = await resposta.json();

      console.log("Motorista cadastrado:", motoristaCriado);

      // =================================================
      // PREPARAR TELA DE VERIFICAÇÃO
      // =================================================

      sessionStorage.setItem("emailVerificacao", email);

      sessionStorage.setItem("fluxoVerificacao", "cadastro");

      sessionStorage.setItem("tipoUsuario", "MOTORISTA");

      // =================================================
      // REDIRECIONAR
      // =================================================

      router.push("/verificausuario");
    } catch (erro) {
      console.error("Erro no cadastro:", erro);

      alert(
        erro instanceof Error ? erro.message : "Erro ao cadastrar motorista",
      );
    }
  }

  /* ================================================= */
  /* RETURN */
  /* ================================================= */

  return (
    <div className="min-h-screen bg-slate-100 text-[#10245d]">
      {/* ================================================= */}
      {/* CONTEÚDO PRINCIPAL */}
      {/* ================================================= */}

      <main
        className="
                    mx-auto
                    grid
                    w-full
                    max-w-[1500px]
                    grid-cols-[420px_minmax(0,1fr)]
                    bg-slate-100
                                  "
      >
        {/* ================================================= */}
        {/* BANNER */}
        {/* ================================================= */}

        <Link href="/" className="block cursor-pointer">
          <aside
            className="
                        relative
                        h-full
                        min-h-full
                        bg-cover
                        text-white
                                   "
            style={{
              backgroundImage: "url('/imagem/cliente.png')",

              backgroundPosition: "center 55%",
            }}
          >
            {/* CAMADA ESCURA */}

            <div
              className="
                absolute
                inset-0
                bg-[#031426]/40
            "
            ></div>

            {/* CONTEÚDO */}

            <div
              className="
                relative
                z-10
                flex
                h-full
                flex-col
                px-10
                py-10
            "
            >
              {/* ESPAÇO FOTO */}

              <div className="h-[340px]"></div>

              {/* TEXTO */}

              <div>
                <h2
                  className="
                        text-4xl
                        font-bold
                        leading-[1.05]
                    "
                >
                  Mais estradas,
                  <br />
                  <span className="text-sky-400">
                    mais
                    <br />
                    oportunidades.
                  </span>
                </h2>

                <p
                  className="
                        mt-7
                        max-w-[300px]
                        text-lg
                        leading-relaxed
                        text-slate-100
                    "
                >
                  Faça parte da nossa rede
                  <br />
                  de motoristas e mova
                  <br />o futuro com a NEXORA.
                </p>
              </div>

              {/* BENEFÍCIOS */}

              <div className="mt-16 space-y-10">
                {/* VIAGENS SEGURAS */}

                <div className="flex items-center gap-6">
                  <ShieldCheck
                    size={52}
                    strokeWidth={1.8}
                    className="
                            shrink-0
                            text-sky-400
                        "
                  />

                  <div>
                    <p className="text-lg font-bold">Viagens seguras</p>

                    <p className="mt-1 text-base text-slate-200">
                      e confiáveis
                    </p>
                  </div>
                </div>

                {/* OPORTUNIDADES */}

                <div className="flex items-center gap-6">
                  <ChartNoAxesColumnIncreasing
                    size={52}
                    strokeWidth={1.8}
                    className="
                            shrink-0
                            text-sky-400
                        "
                  />

                  <div>
                    <p className="text-lg font-bold">Mais oportunidades</p>

                    <p className="mt-1 text-base text-slate-200">de fretes</p>
                  </div>
                </div>

                {/* SUPORTE */}

                <div className="flex items-center gap-6">
                  <Headphones
                    size={52}
                    strokeWidth={1.8}
                    className="
                            shrink-0
                            text-sky-400
                        "
                  />

                  <div>
                    <p className="text-lg font-bold">Suporte</p>

                    <p className="mt-1 text-base text-slate-200">
                      em todas as etapas
                    </p>
                  </div>
                </div>
              </div>

              {/* FRASE */}

              <p
                className="
                    mt-24
                    max-w-[300px]
                    text-xl
                    italic
                    leading-relaxed
                    text-slate-100
                "
              >
                “Juntos, levamos
                <br />
                desenvolvimento
                <br />
                ainda mais longe.”
              </p>
            </div>
          </aside>
        </Link>

        {/* ================================================= */}
        {/* FORMULÁRIO */}
        {/* ================================================= */}

        <section
          className="
                        min-w-0
                        bg-slate-100
                        p-6
                    "
        >
          <div
            className="
                            w-full
                            rounded-xl
                            bg-white
                            p-6
                            shadow-md
                        "
          >
            {/* ================================================= */}
            {/* TOPO */}
            {/* ================================================= */}

            <div
              className="
                                flex
                                items-start
                                gap-6
                            "
            >
              <div
                className="
                                    flex
                                    items-center
                                    gap-5
                                "
              >
                <div
                  className="
                                        flex
                                        h-20
                                        w-20
                                        shrink-0
                                        items-center
                                        justify-center
                                        rounded-full
                                        bg-emerald-600
                                        text-white
                                    "
                >
                  <Truck size={50} strokeWidth={2} />
                </div>

                <div>
                  <h1
                    className="
                                            text-4xl
                                            font-bold
                                            text-[#10245d]
                                        "
                  >
                    Cadastro de Motorista
                  </h1>

                  <p className="mt-1 text-slate-600">
                    Preencha seus dados para criar seu perfil de motorista na
                    NEXORA.
                  </p>

                  <p className="text-slate-600">É rápido, seguro e gratuito.</p>
                </div>
              </div>
            </div>

            {/* ================================================= */}
            {/* FORM */}
            {/* ================================================= */}

            <form onSubmit={handleSubmit}>
              {/* ================================================= */}
              {/* 1 - DADOS PESSOAIS */}
              {/* ================================================= */}

              <section className="mt-10">
                <div
                  className="
                                        mb-4
                                        flex
                                        items-center
                                        gap-4
                                        rounded-lg
                                        bg-emerald-50
                                        px-4
                                        py-3
                                    "
                >
                  <div
                    className="
                                            flex
                                            h-11
                                            w-11
                                            shrink-0
                                            items-center
                                            justify-center
                                            rounded-full
                                            bg-emerald-600
                                            text-white
                                        "
                  >
                    <UserRound size={32} strokeWidth={2} />
                  </div>

                  <div>
                    <h2 className="text-xl font-bold">1. Dados pessoais</h2>

                    <p className="text-sm text-slate-600">
                      Informe seus dados pessoais para identificação.
                    </p>
                  </div>
                </div>

                <div
                  className="
                                        grid
                                        grid-cols-6
                                        gap-x-5
                                        gap-y-4
                                    "
                >
                  {/* NOME */}

                  <div className="col-span-3">
                    <label className="mb-1 block text-sm font-semibold">
                      Nome completo <span className="text-red-500">*</span>
                    </label>

                    <input
                      type="text"
                      value={nome}
                      onChange={(e) => formatarNome(e.target.value)}
                      placeholder="Seu nome completo"
                      autoComplete="name"
                      className="
                                                w-full
                                                rounded-md
                                                border
                                                border-slate-300
                                                px-4
                                                py-2.5
                                                outline-none
                                                focus:border-emerald-500
                                            "
                    />
                  </div>

                  {/* CPF */}

                  <div className="col-span-3">
                    <label className="mb-1 block text-sm font-semibold">
                      CPF <span className="text-red-500">*</span>
                    </label>

                    <input
                      type="text"
                      value={cpf}
                      onChange={(e) => formatarCpf(e.target.value)}
                      placeholder="000.000.000-00"
                      inputMode="numeric"
                      maxLength={14}
                      className="
                                                w-full
                                                rounded-md
                                                border
                                                border-slate-300
                                                px-4
                                                py-2.5
                                                outline-none
                                                focus:border-emerald-500
                                            "
                    />
                  </div>

                  {/* DATA */}
                  <div className="relative col-span-1">
                    <label className="mb-1 block text-sm font-semibold">
                      Data de nascimento <span className="text-red-500">*</span>
                    </label>

                    <button
                      type="button"
                      onClick={() => setMostrarCalendario(!mostrarCalendario)}
                      className="
                                                flex
                                                w-full
                                                items-center
                                                justify-between
                                                rounded-md
                                                border
                                                border-slate-300
                                                bg-white
                                                px-4
                                                py-2.5
                                                text-left
                                                outline-none
                                                transition
                                                hover:border-emerald-400
                                                focus:border-emerald-500
                                                focus:ring-1
                                                focus:ring-emerald-500
                                            "
                    >
                      <span
                        className={
                          dataNascimento ? "text-slate-700" : "text-slate-400"
                        }
                      >
                        {dataNascimento || "dd/mm/aaaa"}
                      </span>

                      <CalendarDays size={20} className="text-[#10245d]" />
                    </button>

                    {/* CALENDÁRIO */}

                    {mostrarCalendario && (
                      <div
                        className="
                                                    absolute
                                                    left-0
                                                    top-[76px]
                                                    z-50
                                                    w-[330px]
                                                    rounded-xl
                                                    border
                                                    border-slate-200
                                                    bg-white
                                                    p-4
                                                    shadow-xl
                                                "
                      >
                        {/* CABEÇALHO */}

                        <div
                          className="
                                                        mb-4
                                                        flex
                                                        items-center
                                                        justify-between
                                                    "
                        >
                          <button
                            type="button"
                            onClick={mesAnterior}
                            className="
                                                            flex
                                                            h-9
                                                            w-9
                                                            items-center
                                                            justify-center
                                                            rounded-full
                                                            text-slate-600
                                                            transition
                                                            hover:bg-emerald-50
                                                            hover:text-emerald-600
                                                        "
                          >
                            <ChevronLeft size={20} />
                          </button>

                          <div className="text-center">
                            <p
                              className="
                                                                font-bold
                                                                text-[#10245d]
                                                            "
                            >
                              {nomesMeses[mesAtual]}
                            </p>

                            <input
                              type="number"
                              value={anoAtual}
                              min={1900}
                              max={hoje.getFullYear()}
                              onChange={(e) => {
                                const novoAno = Number(e.target.value);

                                if (
                                  novoAno >= 1900 &&
                                  novoAno <= hoje.getFullYear()
                                ) {
                                  setAnoAtual(novoAno);
                                }
                              }}
                              className="
                                                                mt-1
                                                                w-[82px]
                                                                rounded-md
                                                                border
                                                                border-slate-200
                                                                bg-white
                                                                px-2
                                                                py-1
                                                                text-center
                                                                text-sm
                                                                text-slate-600
                                                                outline-none
                                                                focus:border-emerald-500
                                                            "
                            />
                          </div>

                          <button
                            type="button"
                            onClick={proximoMes}
                            className="
                                                            flex
                                                            h-9
                                                            w-9
                                                            items-center
                                                            justify-center
                                                            rounded-full
                                                            text-slate-600
                                                            transition
                                                            hover:bg-emerald-50
                                                            hover:text-emerald-600
                                                        "
                          >
                            <ChevronRight size={20} />
                          </button>
                        </div>

                        <div
                          className="
                                                        mb-2
                                                        grid
                                                        grid-cols-7
                                                    "
                        >
                          {diasSemana.map((dia, index) => (
                            <div
                              key={index}
                              className="
                                                                    flex
                                                                    h-8
                                                                    items-center
                                                                    justify-center
                                                                    text-xs
                                                                    font-bold
                                                                    text-slate-400
                                                                "
                            >
                              {dia}
                            </div>
                          ))}
                        </div>

                        <div
                          className="
                                                        grid
                                                        grid-cols-7
                                                        gap-1
                                                    "
                        >
                          {Array.from({
                            length: primeiroDiaMes(anoAtual, mesAtual),
                          }).map((_, index) => (
                            <div key={`vazio-${index}`}></div>
                          ))}

                          {Array.from({
                            length: quantidadeDiasMes(anoAtual, mesAtual),
                          }).map((_, index) => {
                            const dia = index + 1;

                            const dataDia = new Date(anoAtual, mesAtual, dia);

                            const futuro = dataDia > hoje;

                            const valorData = `${String(dia).padStart(
                              2,
                              "0",
                            )}/${String(mesAtual + 1).padStart(
                              2,
                              "0",
                            )}/${anoAtual}`;

                            const selecionado = dataNascimento === valorData;

                            return (
                              <button
                                key={dia}
                                type="button"
                                disabled={futuro}
                                onClick={() => selecionarDia(dia)}
                                className={`
                                                                        flex
                                                                        h-9
                                                                        w-9
                                                                        items-center
                                                                        justify-center
                                                                        rounded-full
                                                                        text-sm
                                                                        font-medium
                                                                        transition

                                                                        ${
                                                                          futuro
                                                                            ? "cursor-not-allowed text-slate-300"
                                                                            : selecionado
                                                                              ? "bg-emerald-600 text-white"
                                                                              : "text-slate-700 hover:bg-emerald-50 hover:text-emerald-600"
                                                                        }
                                                                    `}
                              >
                                {dia}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* TELEFONE */}
                  <div className="col-span-2">
                    <label className="mb-1 block text-sm font-semibold">
                      Telefone <span className="text-red-500">*</span>
                    </label>

                    <input
                      type="tel"
                      value={telefone}
                      onChange={(e) => formatarTelefone(e.target.value)}
                      placeholder="55(00)00000-0000"
                      inputMode="numeric"
                      maxLength={17}
                      autoComplete="tel"
                      className="
                                                w-full
                                                rounded-md
                                                border
                                                border-slate-300
                                                px-4
                                                py-2.5
                                                outline-none
                                                focus:border-emerald-500
                                            "
                    />
                  </div>

                  {/* EMAIL */}
                  <div className="col-span-3">
                    <label className="mb-1 block text-sm font-semibold">
                      E-mail <span className="text-red-500">*</span>
                    </label>

                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="seu@email.com"
                      autoComplete="email"
                      className="
                                                w-full
                                                rounded-md
                                                border
                                                border-slate-300
                                                px-4
                                                py-2.5
                                                outline-none
                                                focus:border-emerald-500
                                            "
                    />
                  </div>
                </div>
              </section>

              {/* ================================================= */}
              {/* 2 - ENDEREÇO */}
              {/* ================================================= */}

              <section className="mt-8">
                <div
                  className="
                                        mb-4
                                        flex
                                        items-center
                                        gap-4
                                        rounded-lg
                                        bg-emerald-50
                                        px-4
                                        py-3
                                    "
                >
                  <div
                    className="
                                            flex
                                            h-11
                                            w-11
                                            shrink-0
                                            items-center
                                            justify-center
                                            rounded-full
                                            bg-emerald-600
                                            text-white
                                        "
                  >
                    <MapPin size={28} strokeWidth={2} />
                  </div>

                  <div>
                    <h2 className="text-xl font-bold">2. Endereço</h2>

                    <p className="text-sm text-slate-600">
                      Informe seu endereço completo.
                    </p>
                  </div>
                </div>

                {/* CEP */}

                <div className="mb-4">
                  <div className="flex items-end gap-4">
                    <div className="w-[220px]">
                      <label className="mb-1 block text-sm font-semibold">
                        CEP <span className="text-red-500">*</span>
                      </label>

                      <input
                        type="text"
                        value={cep}
                        onChange={(e) => formatarCep(e.target.value)}
                        placeholder="00000-000"
                        inputMode="numeric"
                        maxLength={9}
                        className="
                                                    w-full
                                                    rounded-md
                                                    border
                                                    border-slate-300
                                                    px-4
                                                    py-2.5
                                                    outline-none
                                                    focus:border-emerald-500
                                                "
                      />
                    </div>

                    <button
                      type="button"
                      onClick={buscarCep}
                      disabled={buscandoCep}
                      className="
                                                rounded-md
                                                bg-emerald-600
                                                px-6
                                                py-2.5
                                                font-semibold
                                                text-white
                                                transition
                                                hover:bg-emerald-700
                                                disabled:cursor-not-allowed
                                                disabled:bg-emerald-400
                                            "
                    >
                      {buscandoCep ? "Buscando..." : "Buscar CEP"}
                    </button>
                  </div>

                  {erroCep && (
                    <p
                      className="
                                                mt-2
                                                text-sm
                                                font-medium
                                                text-red-500
                                            "
                    >
                      {erroCep}
                    </p>
                  )}
                </div>

                {/* RUA / NÚMERO / COMPLEMENTO */}

                <div
                  className="
                                        mb-4
                                        grid
                                        grid-cols-[2fr_0.8fr_1.2fr]
                                        gap-4
                                    "
                >
                  <div>
                    <label className="mb-1 block text-sm font-semibold">
                      Rua <span className="text-red-500">*</span>
                    </label>

                    <input
                      type="text"
                      value={rua}
                      readOnly
                      placeholder="Nome da rua"
                      className="
                                                w-full
                                                cursor-not-allowed
                                                rounded-md
                                                border
                                                border-slate-300
                                                bg-slate-100
                                                px-4
                                                py-2.5
                                                text-slate-700
                                                outline-none
                                            "
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-semibold">
                      Número <span className="text-red-500">*</span>
                    </label>

                    <input
                      type="text"
                      value={numero}
                      onChange={(e) => setNumero(e.target.value)}
                      placeholder="Nº"
                      className="
                                                w-full
                                                rounded-md
                                                border
                                                border-slate-300
                                                px-4
                                                py-2.5
                                                outline-none
                                                focus:border-emerald-500
                                            "
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-semibold">
                      Complemento
                    </label>

                    <input
                      type="text"
                      value={complemento}
                      onChange={(e) => setComplemento(e.target.value)}
                      placeholder="Apto, sala, etc."
                      className="
                                                w-full
                                                rounded-md
                                                border
                                                border-slate-300
                                                px-4
                                                py-2.5
                                                outline-none
                                                focus:border-emerald-500
                                            "
                    />
                  </div>
                </div>

                {/* BAIRRO / CIDADE / ESTADO */}

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="mb-1 block text-sm font-semibold">
                      Bairro <span className="text-red-500">*</span>
                    </label>

                    <input
                      type="text"
                      value={bairro}
                      readOnly
                      placeholder="Nome do bairro"
                      className="
                                                w-full
                                                cursor-not-allowed
                                                rounded-md
                                                border
                                                border-slate-300
                                                bg-slate-100
                                                px-4
                                                py-2.5
                                                text-slate-700
                                                outline-none
                                            "
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-semibold">
                      Cidade <span className="text-red-500">*</span>
                    </label>

                    <input
                      type="text"
                      value={cidade}
                      readOnly
                      placeholder="Nome da cidade"
                      className="
                                                w-full
                                                cursor-not-allowed
                                                rounded-md
                                                border
                                                border-slate-300
                                                bg-slate-100
                                                px-4
                                                py-2.5
                                                text-slate-700
                                                outline-none
                                            "
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-semibold">
                      Estado <span className="text-red-500">*</span>
                    </label>

                    <select
                      value={estado}
                      disabled
                      className="
                                                w-full
                                                cursor-not-allowed
                                                rounded-md
                                                border
                                                border-slate-300
                                                bg-slate-100
                                                px-4
                                                py-2.5
                                                text-slate-700
                                                outline-none
                                            "
                    >
                      <option value="">Selecione</option>

                      <option value="AC">AC</option>
                      <option value="AL">AL</option>
                      <option value="AP">AP</option>
                      <option value="AM">AM</option>
                      <option value="BA">BA</option>
                      <option value="CE">CE</option>
                      <option value="DF">DF</option>
                      <option value="ES">ES</option>
                      <option value="GO">GO</option>
                      <option value="MA">MA</option>
                      <option value="MT">MT</option>
                      <option value="MS">MS</option>
                      <option value="MG">MG</option>
                      <option value="PA">PA</option>
                      <option value="PB">PB</option>
                      <option value="PR">PR</option>
                      <option value="PE">PE</option>
                      <option value="PI">PI</option>
                      <option value="RJ">RJ</option>
                      <option value="RN">RN</option>
                      <option value="RS">RS</option>
                      <option value="RO">RO</option>
                      <option value="RR">RR</option>
                      <option value="SC">SC</option>
                      <option value="SP">SP</option>
                      <option value="SE">SE</option>
                      <option value="TO">TO</option>
                    </select>
                  </div>
                </div>
              </section>

              {/* ================================================= */}
              {/* 3 - DADOS DO MOTORISTA */}
              {/* ================================================= */}

              <section className="mt-8">
                <div
                  className="
                                        mb-4
                                        flex
                                        items-center
                                        gap-4
                                        rounded-lg
                                        bg-emerald-50
                                        px-4
                                        py-3
                                    "
                >
                  <div
                    className="
                                            flex
                                            h-11
                                            w-11
                                            shrink-0
                                            items-center
                                            justify-center
                                            rounded-full
                                            bg-emerald-600
                                            text-white
                                        "
                  >
                    <Truck size={28} strokeWidth={2} />
                  </div>

                  <div>
                    <h2 className="text-xl font-bold">3. Dados do motorista</h2>

                    <p className="text-sm text-slate-600">
                      Informe seus dados profissionais.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  {/* NÚMERO CNH */}

                  <div>
                    <label className="mb-1 block text-sm font-semibold">
                      Nº da CNH <span className="text-red-500">*</span>
                    </label>

                    <input
                      type="text"
                      value={numeroCnh}
                      onChange={(e) =>
                        setNumeroCnh(
                          e.target.value.replace(/\D/g, "").slice(0, 11),
                        )
                      }
                      placeholder="Digite o número da CNH"
                      inputMode="numeric"
                      maxLength={11}
                      className="
                                                w-full
                                                rounded-md
                                                border
                                                border-slate-300
                                                px-4
                                                py-2.5
                                                outline-none
                                                focus:border-emerald-500
                                            "
                    />
                  </div>

                  {/* CATEGORIA CNH */}

                  <div>
                    <label className="mb-1 block text-sm font-semibold">
                      Categoria da CNH <span className="text-red-500">*</span>
                    </label>

                    <select
                      value={categoriaCnh}
                      onChange={(e) => setCategoriaCnh(e.target.value)}
                      className="
                                                w-full
                                                rounded-md
                                                border
                                                border-slate-300
                                                bg-white
                                                px-4
                                                py-2.5
                                                outline-none
                                                focus:border-emerald-500
                                            "
                    >
                      <option value="">Selecione</option>

                      <option value="A">A</option>
                      <option value="B">B</option>
                      <option value="C">C</option>
                      <option value="D">D</option>
                      <option value="E">E</option>
                      <option value="AC">AC</option>
                      <option value="ACC">ACC</option>
                    </select>
                  </div>

                  {/* VALIDADE CNH */}

                  <div>
                    <label className="mb-1 block text-sm font-semibold">
                      Validade da CNH <span className="text-red-500">*</span>
                    </label>

                    <input
                      type="date"
                      value={validadeCnh}
                      onChange={(e) => setValidadeCnh(e.target.value)}
                      className="
                                                w-full
                                                rounded-md
                                                border
                                                border-slate-300
                                                px-4
                                                py-2.5
                                                outline-none
                                                focus:border-emerald-500
                                            "
                    />
                  </div>
                </div>

                {/* UPLOADS CNH + CURRÍCULO */}

                <div className="mt-5 grid grid-cols-3 gap-4">
                  <div>
                    <label className="mb-1 block text-sm font-semibold">
                      CNH (frente) <span className="text-red-500">*</span>
                    </label>

                    <label
                      className="
                                                flex
                                                h-32
                                                cursor-pointer
                                                flex-col
                                                items-center
                                                justify-center
                                                rounded-lg
                                                border
                                                border-dashed
                                                border-emerald-400
                                                bg-emerald-50/30
                                                text-center
                                            "
                    >
                      <Upload size={30} className="text-emerald-600" />

                      <span className="mt-2 font-medium">
                        {cnhFrenteArquivo
                          ? cnhFrenteArquivo.name
                          : "Clique para enviar"}
                      </span>

                      <span className="text-sm text-slate-500">
                        ou arraste um arquivo
                      </span>

                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.pdf"
                        className="hidden"
                        onChange={(e) => {
                          const arquivo = e.target.files?.[0];

                          if (!arquivo) {
                            return;
                          }

                          if (arquivo.size > 5 * 1024 * 1024) {
                            alert("O arquivo deve ter no máximo 5MB.");

                            e.target.value = "";

                            return;
                          }

                          setCnhFrenteArquivo(arquivo);
                        }}
                      />
                    </label>

                    <p className="mt-1 text-center text-xs text-slate-500">
                      JPG, PNG ou PDF (máx. 5MB)
                    </p>
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-semibold">
                      CNH (verso) <span className="text-red-500">*</span>
                    </label>

                    <label
                      className="
                                                flex
                                                h-32
                                                cursor-pointer
                                                flex-col
                                                items-center
                                                justify-center
                                                rounded-lg
                                                border
                                                border-dashed
                                                border-emerald-400
                                                bg-emerald-50/30
                                                text-center
                                            "
                    >
                      <Upload size={30} className="text-emerald-600" />

                      <span className="mt-2 font-medium">
                        {cnhVersoArquivo
                          ? cnhVersoArquivo.name
                          : "Clique para enviar"}
                      </span>

                      <span className="text-sm text-slate-500">
                        ou arraste um arquivo
                      </span>

                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.pdf"
                        className="hidden"
                        onChange={(e) => {
                          const arquivo = e.target.files?.[0];

                          if (!arquivo) {
                            return;
                          }

                          if (arquivo.size > 5 * 1024 * 1024) {
                            alert("O arquivo deve ter no máximo 5MB.");

                            e.target.value = "";

                            return;
                          }

                          setCnhVersoArquivo(arquivo);
                        }}
                      />
                    </label>

                    <p className="mt-1 text-center text-xs text-slate-500">
                      JPG, PNG ou PDF (máx. 5MB)
                    </p>
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-semibold">
                      Currículo (PDF) <span className="text-red-500">*</span>
                    </label>

                    <label
                      className="
                                                flex
                                                h-32
                                                cursor-pointer
                                                flex-col
                                                items-center
                                                justify-center
                                                rounded-lg
                                                border
                                                border-dashed
                                                border-emerald-400
                                                bg-emerald-50/30
                                                text-center
                                            "
                    >
                      <Upload size={30} className="text-emerald-600" />

                      <span className="mt-2 font-medium">
                        {curriculoArquivo
                          ? curriculoArquivo.name
                          : "Clique para enviar"}
                      </span>

                      <span className="text-sm text-slate-500">
                        ou arraste um arquivo
                      </span>

                      <input
                        type="file"
                        accept=".pdf"
                        className="hidden"
                        onChange={(e) => {
                          const arquivo = e.target.files?.[0];

                          if (!arquivo) {
                            return;
                          }

                          if (arquivo.size > 5 * 1024 * 1024) {
                            alert("O arquivo deve ter no máximo 5MB.");

                            e.target.value = "";

                            return;
                          }

                          setCurriculoArquivo(arquivo);
                        }}
                      />
                    </label>

                    <p className="mt-1 text-center text-xs text-slate-500">
                      PDF (máx. 5MB)
                    </p>
                  </div>
                </div>
              </section>

              {/* ================================================= */}
              {/* 4 - DOCUMENTOS ADICIONAIS */}
              {/* ================================================= */}

              <section className="mt-8">
                <div
                  className="
                                        mb-4
                                        flex
                                        items-center
                                        gap-4
                                        rounded-lg
                                        bg-emerald-50
                                        px-4
                                        py-3
                                    "
                >
                  <div
                    className="
                                            flex
                                            h-11
                                            w-11
                                            shrink-0
                                            items-center
                                            justify-center
                                            rounded-full
                                            bg-emerald-600
                                            text-white
                                        "
                  >
                    <FileText size={28} strokeWidth={2} />
                  </div>

                  <div>
                    <h2 className="text-xl font-bold">
                      4. Documentos adicionais
                    </h2>

                    <p className="text-sm text-slate-600">
                      Envie os documentos obrigatórios e uma foto de perfil.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  {/* FRENTE */}

                  <div>
                    <label className="mb-1 block text-sm font-semibold">
                      Documento (frente) <span className="text-red-500">*</span>
                    </label>

                    <label
                      className="
                                                flex
                                                h-32
                                                cursor-pointer
                                                flex-col
                                                items-center
                                                justify-center
                                                rounded-lg
                                                border
                                                border-dashed
                                                border-emerald-400
                                                bg-emerald-50/30
                                                text-center
                                            "
                    >
                      <Upload size={30} className="text-emerald-600" />

                      <span className="mt-2 font-medium">
                        {documentoFrenteArquivo
                          ? documentoFrenteArquivo.name
                          : "Clique para enviar"}
                      </span>

                      <span className="text-sm text-slate-500">
                        ou arraste um arquivo
                      </span>

                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.pdf"
                        className="hidden"
                        onChange={(e) => {
                          const arquivo = e.target.files?.[0];

                          if (!arquivo) {
                            return;
                          }

                          if (arquivo.size > 5 * 1024 * 1024) {
                            alert("O arquivo deve ter no máximo 5MB.");

                            e.target.value = "";

                            return;
                          }

                          setDocumentoFrenteArquivo(arquivo);
                        }}
                      />
                    </label>

                    <p className="mt-1 text-center text-xs text-slate-500">
                      JPG, PNG ou PDF (máx. 5MB)
                    </p>
                  </div>

                  {/* VERSO */}

                  <div>
                    <label className="mb-1 block text-sm font-semibold">
                      Documento (verso) <span className="text-red-500">*</span>
                    </label>

                    <label
                      className="
                                                flex
                                                h-32
                                                cursor-pointer
                                                flex-col
                                                items-center
                                                justify-center
                                                rounded-lg
                                                border
                                                border-dashed
                                                border-emerald-400
                                                bg-emerald-50/30
                                                text-center
                                            "
                    >
                      <Upload size={30} className="text-emerald-600" />

                      <span className="mt-2 font-medium">
                        {documentoVersoArquivo
                          ? documentoVersoArquivo.name
                          : "Clique para enviar"}
                      </span>

                      <span className="text-sm text-slate-500">
                        ou arraste um arquivo
                      </span>

                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.pdf"
                        className="hidden"
                        onChange={(e) => {
                          const arquivo = e.target.files?.[0];

                          if (!arquivo) {
                            return;
                          }

                          if (arquivo.size > 5 * 1024 * 1024) {
                            alert("O arquivo deve ter no máximo 5MB.");

                            e.target.value = "";

                            return;
                          }

                          setDocumentoVersoArquivo(arquivo);
                        }}
                      />
                    </label>

                    <p className="mt-1 text-center text-xs text-slate-500">
                      JPG, PNG ou PDF (máx. 5MB)
                    </p>
                  </div>

                  {/* FOTO */}

                  <div>
                    <label className="mb-1 block text-sm font-semibold">
                      Foto de perfil{" "}
                      <span className="font-normal text-slate-500">
                        (opcional)
                      </span>
                    </label>

                    <label
                      className="
                                                flex
                                                h-32
                                                cursor-pointer
                                                flex-col
                                                items-center
                                                justify-center
                                                rounded-lg
                                                border
                                                border-dashed
                                                border-emerald-400
                                                bg-emerald-50/30
                                                text-center
                                            "
                    >
                      <Upload size={30} className="text-emerald-600" />

                      <span className="mt-2 font-medium">
                        {fotoPerfilArquivo
                          ? fotoPerfilArquivo.name
                          : "Clique para enviar"}
                      </span>

                      <span className="text-sm text-slate-500">
                        ou arraste um arquivo
                      </span>

                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png"
                        className="hidden"
                        onChange={(e) => {
                          const arquivo = e.target.files?.[0];

                          if (!arquivo) {
                            return;
                          }

                          if (arquivo.size > 5 * 1024 * 1024) {
                            alert("O arquivo deve ter no máximo 5MB.");

                            e.target.value = "";

                            return;
                          }

                          setFotoPerfilArquivo(arquivo);
                        }}
                      />
                    </label>

                    <p className="mt-1 text-center text-xs text-slate-500">
                      JPG ou PNG (máx. 5MB)
                    </p>
                  </div>
                </div>
              </section>

              {/* ================================================= */}
              {/* 5 - ACESSO */}
              {/* ================================================= */}

              <section className="mt-8">
                <div className="mb-4 flex items-center gap-6 rounded-lg bg-emerald-50 px-4 py-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                    <LockKeyhole size={28} strokeWidth={2} />
                  </div>

                  <div>
                    <h2 className="text-xl font-bold">5. Acesso à conta</h2>

                    <p className="text-sm text-slate-600">
                      Crie uma senha para acessar sua conta.
                    </p>
                  </div>
                </div>

                {/* SENHA + CONFIRMAR SENHA */}

                <div className="grid grid-cols-2 gap-6">
                  {/* SENHA */}

                  <div>
                    <label className="mb-1 block text-sm font-semibold">
                      Senha <span className="text-red-500">*</span>
                    </label>

                    <div className="relative">
                      <input
                        type={mostrarSenha ? "text" : "password"}
                        value={senha}
                        onChange={(e) => setSenha(e.target.value)}
                        placeholder="Digite sua senha"
                        className="
                                                    w-full
                                                    rounded-md
                                                    border
                                                    border-slate-300
                                                    px-4
                                                    py-2.5
                                                    pr-12
                                                    outline-none
                                                    focus:border-emerald-500
                                                "
                      />

                      <button
                        type="button"
                        onClick={() => setMostrarSenha(!mostrarSenha)}
                        className="
                                                    absolute
                                                    right-3
                                                    top-1/2
                                                    -translate-y-1/2
                                                    text-slate-500
                                                    transition
                                                    hover:text-emerald-600
                                                "
                      >
                        {mostrarSenha ? (
                          <EyeOff size={20} />
                        ) : (
                          <Eye size={20} />
                        )}
                      </button>
                    </div>

                    {/* REGRAS DA SENHA */}

                    {senha && (
                      <div className="mt-2 space-y-1 text-xs">
                        <p
                          className={
                            senha.length >= 8
                              ? "text-green-600"
                              : "text-red-500"
                          }
                        >
                          {senha.length >= 8 ? "✓" : "•"} Mínimo de 8 caracteres
                        </p>

                        <p
                          className={
                            /[A-Z]/.test(senha)
                              ? "text-green-600"
                              : "text-red-500"
                          }
                        >
                          {/[A-Z]/.test(senha) ? "✓" : "•"} Uma letra maiúscula
                        </p>

                        <p
                          className={
                            /[a-z]/.test(senha)
                              ? "text-green-600"
                              : "text-red-500"
                          }
                        >
                          {/[a-z]/.test(senha) ? "✓" : "•"} Uma letra minúscula
                        </p>

                        <p
                          className={
                            /[0-9]/.test(senha)
                              ? "text-green-600"
                              : "text-red-500"
                          }
                        >
                          {/[0-9]/.test(senha) ? "✓" : "•"} Um número
                        </p>

                        <p
                          className={
                            /[^A-Za-z0-9]/.test(senha)
                              ? "text-green-600"
                              : "text-red-500"
                          }
                        >
                          {/[^A-Za-z0-9]/.test(senha) ? "✓" : "•"} Um caractere
                          especial
                        </p>
                      </div>
                    )}
                  </div>

                  {/* CONFIRMAR SENHA */}

                  <div>
                    <label className="mb-1 block text-sm font-semibold">
                      Confirmar senha <span className="text-red-500">*</span>
                    </label>

                    <div className="relative">
                      <input
                        type={mostrarConfirmarSenha ? "text" : "password"}
                        value={confirmarSenha}
                        onChange={(e) => setConfirmarSenha(e.target.value)}
                        placeholder="Confirme sua senha"
                        className="
                                                    w-full
                                                    rounded-md
                                                    border
                                                    border-slate-300
                                                    px-4
                                                    py-2.5
                                                    pr-12
                                                    outline-none
                                                    focus:border-emerald-500
                                                "
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setMostrarConfirmarSenha(!mostrarConfirmarSenha)
                        }
                        className="
                                                    absolute
                                                    right-3
                                                    top-1/2
                                                    -translate-y-1/2
                                                    text-slate-500
                                                    transition
                                                    hover:text-emerald-600
                                                "
                      >
                        {mostrarConfirmarSenha ? (
                          <EyeOff size={20} />
                        ) : (
                          <Eye size={20} />
                        )}
                      </button>
                    </div>

                    {confirmarSenha && senha !== confirmarSenha && (
                      <p className="mt-2 text-xs text-red-500">
                        ✕ As senhas não coincidem.
                      </p>
                    )}

                    {confirmarSenha && senha === confirmarSenha && (
                      <p className="mt-2 text-xs text-green-600">
                        ✓ Senhas iguais.
                      </p>
                    )}
                  </div>
                </div>

                {/* TERMOS */}

                <div className="mt-5 flex items-center gap-3">
                  <input
                    id="termos"
                    type="checkbox"
                    checked={aceitouTermos}
                    onChange={(e) => setAceitouTermos(e.target.checked)}
                    className="
                                            h-5
                                            w-5
                                            cursor-pointer
                                            accent-emerald-600
                                        "
                  />

                  <label htmlFor="termos" className="text-sm text-slate-600">
                    Li e concordo com os{" "}
                    <a href="#" className="text-emerald-600 underline">
                      Termos de Uso
                    </a>{" "}
                    e a{" "}
                    <a href="#" className="text-emerald-600 underline">
                      Política de Privacidade
                    </a>
                    .
                  </label>
                </div>

                {/* BOTÃO */}

                <button
                  type="submit"
                  disabled={
                    !senhaValida(senha) ||
                    senha !== confirmarSenha ||
                    !aceitouTermos
                  }
                  className="
                                        mt-5
                                        w-full
                                        rounded-md
                                        bg-emerald-600
                                        py-3
                                        text-lg
                                        font-bold
                                        text-white
                                        transition
                                        hover:bg-emerald-700
                                        disabled:cursor-not-allowed
                                        disabled:bg-slate-400
                                    "
                >
                  Criar meu perfil de motorista
                </button>

                {/* SEGURANÇA */}

                <div className="mt-3 rounded-md bg-emerald-50 px-4 py-3 text-center text-sm text-slate-600">
                  🔒 Seus dados estão protegidos. Utilizamos criptografia e
                  seguimos as melhores práticas de segurança.
                </div>
              </section>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
