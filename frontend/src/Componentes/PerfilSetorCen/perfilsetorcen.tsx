"use client";
import CabecalhoPerfil from "@/Componentes/Interface/CabecalhoPerfil";
import {
    Building2,
    ChevronRight,
    FileText,
    Home,
    MessageCircle,
    Settings,
    ShieldCheck,

    Truck,
    TriangleAlert,
    UserRound,
    UsersRound,
    Wrench,
} from "lucide-react";
import Link from "next/link";

import { useState } from "react";
import {useConsultaPeriodica as useConsulta} from "@/lib/useConsultaPeriodica";
import {dataHora} from "@/lib/consulta";
type Atendimento={id:number;clienteId?:number;motoristaId?:number;status:string;criadoEm?:string;dataHora?:string};
type Oficio={id:number;dataEnvio:string;destinatario:string;assunto:string;temAnexo:boolean};
type RegistroOcorrencia={id:number;protocolo:string;tipo:string;status:string;descricaoMotorista:string};

export default function Central() {


    const perfil=useConsulta<{nome:string}>("/perfil");
    const clientes=useConsulta<Atendimento[]>("/central/clientes/atendimentos");
    const motoristas=useConsulta<Atendimento[]>("/central/motoristas/atendimentos");
    const ocorrencias=useConsulta<RegistroOcorrencia[]>("/central/ocorrencias");
    const oficios=useConsulta<Oficio[]>("/central/oficios");
    const erro=[...new Set([perfil.erro,clientes.erro,motoristas.erro,ocorrencias.erro,oficios.erro].filter(Boolean))].join(" ");
    const mensagensHoje=clientes.data&&motoristas.data?[...clientes.data,...motoristas.data].filter(a=>a.criadoEm&&new Date(a.criadoEm).toDateString()===new Date().toDateString()).length:undefined;
    const valor=(n:number|undefined)=>n===undefined?"—":String(n);
    const [abaAtiva, setAbaAtiva] = useState("inicio");
    const [menuAberto, setMenuAberto] = useState(false);

    return (
        <div className="min-h-screen bg-slate-100 flex">

            {/* =========================================================
                MENU LATERAL
            ========================================================= */}
            <aside id="menu-central" className={"fixed inset-y-0 left-0 z-50 w-64 overflow-y-auto bg-slate-950 text-white flex-col lg:relative lg:flex lg:shrink-0 " + (menuAberto ? "flex" : "hidden")}>
                <button aria-label="Fechar menu" onClick={() => setMenuAberto(false)} className="self-end px-5 py-3 text-sm lg:hidden">Fechar ×</button>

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

                    <button
                        onClick={() => setAbaAtiva("inicio")}
                        className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl font-semibold transition ${abaAtiva === "inicio"
                                ? "bg-blue-600 text-white"
                                : "text-slate-300 hover:bg-blue-600 hover:text-white"
                            }`}
                    >
                        <Home size={21} />
                        Início
                    </button>

                   <Link href="/PerfilSetorCen/CentralCliente"
                    
                        
                        className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl font-semibold transition ${abaAtiva === "cliente"
                                ? "bg-blue-600 text-white"
                                : "text-slate-300 hover:bg-blue-600 hover:text-white"
                            }`}
                                 >
                        <UserRound size={21} />
                        Cliente
                    
                    </Link>

                    <Link href="/PerfilSetorCen/CentralMotorista"
                                            
                        className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl font-semibold transition ${abaAtiva === "motorista"
                                ? "bg-blue-600 text-white"
                                : "text-slate-300 hover:bg-blue-600 hover:text-white"
                            }`}
                             >
                        <Truck size={21} />
                        Motorista
                    
                    </Link>


                    <Link href="/PerfilSetorCen/CentralOcorrencia"
                        onClick={() => setAbaAtiva("ocorrencias")}
                        className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl font-semibold transition ${abaAtiva === "ocorrencias"
                                ? "bg-blue-600 text-white"
                                : "text-slate-300 hover:bg-blue-600 hover:text-white"
                            }`}
                    >
                        <TriangleAlert size={21} />
                        Ocorrências
                    </Link>


                    <Link href="/PerfilSetorCen/CentralReboque"
                        
                        className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl font-semibold transition ${abaAtiva === "reboque"
                                ? "bg-blue-600 text-white"
                                : "text-slate-300 hover:bg-blue-600 hover:text-white"
                            }`}
                    >
                        <Wrench size={21} />
                        Reboque
                    </Link>

                    <Link href="/PerfilSetorCen/CentralSetores"
                    
                       
                        className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl font-semibold transition ${abaAtiva === "setores"
                                ? "bg-blue-600 text-white"
                                : "text-slate-300 hover:bg-blue-600 hover:text-white"
                            }`}
                                >
                        <UsersRound size={21} />
                        Setores
                    </Link>
                    

                </nav>


                {/* FRASE */}
                <div className="px-7 pb-8">
                    <div className="border-t border-slate-700 pt-6">
                        <p className="text-xs tracking-[0.28em] leading-6 text-slate-400">
                            JUNTOS
                            <br />
                            EM TODOS
                            <br />
                            OS CAMINHOS
                        </p>
                    </div>
                </div>

            </aside>


            {/* =========================================================
                CONTEÚDO PRINCIPAL
            ========================================================= */}
            {menuAberto && <button aria-label="Fechar menu ao clicar fora" onClick={() => setMenuAberto(false)} className="fixed inset-0 z-40 bg-black/40 lg:hidden"/>}
            <main className="flex-1 min-w-0">

                {/* =====================================================
                    HEADER
                ===================================================== */}
                <CabecalhoPerfil titulo="Central de Atendimento" descricao="Comunicação e acompanhamento de clientes e motoristas." identificacao="Setor Central" menuId="menu-central" menuAberto={menuAberto} alternarMenu={() => setMenuAberto(v => !v)} notificacoesHref="/PerfilSetorCen/CentralSetores" />


                {/* =====================================================
                    ÁREA DA PÁGINA
                ===================================================== */}
                <div className="p-5 lg:p-7">
{erro&&<p role="alert" className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">{erro}</p>}

                    {/* =================================================
                        BANNER
                    ================================================= */}
                    <section
                        className="relative overflow-hidden rounded-2xl text-white min-h-[230px] shadow-sm bg-cover bg-center"
                        style={{
                            backgroundImage: "url('/imagem/central.png')",
                        }}
                    >

                        {/* EFEITO */}
                        <div className="absolute right-0 top-0 w-1/2 h-full bg-blue-500/10" />



                    </section>


                    {/* =================================================
                        INDICADORES
                    ================================================= */}
                    <section className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mt-5">

                        <Indicador
                            icone={<MessageCircle size={22} />}
                            titulo="Mensagens hoje"
                            valor={valor(mensagensHoje)}
                            detalhe=""
                        />

                        <Indicador
                            icone={<UserRound size={22} />}
                            titulo="Clientes atendidos"
                            valor={valor(clientes.data?new Set(clientes.data.filter(c=>["RESPONDIDO","FINALIZADO"].includes(c.status)).map(c=>c.clienteId)).size:undefined)}
                            detalhe=""
                        />

                        <Indicador
                            icone={<Truck size={22} />}
                            titulo="Motoristas atendidos"
                            valor={valor(motoristas.data?new Set(motoristas.data.filter(c=>["RESPONDIDO","FINALIZADO"].includes(c.status)).map(c=>c.motoristaId)).size:undefined)}
                            detalhe=""
                        />

                        <Indicador
                            icone={<TriangleAlert size={22} />}
                            titulo="Ocorrências abertas"
                            valor={valor(ocorrencias.data?.filter(c=>!["RESOLVIDO","RESOLVIDA","FINALIZADO"].includes(c.status)).length)}
                            detalhe=""
                        />

                        <Indicador
                            icone={<Wrench size={22} />}
                            titulo="Reboques solicitados"
                            valor={valor(ocorrencias.data?.filter(c=>c.tipo==="REBOQUE").length)}
                            detalhe=""
                        />

                        <Indicador
                            icone={<UsersRound size={22} />}
                            titulo="Comunicados aos setores"
                            valor={valor(oficios.data?.length)}
                            detalhe=""
                        />

                    </section>


                    {/* =================================================
                        ÁREAS DA CENTRAL
                    ================================================= */}
                    <section className="grid md:grid-cols-2 xl:grid-cols-5 gap-4 mt-5">

                        {/* CLIENTE */}
                        <CardAcesso
                            icone={<UserRound size={35} />}
                            titulo="Cliente" href="/PerfilSetorCen/CentralCliente"
                            descricao="Consulte e responda aos atendimentos dos clientes."
                        />

                        {/* MOTORISTA */}
                        <CardAcesso
                            icone={<Truck size={35} />}
                            titulo="Motorista" href="/PerfilSetorCen/CentralMotorista"
                            descricao="Consulte e responda aos atendimentos dos motoristas."
                        />

                        {/* OCORRÊNCIAS */}
                        <CardAcesso
                            icone={<TriangleAlert size={35} />}
                            titulo="Ocorrências" href="/PerfilSetorCen/CentralOcorrencia"
                            descricao="Acompanhe e registre ocorrências."
                        />

                        {/* REBOQUE */}
                        <CardAcesso
                            icone={<Wrench size={35} />}
                            titulo="Reboque" href="/PerfilSetorCen/CentralReboque"
                            descricao="Receba solicitações e encaminhe ao Operacional."
                        />


                        {/* SETORES */}
                        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">

                            <div className="flex items-center gap-3 mb-4">

                                <div className="w-12 h-12 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center">
                                    <UsersRound size={27} />
                                </div>

                                <div>
                                    <h3 className="font-bold text-lg text-slate-900">
                                        Setores
                                    </h3>

                                    <p className="text-xs text-slate-500">
                                        Comunicação interna
                                    </p>
                                </div>

                            </div>


                            <div className="space-y-2">

                                <Setor
                                    icone={<Building2 size={16} />}
                                    nome="Financeiro"
                                />

                                <Setor
                                    icone={<Settings size={16} />}
                                    nome="Operacional"
                                />

                                <Setor
                                    icone={<ShieldCheck size={16} />}
                                    nome="Administrador"
                                />

                            </div>


                            <Link href="/PerfilSetorCen/CentralSetores" className="mt-4 w-full py-2.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-semibold transition flex items-center justify-center gap-2">
                                Acessar
                                <ChevronRight size={17} />
                            </Link>

                        </div>

                    </section>


                    {/* =================================================
                        PARTE INFERIOR
                    ================================================= */}
                    <section className="grid xl:grid-cols-2 gap-5 mt-5">

                        {/* ÚLTIMAS COMUNICAÇÕES */}
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

                            <div className="px-5 py-4 flex items-center justify-between border-b border-slate-200">

                                <div className="flex items-center gap-2">
                                    <MessageCircle
                                        size={19}
                                        className="text-blue-600"
                                    />

                                    <h3 className="font-bold text-slate-900">
                                        Últimas comunicações
                                    </h3>
                                </div>

                                <Link href="/PerfilSetorCen/CentralSetores" className="text-blue-600 text-sm font-semibold hover:underline">Ver todas</Link>

                            </div>


                            <div className="overflow-x-auto">

                                <table className="w-full text-sm">

                                    <thead className="bg-slate-50 text-slate-600">

                                        <tr>
                                            <th className="text-left px-5 py-3">
                                                Data/Hora
                                            </th>

                                            <th className="text-left px-5 py-3">
                                                Destinatário
                                            </th>

                                            <th className="text-left px-5 py-3">
                                                Assunto
                                            </th>

                                            <th className="text-left px-5 py-3">
                                                Tipo
                                            </th>
                                        </tr>

                                    </thead>


                                    <tbody className="divide-y divide-slate-100">

                                        {oficios.data?.slice(0,4).map(o=><Comunicacao key={o.id} data={dataHora(o.dataEnvio)} destinatario={o.destinatario} assunto={o.assunto} tipo={o.temAnexo?"Documento":"Mensagem"}/>)}
                                        {!oficios.data?.length&&<tr><td colSpan={4} className="px-5 py-4 text-slate-500">{oficios.erro?"Não foi possível carregar as comunicações.":oficios.data?"Nenhuma comunicação registrada.":"Carregando…"}</td></tr>}

                                    </tbody>

                                </table>

                            </div>

                        </div>


                        {/* OCORRÊNCIAS RECENTES */}
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

                            <div className="px-5 py-4 flex items-center justify-between border-b border-slate-200">

                                <div className="flex items-center gap-2">

                                    <TriangleAlert
                                        size={19}
                                        className="text-red-500"
                                    />

                                    <h3 className="font-bold text-slate-900">
                                        Ocorrências recentes
                                    </h3>

                                </div>

                                <Link href="/PerfilSetorCen/CentralOcorrencia" className="text-blue-600 text-sm font-semibold hover:underline">Ver todas</Link>

                            </div>


                            <div className="overflow-x-auto">

                                <table className="w-full text-sm">

                                    <thead className="bg-slate-50 text-slate-600">

                                        <tr>
                                            <th className="text-left px-5 py-3">
                                                #
                                            </th>

                                            <th className="text-left px-5 py-3">
                                                Descrição
                                            </th>

                                            <th className="text-left px-5 py-3">
                                                Status
                                            </th>
                                        </tr>

                                    </thead>


                                    <tbody className="divide-y divide-slate-100">

                                        {ocorrencias.data?.slice(0,4).map(o=><Ocorrencia key={o.id} numero={o.protocolo||String(o.id)} descricao={o.descricaoMotorista} status={o.status}/>)}
                                        {!ocorrencias.data?.length&&<tr><td colSpan={3} className="px-5 py-4 text-slate-500">{ocorrencias.erro?"Não foi possível carregar as ocorrências.":ocorrencias.data?"Nenhuma ocorrência registrada.":"Carregando…"}</td></tr>}

                                    </tbody>

                                </table>

                            </div>

                        </div>

                    </section>


                    {/* =================================================
                        RODAPÉ
                    ================================================= */}
                    <footer className="mt-7 pt-5 border-t border-slate-200 flex flex-col md:flex-row gap-3 md:items-center md:justify-between text-xs text-slate-500">

                        <p>
                            NEXORA Logistics © 2026. Todos os direitos reservados.
                        </p>

                        <p>
                            Segurança • Confiança • Em movimento sempre
                        </p>

                    </footer>

                </div>

            </main>

        </div>
    );
}


/* =============================================================
   COMPONENTE - INDICADOR
============================================================= */

function Indicador({
    icone,
    titulo,
    valor,
    detalhe,
}: {
    icone: React.ReactNode;
    titulo: string;
    valor: string;
    detalhe: string;
}) {

    return (
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">

            <div className="flex items-center gap-3">

                <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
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

            <p className="text-xs text-green-600 font-semibold mt-2">
                {detalhe}
            </p>

        </div>
    );
}


/* =============================================================
   COMPONENTE - CARD DE ACESSO
============================================================= */

function CardAcesso({
    href,
    icone,
    titulo,
    descricao,
}: {
    href: string;
    icone: React.ReactNode;
    titulo: string;
    descricao: string;
}) {

    return (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col items-center text-center">

            <div className="w-16 h-16 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                {icone}
            </div>

            <h3 className="font-bold text-lg text-slate-900 mt-4">
                {titulo}
            </h3>

            <p className="text-sm text-slate-500 mt-2 min-h-[42px]">
                {descricao}
            </p>

            <Link href={href} className="mt-5 w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold transition flex items-center justify-center gap-2">

                Acessar

                <ChevronRight size={17} />

            </Link>

        </div>
    );
}


/* =============================================================
   COMPONENTE - SETOR
============================================================= */

function Setor({
    icone,
    nome,
}: {
    icone: React.ReactNode;
    nome: string;
}) {

    return (
        <Link href={"/PerfilSetorCen/CentralSetores?destino=" + encodeURIComponent(nome.toUpperCase())} className="w-full flex items-center justify-between border border-slate-200 rounded-lg px-3 py-2 hover:bg-slate-50 transition">

            <span className="flex items-center gap-2 text-sm text-slate-700">

                <span className="text-blue-600">
                    {icone}
                </span>

                {nome}

            </span>

            <ChevronRight
                size={15}
                className="text-slate-400"
            />

        </Link>
    );
}


/* =============================================================
   COMPONENTE - COMUNICAÇÃO
============================================================= */

function Comunicacao({
    data,
    destinatario,
    assunto,
    tipo,
}: {
    data: string;
    destinatario: string;
    assunto: string;
    tipo: string;
}) {

    return (
        <tr className="hover:bg-slate-50">

            <td className="px-5 py-3 whitespace-nowrap text-slate-500">
                {data}
            </td>

            <td className="px-5 py-3 text-slate-700">
                {destinatario}
            </td>

            <td className="px-5 py-3 text-slate-700">
                {assunto}
            </td>

            <td className="px-5 py-3">

                <span className="inline-flex items-center gap-1.5 text-slate-600">

                    {tipo === "Documento" ? (
                        <FileText
                            size={16}
                            className="text-green-600"
                        />
                    ) : (
                        <MessageCircle
                            size={16}
                            className="text-blue-600"
                        />
                    )}

                    {tipo}

                </span>

            </td>

        </tr>
    );
}


/* =============================================================
   COMPONENTE - OCORRÊNCIA
============================================================= */

function Ocorrencia({
    numero,
    descricao,
    status,
}: {
    numero: string;
    descricao: string;
    status: string;
}) {

    let estiloStatus = "bg-yellow-100 text-yellow-700";

    if (status === "Aberta") {
        estiloStatus = "bg-red-100 text-red-700";
    }

    if (status === "Resolvida") {
        estiloStatus = "bg-green-100 text-green-700";
    }

    return (
        <tr className="hover:bg-slate-50">

            <td className="px-5 py-3 font-medium text-slate-500">
                {numero}
            </td>

            <td className="px-5 py-3 text-slate-700">
                {descricao}
            </td>

            <td className="px-5 py-3">

                <span
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold ${estiloStatus}`}
                >
                    {status}
                </span>

            </td>

        </tr>
    );
}
