"use client";
import SininhoNotificacoes from "@/Componentes/Interface/SininhoNotificacoes";
import {useConsulta} from "@/lib/useConsulta";



import {

    useEffect,

    useState

} from "react";



import Link from "next/link";



import { useRouter } from "next/navigation";



import {

    Home,

    Truck,

    ClipboardList,

    MapPin,

    Headphones,

    LogOut,

    ArrowRight,

    CalendarDays,

    CheckCircle2,

    ShieldCheck,

    UsersRound,

    Route,

} from "lucide-react";



export default function PerfilMotorista() {
 const viagens=useConsulta<{servicoId:number;status:string;origemCidade:string;origemUf:string;destinoCidade:string;destinoUf:string;dataDesejada:string|null}[]>("/motorista/viagens");
 const atual=viagens.data?.find(v=>["ACEITO","EM_VIAGEM"].includes(v.status));



    const router = useRouter();



        



    

    // =========================================================
    // DADOS DO MOTORISTA LOGADO
    // =========================================================

    const [nomeUsuario, setNomeUsuario] =
        useState("Motorista");


    useEffect(() => {let cancelado=false;let limpar:void|(()=>void);queueMicrotask(()=>{if(cancelado)return;limpar=(()=>{

        const nomeSalvo =
            sessionStorage.getItem(
                "nomeUsuario"
            );

        if (
            nomeSalvo &&
            nomeSalvo.trim()
        ) {

            setNomeUsuario(
                nomeSalvo.trim()
            );
        }

    })();});return()=>{cancelado=true;limpar?.();};}, []);


    const iniciais =
        nomeUsuario
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map(
                (parte) =>
                    parte.charAt(0)
            )
            .join("")
            .toUpperCase();


    const primeiroNome =
        nomeUsuario
            .split(/\s+/)
            .filter(Boolean)[0]
        ?? "Motorista";


/*

    useEffect(() => {



        const token =

            sessionStorage.getItem(

                "token"

            );



        const tipoUsuario =

            sessionStorage.getItem(

                "tipoUsuario"

            );





        if (

            !token ||

            tipoUsuario !== "MOTORISTA"

        ) {



            router.replace(

                "/login"

            );



            return;

        }





        setAutorizado(

            true

        );



    }, [router]);

      */



function sair() {



    sessionStorage.removeItem(

        "token"

    );



    sessionStorage.removeItem(

        "emailUsuario"

    );



    sessionStorage.removeItem(

        "fluxoVerificacao"

    );



    sessionStorage.removeItem(

        "nomeUsuario"

    );



    sessionStorage.removeItem(

        "tipoUsuario"

    );



    router.push(

        "/login"

    );

}

      /*

    if (!autorizado) {



        return null;

    }

      */

    return (



        <div className="min-h-screen bg-slate-100 text-[#10245d]">



            <div className="grid min-h-screen grid-cols-[250px_minmax(0,1fr)]">





                {/* ================================================= */}

                {/* SIDEBAR */}

                {/* ================================================= */}



                <aside

                    className="

                        sticky

                        top-0

                        h-screen

                        overflow-hidden

                        bg-[#062744]

                        text-white

                    "

                >



                    <div className="flex h-full flex-col">





                        {/* LOGO */}



                        <div className="px-7 pt-7">



                            <h1 className="text-[34px] font-bold tracking-wide">

                                NEXORA

                            </h1>



                            <p

                                className="

                                    mt-1

                                    text-[11px]

                                    tracking-[0.42em]

                                    text-slate-300

                                "

                            >

                                LOGISTICS

                            </p>



                            <p className="mt-5 text-[16px] text-slate-200">

                                Portal do Motorista

                            </p>



                        </div>





                        {/* MENU */}



                        <nav className="mt-6">





                            <a

                                href="#inicio"

                                className="

                                    flex

                                    items-center

                                    gap-4

                                    border-l-4

                                    border-orange-500

                                    bg-white/10

                                    px-7

                                    py-4

                                    text-[17px]

                                    font-semibold

                                    transition

                                    hover:bg-white/15

                                "

                            >

                                <Home size={24} />

                                Início

                            </a>





                            <Link

                                href="/PerfilMotorista/servicos"

                                className="

                                    flex

                                    items-center

                                    gap-4

                                    border-l-4

                                    border-transparent

                                    px-7

                                    py-4

                                    text-[17px]

                                    transition

                                    hover:bg-white/10

                                "

                             >

                                <Truck size={24} />

                                Serviços

                            </Link>





                            <Link

                                href="/PerfilMotorista/minhasViagens"

                                className="

                                    flex

                                    items-center

                                    gap-4

                                    border-l-4

                                    border-transparent

                                    px-7

                                    py-4

                                    text-[17px]

                                    transition

                                    hover:bg-white/10

                                "

                            >

                                <ClipboardList size={24} />

                                Minhas Viagens

                            </Link>





                            <Link

                                 href="/PerfilMotorista/rotas"

                                className="

                                    flex

                                    items-center

                                    gap-4

                                    border-l-4

                                    border-transparent

                                    px-7

                                    py-4

                                    text-[17px]

                                    transition

                                    hover:bg-white/10

                                "

                             >

                                <MapPin size={24} />

                                Rotas

                            </Link>





                            <Link

                                 href="/PerfilMotorista/central"

                                className="

                                    flex

                                    items-center

                                    gap-4

                                    border-l-4

                                    border-transparent

                                    px-7

                                    py-4

                                    text-[17px]

                                    transition

                                    hover:bg-white/10

                                "

                             >

                                <Headphones size={24} />

                                Central

                            </Link>



                        </nav>





                        {/* IMAGEM INFERIOR */}



                        <div className="mt-auto">



                            <div

                                className="

                                    relative

                                    h-[300px]

                                    bg-cover

                                    bg-center

                                "

                                style={{

                                    backgroundImage:

                                        "url('/imagem/motorista-header.png')",

                                }}

                            >



                                <div

                                    className="

                                        absolute

                                        inset-0

                                        bg-gradient-to-b

                                        from-[#062744]/10

                                        via-[#062744]/35

                                        to-[#062744]

                                    "

                                >

                                </div>



                            </div>





                            <div className="-mt-28 px-7 pb-8">



                                <div className="relative z-10">



                                    <div className="mb-4 h-[3px] w-14 bg-orange-500">

                                    </div>



                                    <p

                                        className="

                                            text-[18px]

                                            font-medium

                                            leading-relaxed

                                        "

                                    >

                                        Juntos

                                        <br />

                                        levamos mais

                                        <br />

                                        longe.

                                    </p>



                                </div>



                            </div>



                        </div>



                    </div>



                </aside>





                {/* ================================================= */}

                {/* CONTEÚDO PRINCIPAL */}

                {/* ================================================= */}



                <main className="min-w-0">





                    {/* HEADER */}



                    <header

                        className="

                            flex

                            h-[76px]

                            items-center

                            justify-between

                            border-b

                            border-slate-200

                            bg-[#F1F3F5]

                            px-9

                        "

                    >



                        <p className="text-sm font-medium text-slate-600">

                            Segurança hoje. Novos caminhos amanhã.

                        </p>





                        <div className="flex items-center gap-5">



                            <div

                                className="

                                    flex

                                    h-10

                                    w-10

                                    items-center

                                    justify-center

                                    rounded-full

                                    bg-[#17375e]

                                    text-sm

                                    font-bold

                                    text-white

                                "

                            >
                                {iniciais}
                            </div>





                            <div>



                                <p className="text-[15px] font-bold">
                                    {nomeUsuario}
                                </p>



                                <p className="text-xs text-slate-500">

                                    Motorista

                                </p>



                            </div>





                            <SininhoNotificacoes mensagensHref="/PerfilMotorista/central"/>
<button

                                type="button"

                                onClick={sair}

                                className="

                                flex

                                items-center

                                gap-2

                                font-semibold

                                text-slate-700

                                transition

                                hover:text-blue-600

                                               "

                            >

                                <LogOut size={24} />



                                Sair

                            </button>





                        </div>



                    </header>





                    {/* ================================================= */}

                    {/* BANNER PRINCIPAL */}

                    {/* ================================================= */}



                    <section

                        id="inicio"

                        className="

                            relative

                            min-h-[300px]

                            overflow-hidden

                            bg-cover

                            bg-center

                            text-white

                        "

                        style={{

                            backgroundImage:

                                "linear-gradient(90deg, rgba(3,20,38,0.92) 0%, rgba(3,20,38,0.62) 43%, rgba(3,20,38,0.12) 100%), url('/imagem/motorista-header.png')",

                        }}

                    >



                        <div className="max-w-[650px] px-11 py-11">



                            <h2 className="text-[46px] font-bold leading-none">



                                Olá,{" "}



                                <span className="text-orange-500">
                                    {primeiroNome}!
                                </span>



                            </h2>





                            <p className="mt-4 text-[22px] font-semibold">

                                Boa estrada, sempre!

                            </p>





                            <p

                                className="

                                    mt-5

                                    max-w-[520px]

                                    text-[17px]

                                    leading-relaxed

                                    text-slate-100

                                "

                            >



                                Na NEXORA, você faz parte de uma jornada

                                que movimenta o Brasil. Aqui, cada entrega

                                gera oportunidades e constrói o futuro.



                            </p>





                            <div

                                className="

                                    mt-7

                                    max-w-[340px]

                                    border-l-4

                                    border-orange-500

                                    pl-4

                                    text-[16px]

                                    italic

                                    leading-relaxed

                                    text-slate-100

                                "

                            >



                                “Mais que um destino,

                                uma estrada de oportunidades.”



                            </div>



                        </div>



                    </section>





                    {/* ================================================= */}

                    {/* CONTEÚDO */}

                    {/* ================================================= */}



                    <section className="p-7">{viagens.erro&&<p role="alert" className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">{viagens.erro}</p>}





                        {/* RESUMOS */}



                        <div className="grid grid-cols-4 gap-5">





                            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">



                                <div className="flex items-center gap-4">



                                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 text-blue-600">

                                        <Truck size={27} />

                                    </div>



                                    <div>



                                        <p className="text-sm text-slate-500">

                                            Serviço atual

                                        </p>



                                        <p className="text-xl font-bold">

                                            {atual?atual.origemCidade+" → "+atual.destinoCidade:viagens.data?"Sem viagem ativa":"—"}

                                        </p>



                                        <p className="mt-1 text-xs font-semibold text-blue-600">

                                            {atual?.status.replaceAll("_"," ")||"—"}

                                        </p>



                                    </div>



                                </div>



                            </div>





                            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">



                                <div className="flex items-center gap-4">



                                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 text-blue-600">

                                        <CalendarDays size={27} />

                                    </div>



                                    <div>



                                        <p className="text-sm text-slate-500">

                                            Próxima coleta

                                        </p>



                                        <p className="text-xl font-bold">

                                            {atual?.dataDesejada?new Date(atual.dataDesejada+"T12:00:00").toLocaleDateString("pt-BR"):"Não informada"}

                                        </p>



                                        <p className="mt-1 text-xs text-slate-500">

                                            {atual?atual.origemCidade+" - "+atual.origemUf:"—"}

                                        </p>



                                    </div>



                                </div>



                            </div>





                            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">



                                <div className="flex items-center gap-4">



                                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-red-50 text-red-500">

                                        <MapPin size={27} />

                                    </div>



                                    <div>



                                        <p className="text-sm text-slate-500">

                                            Destino

                                        </p>



                                        <p className="text-xl font-bold">

                                            {atual?atual.destinoCidade+" - "+atual.destinoUf:"—"}

                                        </p>



                                        <p className="mt-1 text-xs text-slate-500">

                                            Previsão não informada

                                        </p>



                                    </div>



                                </div>



                            </div>





                            <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-5 shadow-sm">



                                <div className="flex items-center gap-4">



                                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">

                                        <CheckCircle2 size={27} />

                                    </div>



                                    <div>



                                        <p className="text-sm text-slate-500">

                                            Entregas realizadas

                                        </p>



                                        <p className="text-xl font-bold">

                                            {viagens.data?viagens.data.filter(v=>["FINALIZADO","CONCLUIDO","CONCLUIDA"].includes(v.status)).length:"—"}

                                        </p>



                                        <p className="mt-1 text-xs text-slate-500">

                                            Total registrado

                                        </p>



                                    </div>



                                </div>



                            </div>



                        </div>





                        {/* ================================================= */}

                        {/* BLOCOS PRINCIPAIS */}

                        {/* ================================================= */}



                        <div className="mt-6 grid grid-cols-4 gap-5">





                            {/* SERVIÇOS */}



                            <article

                                id="servicos"

                                className="

                                    overflow-hidden

                                    rounded-xl

                                    border

                                    border-slate-200

                                    bg-white

                                    shadow-sm

                                    transition

                                    hover:-translate-y-1

                                    hover:shadow-md

                                "

                            >



                                <div className="flex h-[125px] items-center justify-center bg-orange-50">



                                    <Truck

                                        size={62}

                                        className="text-orange-500"

                                    />



                                </div>





                                <div className="p-5">



                                    <h3 className="text-[22px] font-bold">

                                        Serviços

                                    </h3>



                                    <p className="mt-2 min-h-[48px] text-sm leading-relaxed text-slate-600">

                                        Veja os serviços disponíveis e aceite novos fretes.

                                    </p>





                                    <Link

                                      href="/PerfilMotorista/servicos"



                                        className="

                                            mt-5

                                            flex

                                            w-full

                                            items-center

                                            justify-between

                                            rounded-lg

                                            bg-orange-500

                                            px-4

                                            py-3

                                            text-sm

                                            font-bold

                                            text-white

                                            transition

                                            hover:bg-orange-600

                                        "

                                    >

                                        Ver serviços disponíveis

                                        <ArrowRight size={18} />

                                    </Link>



                                </div>



                            </article>





                            {/* MINHAS VIAGENS */}



                            <article

                                id="viagens"

                                className="

                                    overflow-hidden

                                    rounded-xl

                                    border

                                    border-slate-200

                                    bg-white

                                    shadow-sm

                                    transition

                                    hover:-translate-y-1

                                    hover:shadow-md

                                "

                            >



                                <div className="flex h-[125px] items-center justify-center bg-blue-50">



                                    <ClipboardList

                                        size={62}

                                        className="text-blue-600"

                                    />



                                </div>





                                <div className="p-5">



                                    <h3 className="text-[22px] font-bold">

                                        Minhas Viagens

                                    </h3>



                                    <p className="mt-2 min-h-[48px] text-sm leading-relaxed text-slate-600">

                                        Acompanhe suas viagens, coletas e entregas.

                                    </p>





                                    <Link

                                      href="/PerfilMotorista/minhasViagens"



                                        className="

                                            mt-5

                                            flex

                                            w-full

                                            items-center

                                            justify-between

                                            rounded-lg

                                            bg-blue-50

                                            px-4

                                            py-3

                                            text-sm

                                            font-bold

                                            text-blue-700

                                            transition

                                            hover:bg-blue-100

                                        "

                                    >

                                        Ver minhas viagens

                                        <ArrowRight size={18} />

                                    </Link>



                                </div>



                            </article>





                            {/* ROTAS */}



                            <article

                                id="rotas"

                                className="

                                    overflow-hidden

                                    rounded-xl

                                    border

                                    border-slate-200

                                    bg-white

                                    shadow-sm

                                    transition

                                    hover:-translate-y-1

                                    hover:shadow-md

                                "

                            >



                                <div className="flex h-[125px] items-center justify-center bg-emerald-50">



                                    <Route

                                        size={62}

                                        className="text-emerald-600"

                                    />



                                </div>





                                <div className="p-5">



                                    <h3 className="text-[22px] font-bold">

                                        Rotas

                                    </h3>



                                    <p className="mt-2 min-h-[48px] text-sm leading-relaxed text-slate-600">

                                        Visualize rotas, paradas e pontos de entrega.

                                    </p>





                                    <Link

                                      href="/PerfilMotorista/rotas"



                                        className="

                                            mt-5

                                            flex

                                            w-full

                                            items-center

                                            justify-between

                                            rounded-lg

                                            bg-emerald-50

                                            px-4

                                            py-3

                                            text-sm

                                            font-bold

                                            text-emerald-700

                                            transition

                                            hover:bg-emerald-100

                                        "

                                     >

                                        Ver rotas

                                        <ArrowRight size={18} />

                                    </Link>



                                </div>



                            </article>





                            {/* CENTRAL */}



                            <article

                                id="central"

                                className="

                                    overflow-hidden

                                    rounded-xl

                                    border

                                    border-slate-200

                                    bg-white

                                    shadow-sm

                                    transition

                                    hover:-translate-y-1

                                    hover:shadow-md

                                "

                            >



                                <div className="flex h-[125px] items-center justify-center bg-violet-50">



                                    <Headphones

                                        size={62}

                                        className="text-violet-600"

                                    />



                                </div>





                                <div className="p-5">



                                    <h3 className="text-[22px] font-bold">

                                        Central

                                    </h3>



                                    <p className="mt-2 min-h-[48px] text-sm leading-relaxed text-slate-600">

                                        Fale com a equipe operacional sempre que precisar.

                                    </p>





                                    <Link

                                       href= "/PerfilMotorista/central"



                                        className="

                                            mt-5

                                            flex

                                            w-full

                                            items-center

                                            justify-between

                                            rounded-lg

                                            bg-violet-50

                                            px-4

                                            py-3

                                            text-sm

                                            font-bold

                                            text-violet-700

                                            transition

                                            hover:bg-violet-100

                                        "

                                     >

                                        Abrir atendimento

                                        <ArrowRight size={18} />

                                    </Link>



                                </div>



                            </article>



                        </div>





                        {/* ================================================= */}

                        {/* AVISO */}

                        {/* ================================================= */}



                        <div

                            className="

                                mt-6

                                flex

                                items-center

                                justify-between

                                rounded-xl

                                border

                                border-slate-200

                                bg-white

                                px-7

                                py-5

                                shadow-sm

                            "

                        >



                            <div className="flex items-center gap-4">



                                <ShieldCheck

                                    size={25}

                                    className="text-blue-600"

                                />



                                <p className="text-sm text-slate-600">



                                    Em caso de emergência na estrada,

                                    entre em contato imediatamente com a{" "}



                                    <span className="font-bold text-[#10245d]">

                                        Central.

                                    </span>



                                </p>



                            </div>





                            <div className="flex items-center gap-3">



                                <UsersRound

                                    size={22}

                                    className="text-blue-600"

                                />



                                <p className="font-bold">

                                    Central 24h

                                </p>



                            </div>



                        </div>



                    </section>





                    {/* FOOTER */}



                    <footer

                        className="

                            border-t

                            border-slate-200

                            bg-white

                            px-8

                            py-6

                            text-sm

                            text-slate-500

                        "

                    >

                        © 2026 NEXORA Logistics. Todos os direitos reservados.

                    </footer>



                </main>



            </div>



        </div>

    );

}
