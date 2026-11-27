"use client";
import { CircleDollarSign } from "lucide-react";
import SininhoNotificacoes from "@/Componentes/Interface/SininhoNotificacoes";



import {

    useEffect,

    useState

} from "react";



import Link from "next/link";



import { useRouter } from "next/navigation";



import {

    Home,

    FilePlus2,

    Package,

    MapPin,

    Headphones,

    LogOut,

    ArrowRight,

    CalendarDays,

    Truck,

    Handshake,

    Box,

    MapPinned,

    Headset,

} from "lucide-react";





export default function PerfilCliente() {



    const [nomeUsuario, setNomeUsuario] =

        useState("");



    const router =

        useRouter();





    const [autorizado, setAutorizado] =

        useState(false);





    // ============================================================

    // PROTEÇÃO DO PERFIL CLIENTE

    // ============================================================



    useEffect(() => {let cancelado=false;let limpar:void|(()=>void);queueMicrotask(()=>{if(cancelado)return;limpar=(()=>{



        const token =

            sessionStorage.getItem(

                "token"

            );



        const tipoUsuario =

            sessionStorage.getItem(

                "tipoUsuario"

            );



        const nome =

            sessionStorage.getItem(

                "nomeUsuario"

            );



        setNomeUsuario(

            nome || "Cliente"

        );





        console.log(

            "TOKEN PERFIL CLIENTE:",

            token

        );



        console.log(

            "TIPO PERFIL CLIENTE:",

            tipoUsuario

        );





        /*TEMPORÁRIO - REATIVAR PROTEÇÃO APÓS FINALIZAR O FRONTEND

 if (

     !token ||

     tipoUsuario !== "CLIENTE"

 ) {



     router.replace(

         "/login"

     );



     return;

 }

 */

        setAutorizado(

            true

        );



    })();});return()=>{cancelado=true;limpar?.();};}, [router]);





    // ============================================================

    // SAIR

    // ============================================================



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





    // ============================================================

    // ESPERA A AUTORIZAÇÃO

    // ============================================================



    if (!autorizado) {



        return null;

    }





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





                        {/* ================================================= */}

                        {/* LOGO */}

                        {/* ================================================= */}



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

                                Portal do Cliente

                            </p>



                        </div>





                        {/* ================================================= */}

                        {/* MENU */}

                        {/* ================================================= */}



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





                            <a

                                href="/PerfilCliente/Contratarcliente"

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

                                <FilePlus2 size={24} />

                                Contratação

                            </a>





                            <a

                                href="/PerfilCliente/Pedido"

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

                                <Package size={24} />

                                Pedidos

                            </a>





                            <a

                                href="/PerfilCliente/Rastreamento"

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

                                Rastreamento

                            </a>





                            <a

                                href="/PerfilCliente/Central"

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

                            </a>
<a href="/PerfilCliente/Reembolsos" className="flex items-center gap-4 border-l-4 border-transparent px-7 py-4 text-[17px] transition hover:bg-white/10"><CircleDollarSign size={24}/>Reembolsos</a>
                        </nav>





                        {/* ================================================= */}

                        {/* ÁREA INFERIOR */}

                        {/* ================================================= */}



                        <div className="mt-auto">





                            {/* FOTO */}



                            <div

                                className="

                                    relative

                                    h-[300px]

                                    bg-cover

                                    bg-center

                                "

                                style={{

                                    backgroundImage:

                                        "url('/imagem/cliente.png')",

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





                            {/* FRASE */}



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

                                        Seu mundo

                                        <br />

                                        em movimento.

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





                    {/* ================================================= */}

                    {/* HEADER */}

                    {/* ================================================= */}



                    <header

                        className="

                            flex

                            h-[76px]

                            items-center

                            justify-end

                            gap-5

                            border-b

                            border-slate-200

                            bg-[#F1F3F5]

                            px-9

                        "

                    >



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

                            {nomeUsuario
                                .trim()
                                .split(/\s+/)
                                .filter(Boolean)
                                .slice(0, 2)
                                .map((parte) => parte[0])
                                .join("")
                                .toUpperCase() || "CL"}

                        </div>





                        <div>



                            <p className="text-[15px] font-bold">

                                {nomeUsuario}

                            </p>



                            <p className="text-xs text-slate-500">

                                Cliente

                            </p>



                        </div>





                        <SininhoNotificacoes mensagensHref="/PerfilCliente/Central"/>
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

                                "linear-gradient(90deg, rgba(3,20,38,0.92) 0%, rgba(3,20,38,0.62) 43%, rgba(3,20,38,0.12) 100%), url('/imagem/banner.png')",

                        }}

                    >



                        <div className="max-w-[650px] px-11 py-11">



                            <h2 className="text-[46px] font-bold leading-none">



                                Olá,{" "}



                                <span className="text-orange-500">

                                    {nomeUsuario.split(" ")[0] || "Cliente"}!

                                </span>



                            </h2>





                            <p className="mt-4 text-[22px] font-semibold">

                                É um prazer tê-lo por aqui.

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



                                Na NEXORA, cada entrega conecta

                                novas oportunidades para o seu negócio.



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



                                “Seu próximo destino,

                                a gente leva mais longe.”



                            </div>



                        </div>



                    </section>





                    {/* ================================================= */}

                    {/* CONTEÚDO */}

                    {/* ================================================= */}



                    <section className="p-7">





                        {/* ================================================= */}

                        {/* RESUMO */}

                        {/* ================================================= */}



                        <div

                            className="

                                flex

                                items-center

                                justify-between

                                rounded-xl

                                border

                                border-slate-200

                                bg-white

                                px-6

                                py-5

                                shadow-sm

                            "

                        >



                            <div className="flex items-center gap-4">



                                <div

                                    className="

                                        flex

                                        h-14

                                        w-14

                                        shrink-0

                                        items-center

                                        justify-center

                                        rounded-full

                                        bg-blue-50

                                        text-blue-600

                                    "

                                >

                                    <Truck size={30} />

                                </div>





                                <div>



                                    <h3 className="text-xl font-bold">

                                        Acompanhe seu próximo passo

                                    </h3>



                                    <p className="mt-1 text-sm text-slate-600">

                                        Visualize pedidos, rastreie entregas ou solicite um novo transporte.

                                    </p>



                                </div>



                            </div>





                            <div

                                className="

                                    flex

                                    items-center

                                    gap-3

                                    rounded-lg

                                    bg-slate-50

                                    px-5

                                    py-3

                                "

                            >



                                <CalendarDays

                                    size={24}

                                    className="text-[#10245d]"

                                />



                                <div>



                                    <p className="text-sm font-semibold">

                                        Hoje

                                    </p>



                                    <p className="text-xs text-slate-500">

                                        Bons negócios!

                                    </p>



                                </div>



                            </div>



                        </div>





                        {/* ================================================= */}

                        {/* CARDS */}

                        {/* ================================================= */}



                        <div className="mt-6 grid grid-cols-4 gap-5">





                            {/* CONTRATAÇÃO */}



                            <article

                                id="contratacao"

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



                                <div

                                    className="

                                        flex

                                        h-[125px]

                                        items-center

                                        justify-center

                                        bg-orange-50

                                    "

                                >

                                    <Handshake

                                        size={62}

                                        className="text-orange-500"

                                    />

                                </div>





                                <div className="p-5">



                                    <h3 className="text-[22px] font-bold">

                                        Contratação

                                    </h3>



                                    <p className="mt-2 min-h-[48px] text-sm leading-relaxed text-slate-600">

                                        Solicite um novo transporte de forma rápida e segura.

                                    </p>



                                    <Link href="/PerfilCliente/Contratarcliente">

                                        <button

                                            type="button"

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

                                            Solicitar transporte

                                            <ArrowRight size={18} />

                                        </button>

                                    </Link>

                                </div>



                            </article>





                            {/* PEDIDOS */}



                            <article

                                id="pedidos"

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



                                <div

                                    className="

                                        flex

                                        h-[125px]

                                        items-center

                                        justify-center

                                        bg-amber-50

                                    "

                                >

                                    <Box

                                        size={62}

                                        className="text-orange-500"

                                    />

                                </div>





                                <div className="p-5">



                                    <h3 className="text-[22px] font-bold">

                                        Pedidos

                                    </h3>



                                    <p className="mt-2 min-h-[48px] text-sm leading-relaxed text-slate-600">

                                        Consulte o andamento e os detalhes dos seus pedidos.

                                    </p>



                                    <Link href="/PerfilCliente/Pedido">

                                        <button

                                            type="button"

                                            className="

                                            mt-5

                                            flex

                                            w-full

                                            items-center

                                            justify-between

                                            rounded-lg

                                            bg-orange-50

                                            px-4

                                            py-3

                                            text-sm

                                            font-bold

                                            text-orange-600

                                            transition

                                            hover:bg-orange-100

                                        "

                                        >

                                            Consultar pedidos

                                            <ArrowRight size={18} />

                                        </button>

                                    </Link>

                                </div>



                            </article>





                            {/* RASTREAMENTO */}



                            <article

                                id="rastreamento"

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



                                <div

                                    className="

                                        flex

                                        h-[125px]

                                        items-center

                                        justify-center

                                        bg-emerald-50

                                    "

                                >

                                    <MapPinned

                                        size={62}

                                        className="text-emerald-600"

                                    />

                                </div>





                                <div className="p-5">



                                    <h3 className="text-[22px] font-bold">

                                        Rastreamento

                                    </h3>



                                    <p className="mt-2 min-h-[48px] text-sm leading-relaxed text-slate-600">

                                        Veja a localização e o status atual da sua carga.

                                    </p>



                                    <Link href="/PerfilCliente/Rastreamento">

                                        <button

                                            type="button"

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

                                            Rastrear carga

                                            <ArrowRight size={18} />

                                        </button>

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



                                <div

                                    className="

                                        flex

                                        h-[125px]

                                        items-center

                                        justify-center

                                        bg-violet-50

                                    "

                                >

                                    <Headset

                                        size={62}

                                        className="text-violet-600"

                                    />

                                </div>





                                <div className="p-5">



                                    <h3 className="text-[22px] font-bold">

                                        Central

                                    </h3>



                                    <p className="mt-2 min-h-[48px] text-sm leading-relaxed text-slate-600">

                                        Tire suas dúvidas e fale diretamente com nossa equipe.

                                    </p>



                                    <Link href="/PerfilCliente/Central">

                                        <button

                                            type="button"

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

                                        </button>

                                    </Link>

                                </div>



                            </article>



                        </div>





                        {/* ================================================= */}

                        {/* FRASE INSTITUCIONAL */}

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



                            <div>



                                <p className="text-[16px] font-semibold">

                                    Logística eficiente aproxima empresas, pessoas e oportunidades.

                                </p>



                                <p className="mt-1 text-sm text-slate-500">

                                    NEXORA Logistics

                                </p>



                            </div>





                            <div className="border-r-4 border-orange-500 pr-5 text-right">



                                <p className="text-sm font-bold tracking-wide">

                                    CONFIANÇA

                                </p>



                                <p className="text-sm font-bold tracking-wide">

                                    EM CADA ENTREGA

                                </p>



                            </div>



                        </div>



                    </section>





                    {/* ================================================= */}

                    {/* RODAPÉ */}

                    {/* ================================================= */}



                    <footer

                        className="

                            flex

                            items-center

                            justify-between

                            border-t

                            border-slate-200

                            bg-white

                            px-8

                            py-6

                            text-sm

                            text-slate-500

                        "

                    >



                        <p>

                            © 2026 NEXORA Logistics. Todos os direitos reservados.

                        </p>





                        <div className="flex gap-7">



                            <a href="#" className="hover:text-blue-600">

                                Termos de uso

                            </a>



                            <a href="#" className="hover:text-blue-600">

                                Política de privacidade

                            </a>



                            <a href="#" className="hover:text-blue-600">

                                Contato

                            </a>



                        </div>



                    </footer>



                </main>



            </div>



        </div>

    );

}
