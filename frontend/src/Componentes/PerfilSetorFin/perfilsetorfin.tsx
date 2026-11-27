"use client";
import CabecalhoPerfil from "@/Componentes/Interface/CabecalhoPerfil";
import {useConsulta} from "@/lib/useConsulta";

import { useEffect, useState } from "react";
import { apiUrl } from "@/lib/api";
import { consultar } from "@/lib/consulta";


import Link from "next/link";


import {
    CheckCircle2,
    ChevronRight,
    FileText,
    Home,
    MessageSquareText,
    ReceiptText,
    RotateCcw,

    Truck,
    UserRound,
    UsersRound,
    WalletCards,
    BarChart3,
    TrendingUp,
    TrendingDown,


} from "lucide-react";

import { useRouter } from "next/navigation";

type Painel = {
  receitasMes:number;despesasMes:number;saldoAtual:number;contasReceber:number;estornosPendentes:number;
  grafico:{mes:number;ano:number;entradas:number;saidas:number}[];
  movimentacoes:{id:number;tipo:string;descricao:string;valor:number;data:string;simulado:boolean}[];
  servicosLiberacao:{id:number;clienteNome:string;valor:number|null}[];
};
const moeda = (valor:number | null | undefined) => valor == null ? "—" : Number(valor).toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const dataBR = (data:string) => data.slice(0,10).split("-").reverse().join("/");
export default function PerfilSetorFin() {

const perfil=useConsulta<{nome:string}>("/perfil");
 const [ticketsRecentes,setTicketsRecentes]=useState<{id:number;assunto:string;clienteNome:string;status:string}[]>([]);
 const [erroTickets,setErroTickets]=useState("");
 useEffect(()=>{let controle:AbortController|undefined;const carregar=()=>{controle?.abort();controle=new AbortController();const signal=controle.signal;
   consultar<{id:number;assunto:string;clienteNome:string;status:string}[]>("/financeiro/tickets",{signal}).then(d=>{if(!signal.aborted){setTicketsRecentes(d.slice(0,4));setErroTickets("");}}).catch(e=>{if(!signal.aborted)setErroTickets(e instanceof Error?e.message:"Falha ao consultar tickets.");});};
   carregar();const timer=window.setInterval(carregar,15000);return()=>{controle?.abort();window.clearInterval(timer);};},[]);
 const [painel,setPainel]=useState<Painel>();
 const [erroPainel,setErroPainel]=useState("");
 const [revisao,setRevisao]=useState(0);
 const [carregandoPainel,setCarregandoPainel]=useState(true);
 useEffect(()=>{const c=new AbortController();
   consultar<Painel>("/financeiro/painel",{signal:c.signal}).then(d=>{if(!c.signal.aborted){setPainel(d);setErroPainel("");}})
    .catch(e=>{if(!c.signal.aborted)setErroPainel(e instanceof Error?e.message:"Não foi possível carregar o painel.");})
    .finally(()=>{if(!c.signal.aborted)setCarregandoPainel(false);});return()=>c.abort();},[revisao]);
 useEffect(()=>{const atualizar=()=>setRevisao(r=>r+1);const timer=window.setInterval(atualizar,15000);
   window.addEventListener("focus",atualizar);return()=>{window.clearInterval(timer);window.removeEventListener("focus",atualizar);};},[]);
 const maiorBarra=Math.max(1,...(painel?.grafico.flatMap(m=>[Number(m.entradas),Number(m.saidas)])??[]));
 const erro=[...new Set([perfil.erro,erroPainel].filter(Boolean))].join(" ");

    const router = useRouter();

    const [menuAberto, setMenuAberto] = useState(false);
    const [abaAtiva, setAbaAtiva] = useState("inicio");
    const [estadoAcesso, setEstadoAcesso] = useState<"verificando" | "autorizado" | "negado">("verificando");
    const [mensagemAcesso, setMensagemAcesso] = useState("");

    // Verifica a permissão no backend antes de mostrar o painel.
    useEffect(() => {
        const controller = new AbortController();
        const token = sessionStorage.getItem("token");

        if (!token) {
            queueMicrotask(() => { if (!controller.signal.aborted) { setMensagemAcesso("Sessão não encontrada. Faça login novamente."); setEstadoAcesso("negado"); } });
            return () => controller.abort();
        }

        async function verificarAcesso() {
            try {
                const resposta = await fetch(apiUrl("/api/financeiro/clientes"), {
                    method: "GET",
                    headers: { Authorization: `Bearer ${token}` },
                    cache: "no-store",
                    signal: controller.signal,
                });

                if (resposta.status === 401) {
                    setMensagemAcesso("Sessão expirada ou inválida. Faça login novamente.");
                    setEstadoAcesso("negado");
                    return;
                }
                if (resposta.status === 403) {
                    setMensagemAcesso("Seu usuário não tem permissão para acessar o Financeiro.");
                    setEstadoAcesso("negado");
                    return;
                }
                if (!resposta.ok) {
                    throw new Error(`Não foi possível verificar o acesso (HTTP ${resposta.status}).`);
                }
                setEstadoAcesso("autorizado");
            } catch (error) {
                if (controller.signal.aborted) return;
                setMensagemAcesso(error instanceof Error ? error.message : "Falha na verificação de acesso.");
                setEstadoAcesso("negado");
            }
        }

        void verificarAcesso();
        return () => controller.abort();
    }, []);

    function sair() {
        // Remove os dados de sessão utilizados pela autenticação no navegador.
        sessionStorage.clear();
        router.replace("/");
    }

    if (estadoAcesso === "verificando") {
        return <main className="min-h-screen flex items-center justify-center bg-slate-100 text-slate-700">Verificando acesso ao Financeiro...</main>;
    }

    if (estadoAcesso === "negado") {
        return (
            <main className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-100 p-6 text-center">
                <h1 className="text-2xl font-bold text-red-700">Acesso não autorizado</h1>
                <p className="text-slate-700">{mensagemAcesso}</p>
                <button type="button" onClick={sair} className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700">Voltar ao início</button>
            </main>
        );
    }

    return (
        <div className="min-h-screen bg-slate-100 flex">

            {/* =========================================================
                MENU LATERAL
            ========================================================= */}
            <aside id="menu-financeiro" className={"fixed inset-y-0 left-0 z-50 w-72 overflow-y-auto bg-slate-950 text-white flex-col lg:relative lg:flex lg:shrink-0 " + (menuAberto ? "flex" : "hidden")}><button aria-label="Fechar menu" onClick={() => setMenuAberto(false)} className="self-end p-4 lg:hidden">Fechar ×</button>
                 
                 
                {/* LOGO */}
                <div className="px-7 py-7 border-b border-slate-800">

                    <h1 className="text-3xl font-bold tracking-[0.12em]">
                        NEX<span className="text-blue-400">O</span>RA
                    </h1>

                    <p className="text-[10px] tracking-[0.45em] text-slate-400 mt-1">
                        LOGISTICS
                    </p>

                </div>
               
               

                {/* NAVEGAÇÃO */}
                <nav className="flex-1 px-3 py-6 space-y-2">

                    <BotaoMenu
                        ativo={abaAtiva === "inicio"}
                        onClick={() => setAbaAtiva("inicio")}
                        icone={<Home size={21} />}
                        texto="Início"
                    />

                    <BotaoMenu


                        ativo={abaAtiva === "clientes"}
                        onClick={() => {
                            setAbaAtiva("clientes");
                            router.push("/PerfilSetorFin/Clientes");
                        }}
                        icone={<UserRound size={21} />}
                        texto="Clientes"
                    />


                    <BotaoMenu
                        ativo={abaAtiva === "motoristas"}
                        onClick={() => {
                            setAbaAtiva("motoristas");
                            router.push("/PerfilSetorFin/Motorista");
                        }}
                        icone={<Truck size={21} />}
                        texto="Motoristas"
                    />
                    <Link href="/PerfilSetorFin/LiberaServicos">
                        <BotaoMenu
                            ativo={abaAtiva === "liberacao"}
                            onClick={() => setAbaAtiva("liberacao")}
                            icone={<CheckCircle2 size={21} />}
                            texto="Liberação de Serviços"
                        />
                    </Link>
                    
                    <Link href="/PerfilSetorFin/Estornos">
                    <BotaoMenu
                        ativo={abaAtiva === "estornos"}
                        onClick={() => setAbaAtiva("estornos")}
                        icone={<RotateCcw size={21} />}
                        texto="Estornos"
                    />
                    </Link>
                    
                    <Link href="/PerfilSetorFin/FluxoCaixa">
                    <BotaoMenu
                        ativo={abaAtiva === "fluxo"}
                        onClick={() => setAbaAtiva("fluxo")}
                        icone={<BarChart3 size={21} />}
                        texto="Fluxo de Caixa"
                    />
                    </Link>
                    
                    <Link href="/PerfilSetorFin/BalancoPatrimonial">
                    <BotaoMenu
                        ativo={abaAtiva === "balanco"}
                        onClick={() => setAbaAtiva("balanco")}
                        icone={<FileText size={21} />}
                        texto="Balanço Patrimonial"
                    />
                    </Link>

                    <Link href="/PerfilSetorFin/Tickets">
                    <BotaoMenu
                        ativo={abaAtiva === "tickets"}
                        onClick={() => setAbaAtiva("tickets")}
                        icone={<MessageSquareText size={21} />}
                        texto="Tickets"
                    />
                    </Link>
                    
                    <Link href="/PerfilSetorFin/Setores">
                    <BotaoMenu
                        ativo={abaAtiva === "setores"}
                        onClick={() => setAbaAtiva("setores")}
                        icone={<UsersRound size={21} />}
                        texto="Setores"
                    />
                    </Link>

                </nav>


                {/* SUPORTE */}
                <div className="px-4 pb-5">

                    <div className="border border-slate-800 rounded-2xl p-4 bg-slate-900">

                        <div className="flex items-center gap-3">

                            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center">
                                <MessageSquareText size={20} />
                            </div>

                            <div>
                                <p className="text-sm font-semibold">
                                    Suporte Interno
                                </p>

                                <p className="text-xs text-slate-400">
                                    Precisou? Fale com a Central.
                                </p>
                            </div>

                        </div>

                    </div>

                </div>

            </aside>{menuAberto && <button aria-label="Fechar menu ao clicar fora" onClick={() => setMenuAberto(false)} className="fixed inset-0 z-40 bg-black/40 lg:hidden"/>}


            {/* =========================================================
                CONTEÚDO PRINCIPAL
            ========================================================= */}
            <main className="flex-1 min-w-0">

                {/* =====================================================
                    HEADER
                ===================================================== */}
                <CabecalhoPerfil titulo="Setor Financeiro" descricao="Controle financeiro e acompanhamento dos lançamentos." identificacao="Setor Financeiro" menuId="menu-financeiro" menuAberto={menuAberto} alternarMenu={() => setMenuAberto(v => !v)} notificacoesHref="/PerfilSetorFin/Setores" />


                {/* =====================================================
                    CONTEÚDO
                ===================================================== */}
                <div className="p-5 lg:p-7">{erro&&<p role="alert" className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">{erro}</p>}

                    {/* =================================================
                        BANNER
                    ================================================= */}
                    <section
                        className="relative overflow-hidden rounded-2xl min-h-[310px] shadow-sm bg-cover bg-center"
                        style={{
                            backgroundImage: "url('/imagem/financeiro.png')",
                        }}
                    >



                    </section>


                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
                      <p>Resumo gerencial: simulações não movimentam dinheiro real. Atualização a cada 15 segundos.</p>
                      <button className="rounded-xl bg-blue-600 px-4 py-2 font-semibold text-white disabled:opacity-50" disabled={carregandoPainel} onClick={()=>setRevisao(r=>r+1)}>{carregandoPainel?"Atualizando…":"Atualizar painel"}</button>
                    </div>
                    {/* =================================================
                        INDICADORES
                    ================================================= */}
                    <section className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mt-5">

                        <IndicadorFinanceiro
                            titulo="Receitas do mês"
                            valor={moeda(painel?.receitasMes)}
                            detalhe={painel ? "Pagamentos e receitas do mês" : erroPainel ? "Falha na consulta" : "Carregando…"}
                            tipo="positivo"
                            icone={<TrendingUp size={22} />}
                        />

                        <IndicadorFinanceiro
                            titulo="Despesas do mês"
                            valor={moeda(painel?.despesasMes)}
                            detalhe={painel ? "Inclui estornos confirmados" : erroPainel ? "Falha na consulta" : "Carregando…"}
                            tipo="negativo"
                            icone={<TrendingDown size={22} />}
                        />

                        <IndicadorFinanceiro
                            titulo="Saldo atual"
                            valor={moeda(painel?.saldoAtual)}
                            detalhe={painel ? "Saldo acumulado de caixa" : erroPainel ? "Falha na consulta" : "Carregando…"}
                            tipo="positivo"
                            icone={<WalletCards size={22} />}
                        />

                        <IndicadorFinanceiro
                            titulo="Contas a receber"
                            valor={moeda(painel?.contasReceber)}
                            detalhe={painel ? "Pagamentos liberados e pendentes" : erroPainel ? "Falha na consulta" : "Carregando…"}
                            tipo="neutro"
                            icone={<ReceiptText size={22} />}
                        />

                        <IndicadorFinanceiro
                            titulo="Estornos pendentes"
                            valor={moeda(painel?.estornosPendentes)}
                            detalhe={painel ? "Devoluções aguardando análise" : erroPainel ? "Falha na consulta" : "Carregando…"}
                            tipo="neutro"
                            icone={<FileText size={22} />}
                        />

                        <IndicadorFinanceiro
                            titulo="Repasses a motoristas"
                            valor="Não configurado"
                            detalhe="Regra de repasse ainda não definida"
                            tipo="neutro"
                            icone={<Truck size={22} />}
                        />

                    </section>


                    {/* =================================================
                        GRÁFICOS + AÇÕES
                    ================================================= */}
                    <section className="grid grid-cols-1 xl:grid-cols-3 gap-5 mt-5">

                        {/* FLUXO DE CAIXA */}
                        <div className="min-w-0 xl:col-span-2 bg-white border border-slate-200 rounded-2xl shadow-sm p-5">

                            <div className="flex items-center justify-between mb-5">

                                <h3 className="font-bold text-slate-900">
                                    Fluxo de Caixa
                                </h3>

                                <span className="text-xs text-slate-500">
                                    Últimos 6 meses
                                </span>

                            </div>


                            {/* GRÁFICO VISUAL */}
                            <div className="overflow-x-auto">
                            <div className="h-64 min-w-[420px] flex items-end justify-around gap-4 px-4" role="img" aria-label="Entradas e saídas dos últimos seis meses; valores disponíveis nos títulos das barras e no Fluxo de Caixa">
                              {!painel ? <p className="self-center text-sm text-slate-500">{erroPainel?"Não foi possível consultar o gráfico.":"Carregando gráfico…"}</p> : painel.grafico.map(m=><div key={m.ano+"-"+m.mes} className="flex h-full flex-1 flex-col justify-end">
                                <div className="flex h-48 items-end justify-center gap-2">
                                  <div title={"Entradas: "+moeda(m.entradas)} className="w-5 rounded-t bg-blue-600" style={{height:(Number(m.entradas)/maiorBarra*100)+"%"}}/>
                                  <div title={"Saídas: "+moeda(m.saidas)} className="w-5 rounded-t bg-orange-400" style={{height:(Number(m.saidas)/maiorBarra*100)+"%"}}/>
                                </div>
                                <p className="mt-3 text-center text-xs text-slate-600">{String(m.mes).padStart(2,"0")}/{m.ano}</p>
                              </div>)}
                            </div>
                            {painel&&painel.grafico.every(m=>Number(m.entradas)===0&&Number(m.saidas)===0)&&<p className="mt-2 text-center text-sm text-slate-500">Nenhuma movimentação nos últimos seis meses.</p>}
                            </div>

                            <div className="flex justify-center gap-6 mt-4 text-xs text-slate-600">

                                <span className="flex items-center gap-2">
                                    <span className="w-3 h-3 rounded-sm bg-blue-600" />
                                    Entradas
                                </span>

                                <span className="flex items-center gap-2">
                                    <span className="w-3 h-3 rounded-sm bg-orange-400" />
                                    Saídas
                                </span>

                            </div>

                        </div>


                        {/* AÇÕES RÁPIDAS */}
                        <div className="min-w-0 bg-white border border-slate-200 rounded-2xl shadow-sm p-5">

                            <h3 className="font-bold text-slate-900 mb-4">
                                Ações Rápidas
                            </h3>

                            <div className="space-y-3">

                                <AcaoRapida
                                    icone={<CheckCircle2 size={19} />}
                                    texto="Liberar Serviço"
                                />

                                <AcaoRapida
                                    icone={<RotateCcw size={19} />}
                                    texto="Consultar Estornos"
                                />

                                <AcaoRapida
                                    icone={<MessageSquareText size={19} />}
                                    texto="Novo Ticket"
                                />

                                <AcaoRapida
                                    icone={<FileText size={19} />}
                                    texto="Relatório Financeiro"
                                />

                            </div>

                        </div>

                    </section>


                    {/* =================================================
                        TABELAS
                    ================================================= */}
                    <section className="grid grid-cols-1 xl:grid-cols-2 gap-5 mt-5">

                        {/* SERVIÇOS AGUARDANDO LIBERAÇÃO */}
                        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">

                            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">

                                <h3 className="font-bold text-slate-900">
                                    Serviços aguardando liberação
                                </h3>

                                <Link href="/PerfilSetorFin/LiberaServicos" className="text-blue-600 text-sm font-semibold hover:underline">Ver todos</Link>

                            </div>


                            <div className="overflow-x-auto">

                                <table className="w-full text-sm">

                                    <thead className="bg-slate-50 text-slate-600">

                                        <tr>
                                            <th className="text-left px-4 py-3">
                                                Pedido
                                            </th>

                                            <th className="text-left px-4 py-3">
                                                Cliente
                                            </th>

                                            <th className="text-left px-4 py-3">
                                                Valor
                                            </th>

                                            <th className="text-left px-4 py-3">
                                                Pagamento
                                            </th>

                                            <th className="text-left px-4 py-3">
                                                Ação
                                            </th>
                                        </tr>

                                    </thead>


                                    <tbody className="divide-y divide-slate-100">

                                        {painel?.servicosLiberacao.map(c=><ServicoLiberacao key={c.id} pedido={"#"+c.id} cliente={c.clienteNome} valor={moeda(c.valor)}/>)}
                                        {!painel?.servicosLiberacao.length&&<tr><td colSpan={5} className="px-4 py-4 text-slate-500">{erroPainel?"Não foi possível consultar os serviços.":painel?"Nenhum serviço aguardando liberação sem bloqueio de estorno.":"Carregando…"}</td></tr>}

                                        

                                        

                                        

                                    </tbody>

                                </table>

                            </div>

                        </div>


                        {/* MOVIMENTAÇÕES */}
                        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">

                            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">

                                <h3 className="font-bold text-slate-900">
                                    Últimas movimentações
                                </h3>

                                <Link href="/PerfilSetorFin/BalancoPatrimonial" className="text-blue-600 text-sm font-semibold hover:underline">Ver todas</Link>

                            </div>


                            <div className="overflow-x-auto">

                                <table className="w-full text-sm">

                                    <thead className="bg-slate-50 text-slate-600">

                                        <tr>
                                            <th className="text-left px-4 py-3">
                                                Data
                                            </th>

                                            <th className="text-left px-4 py-3">
                                                Descrição
                                            </th>

                                            <th className="text-left px-4 py-3">
                                                Valor
                                            </th>

                                            <th className="text-left px-4 py-3">
                                                Tipo
                                            </th>
                                        </tr>

                                    </thead>


                                    <tbody className="divide-y divide-slate-100">

                                        {painel?.movimentacoes.map(m=><tr key={m.id}>
                                          <td className="px-4 py-4 whitespace-nowrap">{dataBR(m.data)}</td>
                                          <td className="px-4 py-4">{m.descricao}<p className="text-xs text-slate-500">{m.simulado?"Simulado":"Confirmação manual"}</p></td>
                                          <td className="px-4 py-4 whitespace-nowrap font-semibold">{moeda(m.valor)}</td>
                                          <td className="px-4 py-4">{m.tipo}</td>
                                        </tr>)}
                                        {!painel?.movimentacoes.length&&<tr><td colSpan={4} className="px-4 py-4 text-slate-500">{erroPainel?"Não foi possível consultar as movimentações.":painel?"Nenhuma movimentação registrada.":"Carregando…"}</td></tr>}

                                        

                                        

                                        

                                    </tbody>

                                </table>

                            </div>

                        </div>

                    </section>


                    {/* =================================================
                        TICKETS
                    ================================================= */}
                    <section className="bg-white border border-slate-200 rounded-2xl shadow-sm mt-5 overflow-hidden">

                        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">

                            <div className="flex items-center gap-2">

                                <MessageSquareText
                                    size={19}
                                    className="text-blue-600"
                                />

                                <h3 className="font-bold text-slate-900">
                                    Tickets recentes
                                </h3>

                            </div>

                            <Link href="/PerfilSetorFin/Tickets" className="text-blue-600 text-sm font-semibold hover:underline">Ver todos</Link>

                        </div>


                        <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4 p-5">

                            {erroTickets?<p role="alert" className="text-sm text-red-700">{erroTickets}</p>:ticketsRecentes.length===0?<p className="text-sm text-slate-500">Nenhum ticket registrado.</p>:ticketsRecentes.map(t=><Link key={t.id} href={"/PerfilSetorFin/Tickets?ticket="+t.id} className="rounded-xl border border-slate-200 p-4 hover:bg-slate-50"><strong>{t.assunto}</strong><p className="mt-2 text-sm">{t.clienteNome}</p><p className="mt-2 text-xs text-blue-700">{t.status.replaceAll("_"," ")}</p></Link>)}

                            

                            

                            

                        </div>

                    </section>


                    {/* =================================================
                        FOOTER
                    ================================================= */}
                    <footer className="mt-7 pt-5 border-t border-slate-200 flex flex-col md:flex-row gap-3 md:items-center md:justify-between text-xs text-slate-500">

                        <p>
                            NEXORA Logistics © 2026. Todos os direitos reservados.
                        </p>

                        <p>
                            Segurança • Transparência • Controle
                        </p>

                    </footer>

                </div>

            </main>

        </div>
    );
}


/* =============================================================
   BOTÃO MENU
============================================================= */

function BotaoMenu({
    ativo,
    onClick,
    icone,
    texto,
}: {
    ativo: boolean;
    onClick: () => void;
    icone: React.ReactNode;
    texto: string;
}) {

    return (
        <button
            onClick={onClick}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl font-semibold transition ${ativo
                ? "bg-blue-600 text-white"
                : "text-slate-300 hover:bg-blue-600 hover:text-white"
                }`}
        >
            {icone}
            {texto}
        </button>
    );
}


/* =============================================================
   INDICADOR
============================================================= */

function IndicadorFinanceiro({
    titulo,
    valor,
    detalhe,
    tipo,
    icone,
}: {
    titulo: string;
    valor: string;
    detalhe: string;
    tipo: "positivo" | "negativo" | "neutro";
    icone: React.ReactNode;
}) {

    let cor = "text-slate-600";
    let fundo = "bg-slate-100";

    if (tipo === "positivo") {
        cor = "text-green-600";
        fundo = "bg-green-50";
    }

    if (tipo === "negativo") {
        cor = "text-red-600";
        fundo = "bg-red-50";
    }

    return (
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">

            <div className="flex items-start gap-3">

                <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${fundo} ${cor}`}
                >
                    {icone}
                </div>

                <div className="min-w-0">

                    <p className="text-xs text-slate-500">
                        {titulo}
                    </p>

                    <p className="text-lg font-bold text-slate-900 mt-1 break-words">
                        {valor}
                    </p>

                </div>

            </div>

            <p className={`text-xs font-semibold mt-3 ${cor}`}>
                {detalhe}
            </p>

        </div>
    );
}


/* =============================================================
   BARRA DO GRÁFICO
============================================================= */




/* =============================================================
   AÇÃO RÁPIDA
============================================================= */

function AcaoRapida({
    icone,
    texto,
}: {
    icone: React.ReactNode;
    texto: string;
}) {

    return (
        <Link href={({"Liberar Serviço":"/PerfilSetorFin/LiberaServicos","Consultar Estornos":"/PerfilSetorFin/Estornos","Novo Ticket":"/PerfilSetorFin/Tickets","Relatório Financeiro":"/PerfilSetorFin/FluxoCaixa"} as Record<string,string>)[texto]} className="w-full flex items-center justify-between border border-slate-200 rounded-xl px-4 py-3 hover:bg-slate-50 transition">

            <div className="flex items-center gap-3">

                <span className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                    {icone}
                </span>

                <span className="text-sm font-semibold text-slate-700">
                    {texto}
                </span>

            </div>

            <ChevronRight
                size={17}
                className="text-slate-400"
            />

        </Link>
    );
}


/* =============================================================
   SERVIÇO AGUARDANDO LIBERAÇÃO
============================================================= */

function ServicoLiberacao({
    pedido,
    cliente,
    valor,
}: {
    pedido: string;
    cliente: string;
    valor: string;
}) {

    return (
        <tr className="hover:bg-slate-50">

            <td className="px-4 py-3 font-medium text-slate-600">
                {pedido}
            </td>

            <td className="px-4 py-3 text-slate-700">
                {cliente}
            </td>

            <td className="px-4 py-3 font-semibold text-slate-900">
                {valor}
            </td>

            <td className="px-4 py-3">

                <span className="px-2.5 py-1 rounded-full bg-green-100 text-green-700 text-xs font-semibold">
                    Confirmado
                </span>

            </td>

            <td className="px-4 py-3">

                <Link href="/PerfilSetorFin/LiberaServicos" className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition">
                    Liberar
                </Link>

            </td>

        </tr>
    );
}


/* =============================================================
   MOVIMENTAÇÃO
============================================================= */




/* =============================================================
   TICKET
============================================================= */

