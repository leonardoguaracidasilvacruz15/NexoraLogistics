"use client";

import { apiUrl } from "@/lib/api";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  UserRound,
  UserRoundPlus,
  MapPin,
  FileText,
  LockKeyhole,
  Eye,
  EyeOff,
} from "lucide-react";

export default function CadastroCliente() {
  const router = useRouter();

  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [aceitouTermos, setAceitouTermos] = useState(false);
  const [email, setEmail] = useState("");

  const [documentoFrente, setDocumentoFrente] = useState<File | null>(null);

  const [documentoVerso, setDocumentoVerso] = useState<File | null>(null);

  const [fotoPerfil, setFotoPerfil] = useState<File | null>(null);

  const [enviandoCadastro, setEnviandoCadastro] = useState(false);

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

  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarConfirmarSenha, setMostrarConfirmarSenha] = useState(false);

  /* ================================================= */
  /* DADOS PESSOAIS */
  /* ================================================= */

  const [nome, setNome] = useState("");
  const [cpf, setCpf] = useState("");
  const [telefone, setTelefone] = useState("");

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

  function validarArquivo(arquivo: File, tiposPermitidos: string[]) {
    const limite5MB = 5 * 1024 * 1024;

    if (arquivo.size > limite5MB) {
      alert("O arquivo deve possuir no máximo 5MB.");
      return false;
    }

    if (!tiposPermitidos.includes(arquivo.type)) {
      alert("Formato de arquivo não permitido.");
      return false;
    }

    return true;
  }

  async function cadastrarCliente(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    /* ================================================= */
    /* VALIDAÇÕES - DADOS PESSOAIS */
    /* ================================================= */

    if (!nome.trim()) {
      alert("Informe o nome completo.");
      return;
    }

    if (cpf.length !== 14) {
      alert("Informe um CPF válido.");
      return;
    }

    if (!dataNascimento) {
      alert("Informe a data de nascimento.");
      return;
    }

    if (!telefone.trim()) {
      alert("Informe o telefone.");
      return;
    }

    if (!email.trim()) {
      alert("Informe o e-mail.");
      return;
    }

    /* ================================================= */
    /* VALIDAÇÕES - ENDEREÇO */
    /* ================================================= */

    if (!cep.trim()) {
      alert("Informe o CEP.");
      return;
    }

    if (!rua || !numero.trim() || !bairro || !cidade || !estado) {
      alert("Preencha o endereço completo.");
      return;
    }

    /* ================================================= */
    /* VALIDAÇÕES - DOCUMENTOS */
    /* ================================================= */

    if (!documentoFrente) {
      alert("Envie a frente do documento.");
      return;
    }

    if (!documentoVerso) {
      alert("Envie o verso do documento.");
      return;
    }

    /* ================================================= */
    /* VALIDAÇÕES - SENHA */
    /* ================================================= */

    if (!senhaValida(senha)) {
      alert("A senha não atende aos requisitos.");
      return;
    }

    if (senha !== confirmarSenha) {
      alert("As senhas não coincidem.");
      return;
    }

    if (!aceitouTermos) {
      alert("Você precisa aceitar os termos.");
      return;
    }

    /* ================================================= */
    /* CONVERTER DATA PARA O BACKEND */
    /* DD/MM/AAAA -> AAAA-MM-DD */
    /* ================================================= */

    const [dia, mes, ano] = dataNascimento.split("/");

    const dataNascimentoBackend = `${ano}-${mes}-${dia}`;

    /* ================================================= */
    /* OBJETO ENVIADO AO BACKEND */
    /* ================================================= */

    const dadosCliente = {
      nome: nome,
      email: email,
      senha: senha,
      confirmarSenha: confirmarSenha,
      cpf: cpf,
      telefone: telefone,
      dataNascimento: dataNascimentoBackend,
      cep: cep,
      logradouro: rua,
      numero: numero,
      complemento: complemento,
      bairro: bairro,
      cidade: cidade,
      uf: estado,
    };

    /* ================================================= */
    /* FETCH - BACKEND */
    /* ================================================= */

    try {
      setEnviandoCadastro(true);

      const resposta = await fetch(apiUrl("/api/cadastro/cliente"), {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify(dadosCliente),
      });

      const texto = await resposta.text();

      if (!resposta.ok) {
        let mensagem = "Não foi possível realizar o cadastro.";

        if (texto) {
          try {
            const dadosErro = JSON.parse(texto);

            mensagem = dadosErro.mensagem || texto;
          } catch {
            mensagem = texto;
          }
        }

        alert(mensagem);
        return;
      }

      /* ================================================= */
      /* GUARDA DADOS PARA A VERIFICAÇÃO */
      /* ================================================= */

      sessionStorage.setItem("emailUsuario", email);

      sessionStorage.setItem("fluxoVerificacao", "cadastro");

      /* ================================================= */
      /* AVISO */
      /* ================================================= */

      alert(
        "Cliente cadastrado com sucesso! " +
          "Enviamos um código de verificação para o seu e-mail.",
      );

      /* ================================================= */
      /* IR PARA VERIFICAÇÃO */
      /* ================================================= */

      router.push("/verificausuario");
    } catch (erro) {
      console.error("Erro ao cadastrar cliente:", erro);

      alert("Não foi possível conectar ao servidor.");
    } finally {
      setEnviandoCadastro(false);
    }
  }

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

    /* NÃO PERMITE DATA FUTURA */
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

        <Link href="/" className="block h-full">
          <aside
            className="
            relative
            h-full
            bg-cover
            text-white
            cursor-pointer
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
                  Parceira do
                  <br />
                  seu negócio
                  <br />
                  <span className="text-sky-400">
                    em cada
                    <br />
                    destino.
                  </span>
                </h2>

                <p
                  className="
                        mt-7
                        max-w-[310px]
                        text-lg
                        leading-relaxed
                        text-slate-100
                    "
                >
                  Transporte com segurança, tecnologia e eficiência para o que
                  realmente importa: o seu negócio.
                </p>
              </div>

              {/* LINHA */}

              <div
                className="
                    my-8
                    h-px
                    w-full
                    bg-white/20
                "
              ></div>

              {/* BENEFÍCIOS */}

              <div className="space-y-8">
                {/* SEGURANÇA */}

                <div className="flex items-center gap-8">
                  <div
                    className="
                            flex
                            h-12
                            w-12
                            shrink-0
                            items-center
                            justify-center
                            rounded-full
                            border-2
                            border-sky-400
                            text-xl
                            text-sky-400
                        "
                  >
                    ✓
                  </div>

                  <div>
                    <p className="font-bold">Segurança</p>

                    <p className="text-sm text-slate-200">em todas as etapas</p>
                  </div>
                </div>

                {/* COBERTURA */}

                <div className="flex items-center gap-5">
                  <div
                    className="
                            flex
                            h-12
                            w-12
                            shrink-0
                            items-center
                            justify-center
                            rounded-full
                            border-2
                            border-sky-400
                            text-xl
                            text-sky-400
                        "
                  >
                    ▣
                  </div>

                  <div>
                    <p className="font-bold">Cobertura</p>

                    <p className="text-sm text-slate-200">em todo o Brasil</p>
                  </div>
                </div>

                {/* SOLUÇÕES */}

                <div className="flex items-center gap-5">
                  <div
                    className="
                            flex
                            h-12
                            w-12
                            shrink-0
                            items-center
                            justify-center
                            rounded-full
                            border-2
                            border-sky-400
                            text-xl
                            text-sky-400
                        "
                  >
                    ▥
                  </div>

                  <div>
                    <p className="font-bold">Soluções logísticas</p>

                    <p className="text-sm text-slate-200">
                      para o seu crescimento
                    </p>
                  </div>
                </div>
              </div>

              {/* FRASE */}

              <p
                className="
                    mt-20
                    text-lg
                    italic
                    leading-relaxed
                    text-slate-100
                "
              >
                “Mais que entregar cargas,
                <br />
                conectamos oportunidades.”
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
                                        bg-blue-600
                                        text-white
                                    "
                >
                  <UserRoundPlus size={56} strokeWidth={2} />
                </div>

                <div>
                  <h1
                    className="
                                            text-4xl
                                            font-bold
                                            text-[#10245d]
                                        "
                  >
                    Cadastro de Cliente
                  </h1>

                  <p className="mt-1 text-slate-600">
                    Preencha seus dados para criar sua conta na NEXORA.
                  </p>

                  <p className="text-slate-600">É rápido, seguro e gratuito.</p>
                </div>
              </div>
            </div>

            {/* ================================================= */}
            {/* FORM */}
            {/* ================================================= */}

            <form onSubmit={cadastrarCliente}>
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
                                        bg-blue-50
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
                                            bg-blue-600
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
                                                focus:border-blue-500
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
                                                focus:border-blue-500
                                            "
                    />
                  </div>

                  {/* DATA */}

                  <div className="relative col-span-2">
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
                                                hover:border-blue-400
                                                focus:border-blue-500
                                                focus:ring-1
                                                focus:ring-blue-500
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
                                                            hover:bg-blue-50
                                                            hover:text-blue-600
                                                        "
                          >
                            <ChevronLeft size={20} />
                          </button>

                          {/* MÊS + ANO */}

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
                                                                focus:border-blue-500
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
                                                            hover:bg-blue-50
                                                            hover:text-blue-600
                                                        "
                          >
                            <ChevronRight size={20} />
                          </button>
                        </div>

                        {/* DIAS SEMANA */}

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

                        {/* DIAS */}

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
                                                                              ? "bg-blue-600 text-white"
                                                                              : "text-slate-700 hover:bg-blue-50 hover:text-blue-600"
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
                                                focus:border-blue-500
                                            "
                    />
                  </div>

                  {/* EMAIL */}

                  <div className="col-span-2">
                    <label className="mb-1 block text-sm font-semibold">
                      E-mail <span className="text-red-500">*</span>
                    </label>

                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="seu@email.com"
                      className="
                                            w-full
                                            rounded-md
                                            border
                                            border-slate-300
                                            px-4
                                            py-2.5
                                            outline-none
                                            focus:border-blue-500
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
                                        bg-blue-50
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
                                            bg-blue-600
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
                                                    focus:border-blue-500
                                                "
                      />
                    </div>

                    <button
                      type="button"
                      onClick={buscarCep}
                      disabled={buscandoCep}
                      className="
                                                rounded-md
                                                bg-blue-600
                                                px-6
                                                py-2.5
                                                font-semibold
                                                text-white
                                                transition
                                                hover:bg-blue-700
                                                disabled:cursor-not-allowed
                                                disabled:bg-blue-400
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
                                            rounded-md
                                            border
                                            border-slate-300
                                            bg-slate-100
                                            px-4
                                            py-2.5
                                            text-slate-700
                                            cursor-not-allowed
                                            outline-none"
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
                                                focus:border-blue-500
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
                                                focus:border-blue-500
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
                                            rounded-md
                                            border
                                            border-slate-300
                                            bg-slate-100
                                            px-4
                                            py-2.5
                                            text-slate-700
                                            cursor-not-allowed
                                            outline-none"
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
                                            rounded-md
                                            border
                                            border-slate-300
                                            bg-slate-100
                                            px-4
                                            py-2.5
                                            text-slate-700
                                            cursor-not-allowed
                                            outline-none"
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
                                            rounded-md
                                            border
                                            border-slate-300
                                            bg-slate-100
                                            px-4
                                            py-2.5
                                            text-slate-700
                                            cursor-not-allowed
                                            outline-none"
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
              {/* 3 - DOCUMENTOS */}
              {/* ================================================= */}

              <section className="mt-8">
                <div
                  className="
                                        mb-4
                                        flex
                                        items-center
                                        gap-4
                                        rounded-lg
                                        bg-blue-50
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
                                            bg-blue-600
                                            text-white
                                        "
                  >
                    <FileText size={28} strokeWidth={2} />
                  </div>

                  <div>
                    <h2 className="text-xl font-bold">3. Documentos e fotos</h2>

                    <p className="text-sm text-slate-600">
                      Envie fotos dos seus documentos e uma foto de perfil.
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
                                                border-blue-400
                                                bg-blue-50/30
                                                text-center
                                            "
                    >
                      <span className="text-3xl font-bold text-blue-600">
                        ↑
                      </span>

                      <span className="mt-2 max-w-full truncate font-medium">
                        {documentoFrente
                          ? documentoFrente.name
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

                          if (
                            validarArquivo(arquivo, [
                              "image/jpeg",
                              "image/png",
                              "application/pdf",
                            ])
                          ) {
                            setDocumentoFrente(arquivo);
                          }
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
                                                border-blue-400
                                                bg-blue-50/30
                                                text-center
                                            "
                    >
                      <span className="text-3xl font-bold text-blue-600">
                        ↑
                      </span>

                      <span className="mt-2 max-w-full truncate font-medium">
                        {documentoVerso
                          ? documentoVerso.name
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

                          if (
                            validarArquivo(arquivo, [
                              "image/jpeg",
                              "image/png",
                              "application/pdf",
                            ])
                          ) {
                            setDocumentoVerso(arquivo);
                          }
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
                                                border-blue-400
                                                bg-blue-50/30
                                                text-center
                                            "
                    >
                      <span className="text-3xl font-bold text-blue-600">
                        ↑
                      </span>

                      <span className="mt-2 max-w-full truncate font-medium">
                        {fotoPerfil ? fotoPerfil.name : "Clique para enviar"}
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

                          if (
                            validarArquivo(arquivo, ["image/jpeg", "image/png"])
                          ) {
                            setFotoPerfil(arquivo);
                          }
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
              {/* 4 - ACESSO */}
              {/* ================================================= */}

              <section className="mt-8">
                {/* CABEÇALHO */}
                <div className="mb-4 flex items-center gap-6 rounded-lg bg-blue-50 px-4 py-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white">
                    <LockKeyhole size={28} strokeWidth={2} />
                  </div>

                  <div>
                    <h2 className="text-xl font-bold">4. Acesso à conta</h2>

                    <p className="text-sm text-slate-600">
                      Crie uma senha para acessar sua conta.
                    </p>
                  </div>
                </div>

                {/* ================================================= */}
                {/* SENHA + CONFIRMAR SENHA */}
                {/* ================================================= */}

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
                                                    focus:border-blue-500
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
                                                    hover:text-blue-600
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
                                                    focus:border-blue-500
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
                                                    hover:text-blue-600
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

                {/* ================================================= */}
                {/* TERMOS */}
                {/* ================================================= */}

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
                                            accent-blue-600
                                        "
                  />

                  <label htmlFor="termos" className="text-sm text-slate-600">
                    Li e concordo com os{" "}
                    <a href="#" className="text-blue-600 underline">
                      Termos de Uso
                    </a>{" "}
                    e a{" "}
                    <a href="#" className="text-blue-600 underline">
                      Política de Privacidade
                    </a>
                    .
                  </label>
                </div>

                {/* ================================================= */}
                {/* BOTÃO */}
                {/* ================================================= */}

                <button
                  type="submit"
                  disabled={
                    !senhaValida(senha) ||
                    senha !== confirmarSenha ||
                    !aceitouTermos ||
                    enviandoCadastro
                  }
                  className="
                                        mt-5
                                        w-full
                                        rounded-md
                                        bg-blue-600
                                        py-3
                                        text-lg
                                        font-bold
                                        text-white
                                        transition
                                        hover:bg-blue-700
                                        disabled:cursor-not-allowed
                                        disabled:bg-slate-400
                                    "
                >
                  {enviandoCadastro ? "Criando conta..." : "Criar minha conta"}
                </button>

                {/* SEGURANÇA */}
                <div className="mt-3 rounded-md bg-blue-50 px-4 py-3 text-center text-sm text-slate-600">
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
