"use client";
import CabecalhoPerfil from "@/Componentes/Interface/CabecalhoPerfil";

import {useConsultaPeriodica as useConsulta} from "@/lib/useConsultaPeriodica";
import MapaOperacaoInicio from "./MonitoramentoOperacional/MapaOperacaoInicio";

import { useState } from "react";
import Link from "next/link";
import {
    Box,
    Home,
    MapPinned,
    Navigation,
    PackageCheck,

    Truck,
    TriangleAlert,
    UsersRound,
    Wrench,
} from "lucide-react";


export default function PerfilSetorOper() {
const servicos=useConsulta<{servicoId:number;statusServico:string;origemCidade:string;destinoCidade:string;motoristaNome:string}[]>("/operacional/servicos");
 const motoristas=useConsulta<{usuarioAtivo:boolean}[]>("/operacional/motoristas");
 const ocorrencias=useConsulta<{id:number;tipo:string;motoristaNome:string;localizacao:string}[]>("/operacional/ocorrencias");
 const reboques=useConsulta<{id:number|null;ocorrenciaId:number;status:string;localizacao:string;motoristaNome:string|null}[]>("/operacional/solicitacoes-reboque");
 const valor=(n:number|undefined)=>n===undefined?"—":String(n);

    const [abaAtiva, setAbaAtiva] = useState("inicio");
    const [menuAberto, setMenuAberto] = useState(false);
    return (
        <div className="min-h-screen bg-slate-100 flex">

            {/* =========================================================
                SIDEBAR
            ========================================================= */}
            <aside id="menu-operacional"
                className={"fixed inset-y-0 left-0 z-[1100] w-72 min-h-screen text-white flex-col bg-cover bg-no-repeat bg-slate-950 lg:relative lg:z-auto lg:flex lg:shrink-0 " + (menuAberto ? "flex" : "hidden")}
                style={{
                    backgroundImage: "url('/imagem/operacional.png')",
                    backgroundPosition: "center 30%",
                }}
            >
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

                    
<Link href="/PerfilSetorOper/servicos" className="block">
  <BotaoMenu
    ativo={abaAtiva === "servicos"}
    onClick={() => setAbaAtiva("servicos")}
    icone={<Box size={21} />}
    texto="Serviços"
  />
</Link>
                   

                    <Link href="/PerfilSetorOper/monitoramento" className="block">
                     <BotaoMenu
                        ativo={abaAtiva === "monitoramento"}
                        onClick={() => setAbaAtiva("monitoramento")}
                        icone={<MapPinned size={21} />}
                        texto="Monitoramento"
                    />
                    </Link>

                    <Link href="/PerfilSetorOper/motorista" className="block">
                    <BotaoMenu
                        ativo={abaAtiva === "motoristas"}
                        onClick={() => setAbaAtiva("motoristas")}
                        icone={<Truck size={21} />}
                        texto="Motoristas"
                    />
                    </Link>
                    
                    <Link href ="/PerfilSetorOper/ocorrencia" className="block">
                    <BotaoMenu
                        ativo={abaAtiva === "ocorrencias"}
                        onClick={() => setAbaAtiva("ocorrencias")}
                        icone={<TriangleAlert size={21} />}
                        texto="Ocorrências"
                    />
                    </Link>

                    <Link href="/PerfilSetorOper/reboques" className="block">
                    <BotaoMenu
                        ativo={abaAtiva === "reboques"}
                        onClick={() => setAbaAtiva("reboques")}
                        icone={<Wrench size={21} />}
                        texto="Reboques"
                    />
                    </Link>

                    <Link href="/PerfilSetorOper/setores" className="block">
                    <BotaoMenu
                        ativo={abaAtiva === "setores"}
                        onClick={() => setAbaAtiva("setores")}
                        icone={<UsersRound size={21} />}
                        texto="Setores"
                    />
                    </Link>

                </nav>


                {/* FRASE */}
                <div className="px-7 pb-8">

                    <div className="border-t border-slate-700 pt-6">

                        <p className="text-xs tracking-[0.24em] leading-6 text-slate-400">
                            OPERAÇÃO
                            <br />
                            QUE MOVE
                            <br />
                            RESULTADOS
                        </p>

                    </div>

                </div>

            </aside>


            {/* =========================================================
                CONTEÚDO PRINCIPAL
            ========================================================= */}
            {menuAberto && <button aria-label="Fechar menu" onClick={() => setMenuAberto(false)} className="fixed inset-0 z-[1050] bg-black/40 lg:hidden" />}
            <main className="flex-1 min-w-0">

                {/* =====================================================
                    HEADER
                ===================================================== */}
                <CabecalhoPerfil titulo="Setor Operacional" descricao="Execução e fiscalização da operação em tempo real." identificacao="Setor Operacional" menuId="menu-operacional" menuAberto={menuAberto} alternarMenu={() => setMenuAberto(v => !v)} notificacoesHref="/PerfilSetorOper/setores" />


                {/* =====================================================
                    CONTEÚDO
                ===================================================== */}
                <div className="p-5 lg:p-7">

                    {/* =================================================
                        CARDS / INDICADORES
                    ================================================= */}
                    <section className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">

                        <Indicador
                            titulo="Motoristas ativos"
                            valor={valor(motoristas.data?.filter(m=>m.usuarioAtivo).length)}
                            detalhe=""
                            tipo="positivo"
                            icone={<Truck size={22} />}
                        />

                        <Indicador
                            titulo="Em trânsito"
                            valor={valor(servicos.data?.filter(x=>x.statusServico==="EM_VIAGEM").length)}
                            detalhe=""
                            tipo="positivo"
                            icone={<Navigation size={22} />}
                        />

                        <Indicador
                            titulo="Aguardando coleta"
                            valor={valor(servicos.data?.filter(x=>x.statusServico==="ACEITO").length)}
                            detalhe=""
                            tipo="neutro"
                            icone={<PackageCheck size={22} />}
                        />

                        <Indicador
                            titulo="Ocorrências"
                            valor={valor(ocorrencias.data?.length)}
                            detalhe=""
                            tipo="negativo"
                            icone={<TriangleAlert size={22} />}
                        />

                        <Indicador
                            titulo="Reboques em atendimento"
                            valor={valor(reboques.data?.filter(x=>["ACEITO","EM_ATENDIMENTO"].includes(x.status)).length)}
                            detalhe=""
                            tipo="neutro"
                            icone={<Wrench size={22} />}
                        />

                        <Indicador
                            titulo="Serviços em andamento"
                            valor={valor(servicos.data?.filter(x=>["ACEITO","EM_VIAGEM"].includes(x.statusServico)).length)}
                            detalhe=""
                            tipo="positivo"
                            icone={<Box size={22} />}
                        />

                    </section>


                    {/* =================================================
                        MAPA EM TEMPO REAL
                    ================================================= */}
                    <MapaOperacaoInicio />


                    {/* =================================================
                        TABELAS
                    ================================================= */}
                    <section className="grid grid-cols-1 xl:grid-cols-2 min-[1800px]:grid-cols-3 gap-5 mt-5">

                        {/* SERVIÇOS */}
                        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">

                            <CabecalhoTabela titulo="Serviços em andamento" />

                            <div className="overflow-x-auto">

                                <table className="w-full min-w-[440px] text-sm">

                                    <thead className="bg-slate-50 text-slate-600">

                                        <tr>

                                            <th className="px-4 py-3 text-left">
                                                #
                                            </th>

                                            <th className="px-4 py-3 text-left">
                                                Rota
                                            </th>

                                            <th className="px-4 py-3 text-left">
                                                Motorista
                                            </th>

                                            <th className="px-4 py-3 text-left">
                                                Status
                                            </th>

                                        </tr>

                                    </thead>


                                    <tbody className="divide-y divide-slate-100">

                                        {servicos.data?.filter(x=>["ACEITO","EM_VIAGEM"].includes(x.statusServico)).slice(0,4).map(x=><Servico key={x.servicoId} numero={"#"+x.servicoId} rota={x.origemCidade+" → "+x.destinoCidade} motorista={x.motoristaNome||"Não atribuído"} status={x.statusServico}/>)}
 {!servicos.data?.some(x=>["ACEITO","EM_VIAGEM"].includes(x.statusServico))&&<tr><td colSpan={4} className="px-4 py-4 text-sm text-slate-600">{servicos.erro||"Nenhum serviço carregado."}</td></tr>}

                                        

                                        

                                        

                                    </tbody>

                                </table>

                            </div>

                        </div>


                        {/* OCORRÊNCIAS */}
                        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">

                            <CabecalhoTabela titulo="Ocorrências recentes" />

                            <div className="overflow-x-auto">

                                <table className="w-full min-w-[440px] text-sm">

                                    <thead className="bg-slate-50 text-slate-600">

                                        <tr>

                                            <th className="px-4 py-3 text-left">
                                                Tipo
                                            </th>

                                            <th className="px-4 py-3 text-left">
                                                Motorista
                                            </th>

                                            <th className="px-4 py-3 text-left">
                                                Localização
                                            </th>

                                        </tr>

                                    </thead>


                                    <tbody className="divide-y divide-slate-100">

                                        {ocorrencias.data?.slice(0,4).map(x=><Ocorrencia key={x.id} tipo={x.tipo} motorista={x.motoristaNome||"Não informado"} localizacao={x.localizacao||"Não informada"}/>)}
 {!ocorrencias.data?.length&&<tr><td colSpan={3} className="px-4 py-4 text-sm text-slate-600">{ocorrencias.erro||"Nenhuma ocorrência carregada."}</td></tr>}

                                        

                                        

                                        

                                    </tbody>

                                </table>

                            </div>

                        </div>


                        {/* REBOQUES */}
                        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">

                            <CabecalhoTabela titulo="Reboques em atendimento" />

                            <div className="overflow-x-auto">

                                <table className="w-full min-w-[440px] text-sm">

                                    <thead className="bg-slate-50 text-slate-600">

                                        <tr>

                                            <th className="px-4 py-3 text-left">
                                                #
                                            </th>

                                            <th className="px-4 py-3 text-left">
                                                Localização
                                            </th>

                                            <th className="px-4 py-3 text-left">
                                                Status
                                            </th>

                                        </tr>

                                    </thead>


                                    <tbody className="divide-y divide-slate-100">

                                        {reboques.data?.filter(x=>x.status!=="CONCLUIDO").slice(0,4).map(x=><Reboque key={x.ocorrenciaId} numero={x.id?"#"+x.id:"OCO-"+x.ocorrenciaId} localizacao={x.localizacao} status={x.status==="AGUARDANDO_DISPONIBILIZACAO"?"Aguardando disponibilização":x.status==="DISPONIVEL"?"Aguardando aceite":x.status==="ACEITO"?"Aceito":x.status==="EM_ATENDIMENTO"?"Em atendimento":"Concluído"}/>)}
 {!reboques.data?.some(x=>x.status!=="CONCLUIDO")&&<tr><td colSpan={3} className="px-4 py-4 text-sm text-slate-600">{reboques.erro||"Nenhum serviço de reboque em andamento."}</td></tr>}

                                        

                                        

                                    </tbody>

                                </table>

                            </div>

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
                            Monitoramento • Segurança • Execução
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

function Indicador({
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

            <div className="flex items-center gap-3">

                <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${fundo} ${cor}`}
                >
                    {icone}
                </div>

                <div>

                    <p className="text-xs text-slate-500">
                        {titulo}
                    </p>

                    <p className="text-xl font-bold text-slate-900">
                        {valor}
                    </p>

                </div>

            </div>

            <p className={`text-xs font-semibold mt-2 ${cor}`}>
                {detalhe}
            </p>

        </div>
    );
}


/* =============================================================
   FILTRO DO MAPA
============================================================= */

/* =============================================================
   MARCADOR DO MAPA
============================================================= */




/* =============================================================
   LEGENDA DO MAPA
============================================================= */




/* =============================================================
   CABEÇALHO DA TABELA
============================================================= */

function CabecalhoTabela({
    titulo,
}: {
    titulo: string;
}) {

    return (
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">

            <h3 className="font-bold text-slate-900">
                {titulo}
            </h3>

            <Link href={titulo.includes("Serviços")?"/PerfilSetorOper/servicos":titulo.includes("Ocorrências")?"/PerfilSetorOper/ocorrencia":"/PerfilSetorOper/ocorrencia"} className="text-blue-600 text-sm font-semibold hover:underline">
                Ver todos
            </Link>

        </div>
    );
}


/* =============================================================
   SERVIÇO
============================================================= */

function Servico({
    numero,
    rota,
    motorista,
    status,
}: {
    numero: string;
    rota: string;
    motorista: string;
    status: string;
}) {

    let estilo = "bg-green-100 text-green-700";

    if (status === "Aguardando") {
        estilo = "bg-orange-100 text-orange-700";
    }

    if (status === "Ocorrência") {
        estilo = "bg-red-100 text-red-700";
    }

    return (
        <tr className="hover:bg-slate-50">

            <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                {numero}
            </td>

            <td className="px-4 py-3 text-slate-700">
                {rota}
            </td>

            <td className="px-4 py-3 text-slate-700">
                {motorista}
            </td>

            <td className="px-4 py-3">

                <span
                    className={`inline-flex whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-semibold ${estilo}`}
                >
                    {({EM_VIAGEM:"Em viagem",ACEITO:"Aceito",EM_ATENDIMENTO:"Em atendimento",DISPONIVEL:"Aguardando aceite",CONCLUIDO:"Concluído"} as Record<string,string>)[status]??status.replaceAll("_"," ")}
                </span>

            </td>

        </tr>
    );
}


/* =============================================================
   OCORRÊNCIA
============================================================= */

function Ocorrencia({
    tipo,
    motorista,
    localizacao,
}: {
    tipo: string;
    motorista: string;
    localizacao: string;
}) {

    return (
        <tr className="hover:bg-slate-50">

            <td className="whitespace-nowrap px-4 py-3 text-red-600 font-medium">
                {tipo}
            </td>

            <td className="px-4 py-3 text-slate-700">
                {motorista}
            </td>

            <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                {formatarLocalizacao(localizacao)}
            </td>

        </tr>
    );
}


/* =============================================================
   REBOQUE
============================================================= */

function Reboque({
    numero,
    localizacao,
    status,
}: {
    numero: string;
    localizacao: string;
    status: string;
}) {

    let estilo = "bg-slate-100 text-slate-700";

    if (status === "A caminho") {
        estilo = "bg-orange-100 text-orange-700";
    }

    if (status === "Em atendimento") {
        estilo = "bg-green-100 text-green-700";
    }

    return (
        <tr className="hover:bg-slate-50">

            <td className="px-4 py-3 font-medium text-slate-600">
                {numero}
            </td>

            <td className="px-4 py-3 text-slate-700">
                {formatarLocalizacao(localizacao)}
            </td>

            <td className="px-4 py-3">

                <span
                    className={`inline-flex whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-semibold ${estilo}`}
                >
                    {({EM_VIAGEM:"Em viagem",ACEITO:"Aceito",EM_ATENDIMENTO:"Em atendimento",DISPONIVEL:"Aguardando aceite",CONCLUIDO:"Concluído"} as Record<string,string>)[status]??status.replaceAll("_"," ")}
                </span>

            </td>

        </tr>
    );
}

function formatarLocalizacao(valor:string){
 const coordenadas=valor.trim().match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
 return coordenadas?`${Number(coordenadas[1]).toFixed(5)}, ${Number(coordenadas[2]).toFixed(5)}`:valor;
}


