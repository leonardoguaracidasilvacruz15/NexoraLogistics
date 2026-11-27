"use client";

import { useRouter } from "next/navigation";

import Image from "next/image";

import {
  Truck,
  Package,
  MapPin,
  ShieldCheck,
  Camera,
  CircleCheck,
  UserRound,
  Search,
} from "lucide-react";

export default function Main() {
  const router = useRouter();

  // =========================================================
  // SOLICITAR TRANSPORTE
  // =========================================================
  function solicitarTransporte() {
    const token = sessionStorage.getItem("token");

    if (token) {
      router.push("/PerfilCliente/Contratarcliente");
    } else {
      router.push("/login");
    }
  }

  // =========================================================
  // ACOMPANHAR PEDIDO
  // =========================================================
  function acompanharPedido() {
    const token = sessionStorage.getItem("token");

    if (token) {
      router.push("/PerfilCliente/Pedido");
    } else {
      router.push("/login");
    }
  }

  // =========================================================
  // QUERO CONTRATAR TRANSPORTE
  // =========================================================
  function contratarTransporte() {
    const token = sessionStorage.getItem("token");

    if (token) {
      router.push("/PerfilCliente");
    } else {
      router.push("/login");
    }
  }

  // =========================================================
  // QUERO TRABALHAR COMO MOTORISTA
  // =========================================================
  function trabalharComoMotorista() {
    router.push("/cadastromotorista");
  }

  return (
    <main>
      {/* ================================================= */}
      {/* BANNER PRINCIPAL */}
      {/* ================================================= */}

      <section className="relative flex min-h-[520px] items-center overflow-hidden">
        {/* IMAGEM DE FUNDO */}
        <Image
          src="/imagem/banner.png"
          alt="Caminhão NEXORA Logistics"
          fill
          priority
          className="object-cover"
        />

        {/* CAMADA ESCURA SOBRE A IMAGEM */}
        <div className="absolute inset-0 bg-black/45" />

        {/* CONTEÚDO DO BANNER */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-8">
          <h1 className="max-w-2xl text-6xl font-bold leading-tight text-white">
            Logística que
            <span className="block text-blue-500">conecta negócios.</span>
          </h1>

          <p className="mt-5 max-w-xl text-xl leading-8 text-gray-200">
            Transporte seguro, rastreável e eficiente
            <br />
            para impulsionar a sua empresa.
          </p>

          {/* ================================================= */}
          {/* BOTÕES DO BANNER */}
          {/* ================================================= */}

          <div className="mt-8 flex gap-5">
            {/* SOLICITAR TRANSPORTE */}
            <button
              type="button"
              onClick={solicitarTransporte}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-4 font-semibold text-white transition hover:bg-blue-700"
            >
              <Truck size={20} />
              SOLICITAR TRANSPORTE
            </button>

            {/* ACOMPANHAR PEDIDO */}
            <button
              type="button"
              onClick={acompanharPedido}
              className="flex items-center gap-2 rounded-lg border border-white px-6 py-4 font-semibold text-white transition hover:bg-white hover:text-[#03152e]"
            >
              <Search size={20} />
              ACOMPANHAR PEDIDO
            </button>
          </div>

          {/* FIM BOTÕES DO BANNER */}
        </div>

        {/* FIM CONTEÚDO DO BANNER */}
      </section>

      {/* FIM BANNER PRINCIPAL */}

      {/* ================================================= */}
      {/* NOSSOS SERVIÇOS */}
      {/* ================================================= */}

      <section id="servicos" className="bg-white px-8 py-14 text-[#03152e]">
        <h2 className="text-center text-3xl font-bold">NOSSOS SERVIÇOS</h2>

        <div className="mx-auto mt-3 h-1 w-12 bg-blue-500" />

        {/* CARDS */}
        <div className="mx-auto mt-10 grid max-w-7xl grid-cols-4 gap-7">
          {/* TRANSPORTE RODOVIÁRIO */}
          <div className="rounded-xl border border-gray-200 p-8 text-center shadow-sm">
            <Truck className="mx-auto text-blue-600" size={50} />

            <h3 className="mt-5 text-xl font-bold">Transporte rodoviário</h3>

            <p className="mt-4 text-gray-600">
              Soluções completas para cargas fracionadas ou completas em todo o
              país.
            </p>
          </div>

          {/* PEQUENAS E MÉDIAS CARGAS */}
          <div className="rounded-xl border border-gray-200 p-8 text-center shadow-sm">
            <Truck className="mx-auto text-blue-600" size={50} />

            <h3 className="mt-5 text-xl font-bold">Pequenas e médias cargas</h3>

            <p className="mt-4 text-gray-600">
              Ideal para empresas que precisam de agilidade e segurança nas
              entregas.
            </p>
          </div>

          {/* TRANSPORTE EMPRESARIAL */}
          <div className="rounded-xl border border-gray-200 p-8 text-center shadow-sm">
            <Package className="mx-auto text-blue-600" size={50} />

            <h3 className="mt-5 text-xl font-bold">Transporte empresarial</h3>

            <p className="mt-4 text-gray-600">
              Gestão logística personalizada para atender a demanda do seu
              negócio.
            </p>
          </div>

          {/* RASTREAMENTO */}
          <div className="rounded-xl border border-gray-200 p-8 text-center shadow-sm">
            <MapPin className="mx-auto text-blue-600" size={50} />

            <h3 className="mt-5 text-xl font-bold">
              Rastreamento de operações
            </h3>

            <p className="mt-4 text-gray-600">
              Acompanhe sua carga em tempo real com total transparência.
            </p>
          </div>
        </div>

        {/* FIM CARDS */}
      </section>

      {/* FIM NOSSOS SERVIÇOS */}

      {/* ================================================= */}
      {/* COMO FUNCIONA */}
      {/* ================================================= */}

      <section
        id="como-funciona"
        className="bg-white px-8 pb-16 text-[#03152e]"
      >
        <h2 className="text-center text-3xl font-bold">COMO FUNCIONA</h2>

        <div className="mx-auto mt-3 h-1 w-12 bg-blue-500" />

        <div className="mx-auto mt-10 grid max-w-7xl grid-cols-5 gap-8 text-center">
          {/* ETAPA 1 */}
          <div>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-xl font-bold text-white">
              1
            </div>

            <h3 className="mt-4 text-lg font-bold">Solicite</h3>

            <p className="mt-2 text-gray-600">
              Preencha os dados da sua carga e origem destino.
            </p>
          </div>

          {/* ETAPA 2 */}
          <div>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-xl font-bold text-white">
              2
            </div>

            <h3 className="mt-4 text-lg font-bold">Receba o orçamento</h3>

            <p className="mt-2 text-gray-600">
              Enviamos a melhor opção de transporte para você.
            </p>
          </div>

          {/* ETAPA 3 */}
          <div>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-xl font-bold text-white">
              3
            </div>

            <h3 className="mt-4 text-lg font-bold">Confirme e pague</h3>

            <p className="mt-2 text-gray-600">
              Confirme o serviço e realize o pagamento de forma segura.
            </p>
          </div>

          {/* ETAPA 4 */}
          <div>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-xl font-bold text-white">
              4
            </div>

            <h3 className="mt-4 text-lg font-bold">Acompanhe</h3>

            <p className="mt-2 text-gray-600">
              Acompanhe sua carga em tempo real com rastreamento.
            </p>
          </div>

          {/* ETAPA 5 */}
          <div>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-xl font-bold text-white">
              5
            </div>

            <h3 className="mt-4 text-lg font-bold">Receba</h3>

            <p className="mt-2 text-gray-600">
              Confirmação digital da entrega com total segurança.
            </p>
          </div>
        </div>
      </section>

      {/* FIM COMO FUNCIONA */}

      {/* ================================================= */}
      {/* SEGURANÇA NEXORA */}
      {/* ================================================= */}

      <section className="bg-[#03152e] px-8 py-12 text-white">
        <h2 className="text-center text-3xl font-bold">SEGURANÇA NEXORA</h2>

        <div className="mx-auto mt-3 h-1 w-12 bg-blue-500" />

        <div className="mx-auto mt-10 grid max-w-7xl grid-cols-4 gap-8">
          {/* MOTORISTAS VERIFICADOS */}
          <div className="flex items-center gap-5">
            <ShieldCheck className="text-blue-500" size={52} />

            <div>
              <h3 className="text-lg font-bold">Motoristas verificados</h3>

              <p className="mt-1 text-sm text-gray-300">
                Processo rigoroso de seleção e verificação.
              </p>
            </div>
          </div>

          {/* FOTO DA COLETA */}
          <div className="flex items-center gap-5">
            <Camera className="text-blue-500" size={52} />

            <div>
              <h3 className="text-lg font-bold">Receba da coleta</h3>

              <p className="mt-1 text-sm text-gray-300">
                Foto da carga no momento da coleta.
              </p>
            </div>
          </div>

          {/* RASTREAMENTO */}
          <div className="flex items-center gap-5">
            <MapPin className="text-blue-500" size={52} />

            <div>
              <h3 className="text-lg font-bold">Rastreamento em tempo real</h3>

              <p className="mt-1 text-sm text-gray-300">
                Monitoramento da rota durante todo o transporte.
              </p>
            </div>
          </div>

          {/* CONFIRMAÇÃO */}
          <div className="flex items-center gap-5">
            <CircleCheck className="text-blue-500" size={52} />

            <div>
              <h3 className="text-lg font-bold">
                Confirmação digital da entrega
              </h3>

              <p className="mt-1 text-sm text-gray-300">
                Código de entrega e prova de entrega segura.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FIM SEGURANÇA NEXORA */}

      {/* ================================================= */}
      {/* SOBRE A NEXORA */}
      {/* ================================================= */}

      <section id="sobre" className="bg-gray-50 px-8 py-14 text-[#03152e]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-16">
          {/* SOBRE */}
          <div>
            <h2 className="text-3xl font-bold">SOBRE A NEXORA</h2>

            <div className="mt-3 h-1 w-12 bg-blue-500" />

            <p className="mt-6 leading-7 text-gray-700">
              A NEXORA Logistics é uma empresa especializada em soluções
              logísticas para negócios. Com tecnologia, segurança e agilidade,
              garantimos que sua carga chegue ao destino com eficiência e
              tranquilidade.
            </p>
          </div>

          {/* FIM SOBRE */}

          {/* QUEM É VOCÊ */}
          <div className="rounded-xl bg-white p-8 shadow-md">
            <h2 className="text-center text-xl font-bold">QUEM É VOCÊ?</h2>

            <div className="mt-6 flex flex-col gap-4">
              {/* CADASTRO CLIENTE */}
              <button
                type="button"
                onClick={contratarTransporte}
                className="flex items-center justify-center gap-3 rounded-lg bg-blue-600 px-6 py-4 font-semibold text-white transition hover:bg-blue-700"
              >
                <UserRound size={22} />
                Quero contratar transporte
              </button>

              {/* CADASTRO MOTORISTA */}
              <button
                type="button"
                onClick={trabalharComoMotorista}
                className="flex items-center justify-center gap-3 rounded-lg border border-blue-600 px-6 py-4 font-semibold text-blue-600 transition hover:bg-blue-50"
              >
                <Truck size={22} />
                Quero trabalhar como motorista
              </button>
            </div>
          </div>

          {/* FIM QUEM É VOCÊ */}
        </div>
      </section>

      {/* FIM SOBRE A NEXORA */}
    </main>
  );
}
