"use client";
import CabecalhoPerfil from "@/Componentes/Interface/CabecalhoPerfil";

import { useState } from "react";
import Link from "next/link";
import { Home, UsersRound, BriefcaseBusiness, Building2, BarChart3, ShieldCheck, FileText, RefreshCw } from "lucide-react";
import { useConsultaPeriodica } from "@/lib/useConsultaPeriodica";
type Indicadores = {
  totalClientes: number; totalColaboradores: number; totalMotoristas: number;
  totalReboques: number; reboquesRealizados: number; totalPedidos: number;
  pedidosConcluidos: number; pedidosNaoConcluidos: number;
  pedidosPorStatus: { status: string; quantidade: number }[];
};
type Candidato = { id: number; nome: string; vaga: string; status: string; criadoEm: string };
type Setor = { nomeSetor: string; ativo: boolean; bloqueado: boolean };
type Colaborador = { ativo: boolean };
type Servico = { statusServico: string };
type Balanco = { relatorio: { receitaBruta: number; custos: number; despesas: number; imposto: number; estornos: number; lucroPrejuizo: number; saldoCaixa: number }; historico: { simulado: boolean }[] };

const links = [
  { nome: "Início", href: "/PerfilSetorAdmin", Icone: Home },
  { nome: "Candidatos", href: "/PerfilSetorAdmin/CandidatosAdmin", Icone: BriefcaseBusiness },
  { nome: "Colaboradores", href: "/PerfilSetorAdmin/ColaboradorAdmin", Icone: UsersRound },
  { nome: "Setores", href: "/PerfilSetorAdmin/SetorAdmin", Icone: Building2 },
  { nome: "Indicadores", href: "/PerfilSetorAdmin/IndicadorAdmin", Icone: BarChart3 },
  { nome: "Auditoria", href: "/PerfilSetorAdmin/AuditoriaAdmin", Icone: ShieldCheck },
];
const dinheiro = (valor: number | undefined) => valor == null || !Number.isFinite(valor) ? "—" : valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const quantidade = (n: number | undefined) => n == null ? "—" : n.toLocaleString("pt-BR");

function Distribuicao({ dados }: { dados: { status: string; quantidade: number }[] | undefined }) {
  if (!dados) return <p className="text-sm text-slate-500">Aguardando dados do sistema.</p>;
  if (!dados.length) return <p className="text-sm text-slate-500">Nenhum registro encontrado.</p>;
  const total = dados.reduce((s, d) => s + d.quantidade, 0);
  return <ul className="space-y-4">{dados.map(d => <li key={d.status}>
    <div className="mb-2 flex justify-between gap-3 text-sm"><span>{d.status.replaceAll("_", " ")}</span><strong>{quantidade(d.quantidade)}</strong></div>
    <div className="h-2.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-600" style={{ width: `${total ? d.quantidade / total * 100 : 0}%` }} /></div>
  </li>)}</ul>;
}

export default function PerfilAdmin() {
  const [menuAberto, setMenuAberto] = useState(false);
  const [revisao, setRevisao] = useState(0);
  const consulta = (rota: string) => rota + "?revisao=" + revisao;
  const perfil = useConsultaPeriodica<{ nome: string }>(consulta("/perfil"));
  const indicadores = useConsultaPeriodica<Indicadores>(consulta("/adm/indicadores"));
  const candidatos = useConsultaPeriodica<Candidato[]>(consulta("/adm/candidatos"));
  const setores = useConsultaPeriodica<Setor[]>(consulta("/adm/setores"));
  const colaboradores = useConsultaPeriodica<Colaborador[]>(consulta("/adm/colaboradores"));
  const servicos = useConsultaPeriodica<Servico[]>(consulta("/operacional/servicos"));
  const balanco = useConsultaPeriodica<Balanco>(consulta("/financeiro/balanco-patrimonial"));
  
  const erros = [...new Set([perfil.erro, indicadores.erro, candidatos.erro, setores.erro, colaboradores.erro, servicos.erro, balanco.erro].filter(Boolean))];
  const pendentes = candidatos.data?.filter(c => c.status === "RECEBIDO");
  const ativos = colaboradores.data?.filter(c => c.ativo).length;
  const totalSetores = setores.data ? new Set(setores.data.map(s => s.nomeSetor.trim().toUpperCase())).size : undefined;
  const gruposServicos = servicos.data?.reduce<Record<string, number>>((r, s) => { r[s.statusServico] = (r[s.statusServico] ?? 0) + 1; return r; }, {});
  const distribuicaoServicos = gruposServicos ? Object.entries(gruposServicos).map(([status, quantidade]) => ({ status, quantidade })) : undefined;
  const fin = balanco.data?.relatorio;
  const saidas = fin ? Number(fin.custos) + Number(fin.despesas) + Number(fin.imposto) + Number(fin.estornos) : undefined;
  const cards = [
    { titulo: "Candidatos recebidos", valor: pendentes?.length, texto: "Aguardando análise", Icone: BriefcaseBusiness },
    { titulo: "Colaboradores ativos", valor: ativos, texto: "Contas de colaboradores ativas", Icone: UsersRound },
    { titulo: "Setores", valor: totalSetores, texto: "Setores com contas cadastradas", Icone: Building2 },
    { titulo: "Pedidos", valor: indicadores.data?.totalPedidos, texto: "Total registrado no sistema", Icone: FileText },
  ];

  return <div className="flex min-h-screen bg-slate-100 text-slate-900">
    <aside id="menu-administrador" className={"fixed inset-y-0 left-0 z-50 w-72 flex-col overflow-y-auto bg-slate-950 text-white lg:relative lg:flex lg:shrink-0 " + (menuAberto ? "flex" : "hidden")}>
      <button aria-label="Fechar menu" onClick={() => setMenuAberto(false)} className="self-end px-5 py-3 text-sm lg:hidden">Fechar ×</button>
      <div className="border-b border-slate-800 px-7 py-7"><p className="text-3xl font-bold tracking-widest">NEX<span className="text-blue-400">O</span>RA</p><p className="mt-1 text-[10px] tracking-[0.45em] text-slate-400">LOGISTICS</p></div>
      <nav aria-label="Administração" className="flex-1 space-y-2 px-3 py-6">{links.map(({ nome, href, Icone }, i) => <Link key={href} href={href} aria-current={i === 0 ? "page" : undefined} className={"flex items-center gap-4 rounded-xl px-4 py-3 font-semibold hover:bg-blue-600 " + (i === 0 ? "bg-blue-600" : "text-slate-300")}><Icone size={21} />{nome}</Link>)}</nav>
      <p className="border-t border-slate-800 px-7 py-6 text-xs leading-6 tracking-widest text-slate-400">GESTÃO QUE MOVE RESULTADOS</p>
    </aside>
    {menuAberto && <button aria-label="Fechar menu ao clicar fora" onClick={() => setMenuAberto(false)} className="fixed inset-0 z-40 bg-black/40 lg:hidden" />}
    <main className="min-w-0 flex-1">
      <CabecalhoPerfil titulo="Administração" descricao="Visão geral dos setores, pessoas e resultados." identificacao="Administrador" menuId="menu-administrador" menuAberto={menuAberto} alternarMenu={() => setMenuAberto(v => !v)} notificacoesHref="/PerfilSetorAdmin/SetorAdmin" />
      <div className="p-5 lg:p-7">
        {erros.length > 0 && <p role="alert" className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">Algumas informações não puderam ser atualizadas: {erros.join(" ")} Os últimos dados recebidos podem estar desatualizados.</p>}
        <section aria-label="Banner da Administração" className="min-h-[200px] rounded-2xl bg-cover bg-center shadow-sm sm:min-h-[300px] xl:min-h-[380px]" style={{ backgroundImage: "url('/imagem/administrador.png')" }} />
        <div className="mb-4 mt-5 flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-slate-500">Consolidado atual do sistema. Atualização a cada 30 segundos.</p><button onClick={() => setRevisao(v => v + 1)} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-blue-700"><RefreshCw size={16} />Atualizar painel</button></div>
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(({ titulo, valor, texto, Icone }) => <article key={titulo} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="mb-3 flex items-center gap-3"><div className="rounded-xl bg-blue-50 p-3 text-blue-600"><Icone size={24} /></div><h2 className="text-sm font-semibold text-slate-600">{titulo}</h2></div><strong className="text-3xl">{quantidade(valor)}</strong><p className="mt-2 text-xs text-slate-500">{texto}</p></article>)}</section>
        <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="mb-4 text-lg font-bold">Situação dos setores</h2><div className="grid gap-4 md:grid-cols-3">{[{ nome: "Central", codigo: "CENTRAL", href: "/PerfilSetorAdmin/SetorAdmin?destino=CENTRAL" }, { nome: "Financeiro", codigo: "FINANCEIRO", href: "/PerfilSetorAdmin/SetorAdmin?destino=FINANCEIRO" }, { nome: "Operacional", codigo: "OPERACIONAL", href: "/PerfilSetorAdmin/SetorAdmin?destino=OPERACIONAL" }].map(s => <Link key={s.codigo} href={s.href} className="rounded-xl border border-slate-200 p-4 hover:border-blue-500"><strong>{s.nome}</strong><p className="mt-2 text-sm text-slate-500">{quantidade(setores.data?.filter(v => v.nomeSetor.trim().toUpperCase() === s.codigo && v.ativo && !v.bloqueado).length)} contas ativas e não bloqueadas</p><span className="mt-3 inline-block text-sm font-semibold text-blue-700">Enviar mensagem →</span></Link>)}</div></section>
        <section className="mt-5 grid gap-5 xl:grid-cols-3">
          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="mb-2 text-lg font-bold">Serviços por status</h2><p className="mb-5 text-xs text-slate-500">Situação atual das ordens de serviço.</p><Distribuicao dados={distribuicaoServicos} /><p className="mt-5 text-sm">Concluídos: <strong>{quantidade(indicadores.data?.reboquesRealizados)}</strong></p></article>
          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="mb-2 text-lg font-bold">Pedidos por status</h2><p className="mb-5 text-xs text-slate-500">Contagem atual dos pedidos cadastrados.</p><Distribuicao dados={indicadores.data?.pedidosPorStatus} /><div className="mt-5 grid grid-cols-2 gap-3 text-sm"><p>Concluídos<br /><strong>{quantidade(indicadores.data?.pedidosConcluidos)}</strong></p><p>Não concluídos<br /><strong>{quantidade(indicadores.data?.pedidosNaoConcluidos)}</strong></p></div></article>
          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="mb-2 text-lg font-bold">Lançamentos do Financeiro</h2><p className="mb-5 text-xs text-slate-500">Consolidado dos lançamentos registrados, sem projeções.</p>{balanco.data?.historico.some(l => l.simulado) && <p className="mb-4 rounded-lg bg-amber-50 p-3 text-xs text-amber-900">Inclui registros simulados.</p>}<dl className="space-y-4"><div><dt className="text-sm text-slate-500">Receitas</dt><dd className="text-xl font-bold text-emerald-700">{dinheiro(fin?.receitaBruta)}</dd></div><div><dt className="text-sm text-slate-500">Saídas (custos, despesas, impostos e estornos)</dt><dd className="text-xl font-bold text-red-700">{dinheiro(saidas)}</dd></div><div><dt className="text-sm text-slate-500">Resultado dos lançamentos</dt><dd className="text-xl font-bold">{dinheiro(fin?.lucroPrejuizo)}</dd></div><div><dt className="text-sm text-slate-500">Saldo de caixa</dt><dd className="text-xl font-bold text-blue-700">{dinheiro(fin?.saldoCaixa)}</dd></div></dl></article>
        </section>
        <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-lg font-bold">Últimas candidaturas</h2><Link href="/PerfilSetorAdmin/CandidatosAdmin" className="text-sm font-semibold text-blue-700">Ver candidatos →</Link></div>{!candidatos.data ? <p className="text-sm text-slate-500">Aguardando consulta das candidaturas.</p> : !candidatos.data.length ? <p className="text-sm text-slate-500">Nenhuma candidatura recebida.</p> : <ul className="divide-y divide-slate-100">{candidatos.data.slice(0, 5).map(c => <li key={c.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm"><div><strong>{c.nome}</strong><p className="text-slate-500">{c.vaga}</p></div><span className="text-blue-700">{c.status.replaceAll("_", " ")}</span></li>)}</ul>}</section>
        <footer className="mt-7 border-t border-slate-200 pt-5 text-xs text-slate-500">NEXORA Logistics · Administração</footer>
      </div>
    </main>
  </div>;
}
