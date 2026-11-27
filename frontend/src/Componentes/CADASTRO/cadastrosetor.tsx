"use client";
import { useState, type FormEvent } from "react";
import { apiUrl, mensagemApi } from "@/lib/api";
import Link from "next/link";
import Image from "next/image";
import { BriefcaseBusiness, ArrowLeft, FileText, UploadCloud, CheckCircle2 } from "lucide-react";
import {
  Aviso,
  campo,
  botao,
} from "@/Componentes/Interface/PainelPagina";
export default function CadastroSetor() {
  const [nome, setNome] = useState(""),
    [email, setEmail] = useState(""),
    [telefone, setTelefone] = useState(""),
    [vaga, setVaga] = useState(""),
    [curriculo, setCurriculo] = useState<File | null>(null),
    [erro, setErro] = useState(""),
    [sucesso, setSucesso] = useState(""),
    [salvando, setSalvando] = useState(false);
  async function enviar(e: FormEvent) {
    e.preventDefault();
    if (salvando) return;
    setErro("");
    if (
      !curriculo ||
      curriculo.type !== "application/pdf" ||
      curriculo.size > 5 * 1024 * 1024
    ) {
      setErro("Selecione um currículo PDF de até 5 MB.");
      return;
    }
    setSalvando(true);
    try {
      const form = new FormData();
      form.append(
        "dados",
        new Blob(
          [
            JSON.stringify({
              nome: nome.trim(),
              email: email.trim().toLowerCase(),
              telefone: telefone.trim(),
              vaga: vaga.trim(),
            }),
          ],
          { type: "application/json" },
        ),
      );
      form.append("curriculo", curriculo);
      const response = await fetch(apiUrl("/trabalhe-conosco/candidaturas"), {
        method: "POST",
        body: form,
      });
      if (!response.ok) throw new Error(await mensagemApi(response));
      setSucesso(
        "Candidatura registrada. Nossa equipe poderá entrar em contato pelo e-mail informado.",
      );
    } catch (e) {
      setErro(
        e instanceof Error
          ? e.message
          : "Não foi possível enviar sua candidatura.",
      );
    } finally {
      setSalvando(false);
    }
  }
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 lg:grid lg:grid-cols-[42%_58%]">
      <aside aria-label="Nexora Logistics — Pessoas movimentam o amanhã" className="relative h-72 overflow-hidden bg-slate-950 sm:h-96 lg:sticky lg:top-0 lg:h-screen">
        <Image src="/imagem/setor.png" alt="Nexora Logistics — Pessoas movimentam o amanhã" fill priority sizes="(min-width:1024px) 42vw, 100vw" className="object-cover object-[center_43%] lg:object-center" />
      </aside>
      <section className="mx-auto w-full max-w-3xl px-5 py-8 sm:px-10 lg:px-12 lg:py-10">
        <Link href="/" className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:underline"><ArrowLeft size={16}/>Voltar ao início</Link>
        <div className="mb-6 flex items-start gap-4"><div className="rounded-2xl bg-blue-100 p-3 text-blue-700"><BriefcaseBusiness size={26}/></div><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-700">Carreiras · Nexora Logistics</p><h1 className="mt-2 text-3xl font-bold text-[#10245d] sm:text-4xl">Trabalhe conosco</h1><p className="mt-3 text-slate-600">Faça parte da equipe que conecta pessoas, cargas e oportunidades.</p></div></div>
      <form
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
        onSubmit={enviar}
      >
        {erro && <Aviso>{erro}</Aviso>}
        {sucesso ? (
          <p
            role="status"
            className="rounded-xl bg-green-50 p-5 text-green-800"
          >
            {sucesso}
          </p>
        ) : (
          <>
            <label className="block font-semibold">
              Nome completo
              <input
                className={campo + " mt-2"}
                required
                maxLength={150}
                autoComplete="name"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
              />
            </label>
            <label className="block font-semibold">
              E-mail
              <input
                className={campo + " mt-2"}
                type="email"
                required
                maxLength={150}
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label className="block font-semibold">
              Telefone
              <input
                className={campo + " mt-2"}
                type="tel"
                maxLength={30}
                autoComplete="tel"
                value={telefone}
                onChange={(e) => setTelefone(e.target.value)}
              />
            </label>
            <label className="block font-semibold">
              Vaga de interesse
              <input
                className={campo + " mt-2"}
                required
                maxLength={120}
                value={vaga}
                onChange={(e) => setVaga(e.target.value)}
                placeholder="Ex.: atendimento, financeiro, operacional"
              />
            </label>
            <div>
              <p className="mb-2 font-semibold" id="curriculo-titulo">Seu currículo</p>
              <label className="relative flex cursor-pointer flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/60 px-5 py-7 text-center transition hover:border-blue-500 hover:bg-blue-50 focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-blue-600">
                <input
                  aria-labelledby="curriculo-titulo"
                  aria-describedby="curriculo-ajuda curriculo-arquivo"
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                  type="file"
                  accept=".pdf,application/pdf"
                  required
                  onChange={(e) => setCurriculo(e.target.files?.[0] ?? null)}
                />
                <span aria-hidden="true" className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-white text-blue-600 shadow-sm">
                  <FileText size={42} strokeWidth={1.5}/>
                  <span className="absolute -bottom-1 -right-2 rounded-full bg-blue-600 p-2 text-white">{curriculo ? <CheckCircle2 size={19}/> : <UploadCloud size={19}/>}</span>
                </span>
                <span className="font-semibold text-[#10245d]">{curriculo ? "Currículo selecionado" : "Seu próximo passo começa aqui"}</span>
                <span className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white">{curriculo ? "Trocar currículo" : "Escolher currículo"}</span>
                <span id="curriculo-arquivo" role="status" className="max-w-full break-all text-sm text-slate-700">{curriculo ? curriculo.name : "Nenhum arquivo selecionado"}</span>
                <span id="curriculo-ajuda" className="text-xs text-slate-500">Arquivo PDF de até 5 MB</span>
              </label>
              <p className="mt-3 text-sm text-slate-500">Após escolher o arquivo, clique em Enviar candidatura para concluir.</p>
            </div>
            <button className={botao + " w-full py-3"} disabled={salvando}>
              {salvando ? "Enviando…" : "Enviar candidatura"}
            </button>
            <p className="text-sm text-slate-500">
              A candidatura não cria uma conta de acesso aos setores.
            </p>
          </>
        )}
      </form>
      </section>
    </main>
  );
}
