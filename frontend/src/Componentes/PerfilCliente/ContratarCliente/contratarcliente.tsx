"use client";
import { mensagemApi } from "@/lib/api";

import { apiUrl } from "@/lib/api";
import { useState } from "react";
import Link from "next/link";

import Cep, { DadosEndereco } from "@/Componentes/Cep/cep";

export default function ContratarCliente() {
  /* ================================================= */
  /* ESTADOS DO RESUMO */
  /* ================================================= */

  const [origem, setOrigem] = useState<DadosEndereco | null>(null);

  const [destino, setDestino] = useState<DadosEndereco | null>(null);

  const [tipoCarga, setTipoCarga] = useState("");

  const [pesoTotal, setPesoTotal] = useState("");

  const [quantidadeVolumes, setQuantidadeVolumes] = useState("");

  const [dataDesejada, setDataDesejada] = useState("");

  const [descricaoCarga, setDescricaoCarga] = useState("");

  const [comprimento, setComprimento] = useState("");

  const [largura, setLargura] = useState("");

  const [altura, setAltura] = useState("");

  const [periodoPreferencial, setPeriodoPreferencial] = useState("");

  const [observacoes, setObservacoes] = useState("");

  const [popupSucesso, setPopupSucesso] = useState(false);

  async function solicitarContratacao() {
    if (
      !origem ||
      !destino ||
      !tipoCarga ||
      !descricaoCarga ||
      !pesoTotal ||
      !quantidadeVolumes ||
      !dataDesejada
    ) {
      alert("Preencha todos os campos obrigatórios.");
      return;
    }

    const token = sessionStorage.getItem("token");

    if (!token) {
      alert("Sessão não encontrada. Faça login novamente.");
      return;
    }

    const dados = {
      // ORIGEM
      origemCep: origem.cep,
      origemLogradouro: origem.rua,
      origemNumero: origem.numero,
      origemComplemento: origem.complemento || null,
      origemBairro: origem.bairro,
      origemCidade: origem.cidade,
      origemUf: origem.estado,

      // DESTINO
      destinoCep: destino.cep,
      destinoLogradouro: destino.rua,
      destinoNumero: destino.numero,
      destinoComplemento: destino.complemento || null,
      destinoBairro: destino.bairro,
      destinoCidade: destino.cidade,
      destinoUf: destino.estado,

      // CARGA
      tipoCarga,
      descricaoCarga,
      pesoTotal: Number(pesoTotal),
      quantidadeVolumes: Number(quantidadeVolumes),

      comprimento: comprimento ? Number(comprimento) : null,

      largura: largura ? Number(largura) : null,

      altura: altura ? Number(altura) : null,

      // TRANSPORTE
      dataDesejada,
      periodoPreferencial: periodoPreferencial || null,
      observacoes: observacoes || null,
    };

    try {
      const response = await fetch(apiUrl("/api/cliente/contratacoes"), {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },

        body: JSON.stringify(dados),
      });

      if (!response.ok) {
        const erro = await mensagemApi(response);

        console.error("Erro ao criar contratação:", response.status, erro);

        alert("Não foi possível enviar a solicitação.");
        return;
      }

      const resultado = await response.json();

      console.log("CONTRATAÇÃO CRIADA:", resultado);

      setPopupSucesso(true);
    } catch (erro) {
      console.error("Erro de comunicação com o backend:", erro);

      alert("Erro ao conectar com o servidor.");
    }
  }

  return (
    <div
      className="
                min-h-screen
                bg-slate-100
                px-6
                py-8
                text-[#10245d]
            "
    >
      <main
        className="
                    mx-auto
                    w-full
                    max-w-[1450px]
                "
      >
        {/* ================================================= */}
        {/* CABEÇALHO */}
        {/* ================================================= */}

        <div
          className="
                        mb-6
                        flex
                        items-start
                        justify-between
                        gap-4
                    "
        >
          <div>
            <h1
              className="
                                text-3xl
                                font-bold
                            "
            >
              Nova Contratação
            </h1>

            <p
              className="
                                mt-1
                                text-sm
                                text-slate-500
                            "
            >
              Preencha os dados abaixo para solicitar um transporte. É rápido,
              seguro e sem compromisso.
            </p>
          </div>

          <Link
            href="/PerfilCliente"
            className="
                            rounded-lg
                            border
                            border-slate-300
                            bg-white
                            px-5
                            py-2
                            text-sm
                            font-semibold
                            shadow-sm
                            hover:bg-slate-50
                        "
          >
            ← Voltar
          </Link>
        </div>

        {/* ================================================= */}
        {/* GRID PRINCIPAL */}
        {/* ================================================= */}

        <div
          className="
                        grid
                        grid-cols-1
                        gap-6
                        xl:grid-cols-[minmax(0,1fr)_360px]
                    "
        >
          {/* ================================================= */}
          {/* LADO ESQUERDO */}
          {/* ================================================= */}

          <div className="space-y-5">
            {/* ================================================= */}
            {/* 1 - ORIGEM */}
            {/* ================================================= */}

            <section
              className="
                                rounded-xl
                                bg-white
                                p-6
                                shadow-sm
                            "
            >
              <div
                className="
                                    mb-5
                                    flex
                                    items-start
                                    gap-3
                                "
              >
                <div
                  className="
                                        flex
                                        h-9
                                        w-9
                                        shrink-0
                                        items-center
                                        justify-center
                                        rounded-full
                                        bg-orange-500
                                        font-bold
                                        text-white
                                    "
                >
                  1
                </div>

                <div>
                  <h2 className="text-lg font-bold">Origem (Coleta)</h2>

                  <p className="text-sm text-slate-500">
                    Informe o endereço onde a carga será coletada.
                  </p>
                </div>
              </div>

              <Cep
                titulo=""
                onEnderecoChange={(endereco) => {
                  setOrigem(endereco);
                }}
              />
            </section>

            {/* ================================================= */}
            {/* 2 - DESTINO */}
            {/* ================================================= */}

            <section
              className="
                                rounded-xl
                                bg-white
                                p-6
                                shadow-sm
                            "
            >
              <div
                className="
                                    mb-5
                                    flex
                                    items-start
                                    gap-3
                                "
              >
                <div
                  className="
                                        flex
                                        h-9
                                        w-9
                                        shrink-0
                                        items-center
                                        justify-center
                                        rounded-full
                                        bg-orange-500
                                        font-bold
                                        text-white
                                    "
                >
                  2
                </div>

                <div>
                  <h2 className="text-lg font-bold">Destino (Entrega)</h2>

                  <p className="text-sm text-slate-500">
                    Informe o endereço onde a carga será entregue.
                  </p>
                </div>
              </div>

              <Cep
                titulo=""
                onEnderecoChange={(endereco) => {
                  setDestino(endereco);
                }}
              />
            </section>

            {/* ================================================= */}
            {/* 3 - DADOS DA CARGA */}
            {/* ================================================= */}

            <section
              className="
                                rounded-xl
                                bg-white
                                p-6
                                shadow-sm
                            "
            >
              <div
                className="
                                    mb-5
                                    flex
                                    items-start
                                    gap-3
                                "
              >
                <div
                  className="
                                        flex
                                        h-9
                                        w-9
                                        shrink-0
                                        items-center
                                        justify-center
                                        rounded-full
                                        bg-orange-500
                                        font-bold
                                        text-white
                                    "
                >
                  3
                </div>

                <div>
                  <h2 className="text-lg font-bold">Dados da Carga</h2>

                  <p className="text-sm text-slate-500">
                    Informe as características da carga.
                  </p>
                </div>
              </div>

              {/* TIPO + DESCRIÇÃO */}

              <div
                className="
                                    grid
                                    grid-cols-1
                                    gap-4
                                    lg:grid-cols-[280px_minmax(0,1fr)]
                                "
              >
                <div>
                  <label
                    className="
                                            mb-2
                                            block
                                            text-sm
                                            font-semibold
                                        "
                  >
                    Tipo de carga
                    <span className="text-red-500"> *</span>
                  </label>

                  <select
                    value={tipoCarga}
                    onChange={(e) => setTipoCarga(e.target.value)}
                    className="
                                            w-full
                                            rounded-lg
                                            border
                                            border-slate-300
                                            bg-white
                                            px-4
                                            py-3
                                            outline-none
                                            focus:border-blue-500
                                        "
                  >
                    <option value="" disabled>
                      Selecione o tipo
                    </option>

                    <option value="GERAL">Carga geral</option>

                    <option value="FRAGIL">Carga frágil</option>

                    <option value="PERECIVEL">Carga perecível</option>

                    <option value="REFRIGERADA">Carga refrigerada</option>

                    <option value="PERIGOSA">Carga perigosa</option>

                    <option value="OUTRA">Outra</option>
                  </select>
                </div>

                <div>
                  <label
                    className="
                                            mb-2
                                            block
                                            text-sm
                                            font-semibold
                                        "
                  >
                    Descrição da carga
                    <span className="text-red-500"> *</span>
                  </label>

                  <input
                    type="text"
                    value={descricaoCarga}
                    onChange={(e) => setDescricaoCarga(e.target.value)}
                    placeholder="Ex.: Peças automotivas, máquinas, alimentos..."
                    className="
                                            w-full
                                            rounded-lg
                                            border
                                            border-slate-300
                                            px-4
                                            py-3
                                            outline-none
                                            focus:border-blue-500
                                        "
                  />
                </div>
              </div>

              {/* PESO + VOLUMES + DIMENSÕES */}

              <div
                className="
                                    mt-4
                                    grid
                                    grid-cols-1
                                    gap-4
                                    md:grid-cols-2
                                    xl:grid-cols-[180px_180px_1fr]
                                "
              >
                <div>
                  <label
                    className="
                                            mb-2
                                            block
                                            text-sm
                                            font-semibold
                                        "
                  >
                    Peso total (kg)
                    <span className="text-red-500"> *</span>
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Ex.: 1000"
                    value={pesoTotal}
                    onChange={(e) => setPesoTotal(e.target.value)}
                    className="
                                            w-full
                                            rounded-lg
                                            border
                                            border-slate-300
                                            px-4
                                            py-3
                                            outline-none
                                            focus:border-blue-500
                                        "
                  />
                </div>

                <div>
                  <label
                    className="
                                            mb-2
                                            block
                                            text-sm
                                            font-semibold
                                        "
                  >
                    Quantidade de volumes
                    <span className="text-red-500"> *</span>
                  </label>

                  <input
                    type="number"
                    min="1"
                    placeholder="Ex.: 10"
                    value={quantidadeVolumes}
                    onChange={(e) => setQuantidadeVolumes(e.target.value)}
                    className="
                                            w-full
                                            rounded-lg
                                            border
                                            border-slate-300
                                            px-4
                                            py-3
                                            outline-none
                                            focus:border-blue-500
                                        "
                  />
                </div>

                <div>
                  <label
                    className="
                                            mb-2
                                            block
                                            text-sm
                                            font-semibold
                                        "
                  >
                    Dimensões
                    <span
                      className="
                                                ml-1
                                                font-normal
                                                text-slate-400
                                            "
                    >
                      (opcional)
                    </span>
                  </label>

                  <div
                    className="
                                            grid
                                            grid-cols-3
                                            gap-2
                                        "
                  >
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={comprimento}
                      onChange={(e) => setComprimento(e.target.value)}
                      placeholder="Comprimento"
                      className="
                                                min-w-0
                                                rounded-lg
                                                border
                                                border-slate-300
                                                px-3
                                                py-3
                                                outline-none
                                                focus:border-blue-500
                                            "
                    />

                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={largura}
                      onChange={(e) => setLargura(e.target.value)}
                      placeholder="Largura"
                      className="
                                                min-w-0
                                                rounded-lg
                                                border
                                                border-slate-300
                                                px-3
                                                py-3
                                                outline-none
                                                focus:border-blue-500
                                            "
                    />

                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={altura}
                      onChange={(e) => setAltura(e.target.value)}
                      placeholder="Altura"
                      className="
                                                min-w-0
                                                rounded-lg
                                                border
                                                border-slate-300
                                                px-3
                                                py-3
                                                outline-none
                                                focus:border-blue-500
                                            "
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* ================================================= */}
            {/* 4 - DADOS DO TRANSPORTE */}
            {/* ================================================= */}

            <section
              className="
                                rounded-xl
                                bg-white
                                p-6
                                shadow-sm
                            "
            >
              <div
                className="
                                    mb-5
                                    flex
                                    items-start
                                    gap-3
                                "
              >
                <div
                  className="
                                        flex
                                        h-9
                                        w-9
                                        shrink-0
                                        items-center
                                        justify-center
                                        rounded-full
                                        bg-orange-500
                                        font-bold
                                        text-white
                                    "
                >
                  4
                </div>

                <div>
                  <h2 className="text-lg font-bold">Dados do Transporte</h2>

                  <p className="text-sm text-slate-500">
                    Informe a data e informações adicionais.
                  </p>
                </div>
              </div>

              <div
                className="
                                    grid
                                    grid-cols-1
                                    gap-4
                                    lg:grid-cols-[220px_220px_1fr]
                                "
              >
                <div>
                  <label
                    className="
                                            mb-2
                                            block
                                            text-sm
                                            font-semibold
                                        "
                  >
                    Data desejada para coleta
                    <span className="text-red-500"> *</span>
                  </label>

                  <input
                    type="date"
                    value={dataDesejada}
                    onChange={(e) => setDataDesejada(e.target.value)}
                    className="
                                            w-full
                                            rounded-lg
                                            border
                                            border-slate-300
                                            px-4
                                            py-3
                                            outline-none
                                            focus:border-blue-500
                                        "
                  />
                </div>

                <div>
                  <label
                    className="
                                            mb-2
                                            block
                                            text-sm
                                            font-semibold
                                        "
                  >
                    Período preferencial
                  </label>

                  <select
                    value={periodoPreferencial}
                    onChange={(e) => setPeriodoPreferencial(e.target.value)}
                    className="
                                            w-full
                                            rounded-lg
                                            border
                                            border-slate-300
                                            bg-white
                                            px-4
                                            py-3
                                            outline-none
                                            focus:border-blue-500
                                        "
                  >
                    <option value="">Selecione</option>

                    <option value="MANHA">Manhã</option>

                    <option value="TARDE">Tarde</option>

                    <option value="NOITE">Noite</option>
                  </select>
                </div>

                <div>
                  <label
                    className="
                                            mb-2
                                            block
                                            text-sm
                                            font-semibold
                                        "
                  >
                    Observações
                    <span
                      className="
                                                ml-1
                                                font-normal
                                                text-slate-400
                                            "
                    >
                      (opcional)
                    </span>
                  </label>

                  <textarea
                    rows={2}
                    maxLength={500}
                    value={observacoes}
                    onChange={(e) => setObservacoes(e.target.value)}
                    placeholder="Ex.: Horário de funcionamento, instruções de acesso, necessidade de equipamentos..."
                    className="
                                            w-full
                                            resize-none
                                            rounded-lg
                                            border
                                            border-slate-300
                                            px-4
                                            py-3
                                            outline-none
                                            focus:border-blue-500
                                        "
                  />
                </div>
              </div>
            </section>

            {/* ================================================= */}
            {/* BOTÃO */}
            {/* ================================================= */}

            <button
              type="button"
              onClick={solicitarContratacao}
              className="
        flex
        w-full
        items-center
        justify-center
        gap-3
        rounded-xl
        bg-orange-500
        px-6
        py-4
        text-base
        font-bold
        text-white
        shadow-sm
        transition
        hover:bg-orange-600
    "
            >
              <span>➤</span>
              Solicitar orçamento
              <span>→</span>
            </button>

            <p
              className="
                                text-center
                                text-xs
                                text-slate-500
                            "
            >
              Ao enviar sua solicitação, nossa equipe analisará os dados e
              retornará em breve.
            </p>
          </div>

          {/* ================================================= */}
          {/* LADO DIREITO */}
          {/* ================================================= */}

          <aside
            className="
                            space-y-5
                            xl:sticky
                            xl:top-6
                            xl:self-start
                        "
          >
            {/* ================================================= */}
            {/* RESUMO */}
            {/* ================================================= */}

            <section
              className="
                                rounded-xl
                                bg-white
                                p-6
                                shadow-sm
                            "
            >
              <h2
                className="
                                    mb-6
                                    text-xl
                                    font-bold
                                "
              >
                📋 Resumo da Solicitação
              </h2>

              {/* ================================================= */}
              {/* ORIGEM */}
              {/* ================================================= */}

              <div
                className="
                                    border-b
                                    border-slate-200
                                    pb-5
                                "
              >
                <h3 className="font-bold">📍 Origem (Coleta)</h3>

                {origem?.cep ? (
                  <div
                    className="
                                                mt-3
                                                space-y-1
                                                text-sm
                                                text-slate-500
                                            "
                  >
                    <p>
                      <span className="font-semibold text-[#10245d]">CEP:</span>{" "}
                      {origem.cep}
                    </p>

                    {origem.rua && (
                      <p>
                        <span className="font-semibold text-[#10245d]">
                          Rua:
                        </span>{" "}
                        {origem.rua}
                      </p>
                    )}

                    {origem.numero && (
                      <p>
                        <span className="font-semibold text-[#10245d]">
                          Número:
                        </span>{" "}
                        {origem.numero}
                      </p>
                    )}

                    {origem.complemento && (
                      <p>
                        <span className="font-semibold text-[#10245d]">
                          Complemento:
                        </span>{" "}
                        {origem.complemento}
                      </p>
                    )}

                    {origem.bairro && (
                      <p>
                        <span className="font-semibold text-[#10245d]">
                          Bairro:
                        </span>{" "}
                        {origem.bairro}
                      </p>
                    )}

                    {origem.cidade && (
                      <p>
                        <span className="font-semibold text-[#10245d]">
                          Cidade:
                        </span>{" "}
                        {origem.cidade}
                      </p>
                    )}

                    {origem.estado && (
                      <p>
                        <span className="font-semibold text-[#10245d]">
                          Estado:
                        </span>{" "}
                        {origem.estado}
                      </p>
                    )}
                  </div>
                ) : (
                  <p
                    className="
                                                mt-2
                                                text-sm
                                                text-slate-500
                                            "
                  >
                    Endereço ainda não informado
                  </p>
                )}
              </div>

              {/* ================================================= */}
              {/* DESTINO */}
              {/* ================================================= */}

              <div
                className="
                                    border-b
                                    border-slate-200
                                    py-5
                                "
              >
                <h3 className="font-bold">📍 Destino (Entrega)</h3>

                {destino?.cep ? (
                  <div
                    className="
                                                mt-3
                                                space-y-1
                                                text-sm
                                                text-slate-500
                                            "
                  >
                    <p>
                      <span className="font-semibold text-[#10245d]">CEP:</span>{" "}
                      {destino.cep}
                    </p>

                    {destino.rua && (
                      <p>
                        <span className="font-semibold text-[#10245d]">
                          Rua:
                        </span>{" "}
                        {destino.rua}
                      </p>
                    )}

                    {destino.numero && (
                      <p>
                        <span className="font-semibold text-[#10245d]">
                          Número:
                        </span>{" "}
                        {destino.numero}
                      </p>
                    )}

                    {destino.complemento && (
                      <p>
                        <span className="font-semibold text-[#10245d]">
                          Complemento:
                        </span>{" "}
                        {destino.complemento}
                      </p>
                    )}

                    {destino.bairro && (
                      <p>
                        <span className="font-semibold text-[#10245d]">
                          Bairro:
                        </span>{" "}
                        {destino.bairro}
                      </p>
                    )}

                    {destino.cidade && (
                      <p>
                        <span className="font-semibold text-[#10245d]">
                          Cidade:
                        </span>{" "}
                        {destino.cidade}
                      </p>
                    )}

                    {destino.estado && (
                      <p>
                        <span className="font-semibold text-[#10245d]">
                          Estado:
                        </span>{" "}
                        {destino.estado}
                      </p>
                    )}
                  </div>
                ) : (
                  <p
                    className="
                                                mt-2
                                                text-sm
                                                text-slate-500
                                            "
                  >
                    Endereço ainda não informado
                  </p>
                )}
              </div>

              {/* ================================================= */}
              {/* CARGA */}
              {/* ================================================= */}

              <div
                className="
                                    border-b
                                    border-slate-200
                                    py-5
                                "
              >
                <h3 className="font-bold">◇ Tipo de carga</h3>

                <p
                  className="
                                        mt-2
                                        text-sm
                                        text-slate-500
                                    "
                >
                  {tipoCarga === "GERAL" && "Carga geral"}

                  {tipoCarga === "FRAGIL" && "Carga frágil"}

                  {tipoCarga === "PERECIVEL" && "Carga perecível"}

                  {tipoCarga === "REFRIGERADA" && "Carga refrigerada"}

                  {tipoCarga === "PERIGOSA" && "Carga perigosa"}

                  {tipoCarga === "OUTRA" && "Outra"}

                  {!tipoCarga && "Não informado"}
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  <span className="font-semibold text-[#10245d]">
                    Descrição:
                  </span>{" "}
                  {descricaoCarga || "Não informado"}
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  <span className="font-semibold text-[#10245d]">
                    Dimensões:
                  </span>{" "}
                  {comprimento || largura || altura
                    ? `${comprimento || "-"} × ${largura || "-"} × ${altura || "-"}`
                    : "Não informado"}
                </p>
              </div>

              {/* ================================================= */}
              {/* PESO */}
              {/* ================================================= */}

              <div
                className="
                                    border-b
                                    border-slate-200
                                    py-5
                                "
              >
                <h3 className="font-bold">⚖ Peso total</h3>

                <p
                  className="
                                        mt-2
                                        text-sm
                                        text-slate-500
                                    "
                >
                  {pesoTotal ? `${pesoTotal} kg` : "Não informado"}
                </p>
              </div>

              {/* ================================================= */}
              {/* VOLUMES */}
              {/* ================================================= */}

              <div
                className="
                                    border-b
                                    border-slate-200
                                    py-5
                                "
              >
                <h3 className="font-bold">▦ Quantidade de volumes</h3>

                <p
                  className="
                                        mt-2
                                        text-sm
                                        text-slate-500
                                    "
                >
                  {quantidadeVolumes || "Não informado"}
                </p>
              </div>

              {/* ================================================= */}
              {/* DATA */}
              {/* ================================================= */}

              <div className="pt-5">
                <h3 className="font-bold">📅 Data desejada</h3>

                <p
                  className="
                                        mt-2
                                        text-sm
                                        text-slate-500
                                    "
                >
                  {dataDesejada
                    ? dataDesejada.split("-").reverse().join("/")
                    : "Não informado"}
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  <span className="font-semibold text-[#10245d]">Período:</span>{" "}
                  {periodoPreferencial === "MANHA"
                    ? "Manhã"
                    : periodoPreferencial === "TARDE"
                      ? "Tarde"
                      : periodoPreferencial === "NOITE"
                        ? "Noite"
                        : "Não informado"}
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  <span className="font-semibold text-[#10245d]">
                    Observações:
                  </span>{" "}
                  {observacoes || "Não informado"}
                </p>
              </div>
            </section>

            {/* ================================================= */}
            {/* INFORMAÇÕES IMPORTANTES */}
            {/* ================================================= */}

            <section
              className="
                                rounded-xl
                                bg-white
                                p-6
                                shadow-sm
                            "
            >
              <h2
                className="
                                    mb-4
                                    text-lg
                                    font-bold
                                "
              >
                ℹ Informações Importantes
              </h2>

              <div
                className="
                                    space-y-3
                                    text-sm
                                    text-slate-600
                                "
              >
                <p>✓ A solicitação não garante contratação imediata.</p>

                <p>✓ Nossa equipe analisará os dados e entrará em contato.</p>

                <p>✓ Você poderá acompanhar o status em Pedidos.</p>

                <p>✓ Em caso de dúvidas, fale com a nossa Central.</p>
              </div>
            </section>

            {/* ================================================= */}
            {/* AJUDA */}
            {/* ================================================= */}

            <section
              className="
                                rounded-xl
                                bg-white
                                p-6
                                shadow-sm
                            "
            >
              <h2 className="font-bold">🎧 Precisa de ajuda?</h2>

              <p
                className="
                                    mt-1
                                    text-sm
                                    text-slate-500
                                "
              >
                Nossa central está disponível.
              </p>

              <Link
                href="/PerfilCliente/Central"
                className="
                                    mt-4
                                    block
                                    w-full
                                    rounded-lg
                                    border
                                    border-blue-500
                                    px-4
                                    py-3
                                    text-center
                                    text-sm
                                    font-semibold
                                    text-blue-600
                                    hover:bg-blue-50
                                "
              >
                Abrir atendimento →
              </Link>
            </section>
          </aside>
        </div>
      </main>
      {/* ================================================= */}
      {/* POPUP - CONTRATAÇÃO ENVIADA */}
      {/* ================================================= */}

      {popupSucesso && (
        <div
          className="
                fixed
                inset-0
                z-50
                flex
                items-center
                justify-center
                bg-black/50
                px-4
                backdrop-blur-[2px]
            "
        >
          <div
            className="
                    relative
                    w-full
                    max-w-[520px]
                    overflow-hidden
                    rounded-2xl
                    bg-white
                    shadow-2xl
                "
          >
            {/* FAIXA SUPERIOR */}

            <div
              className="
                        h-2
                        w-full
                        bg-orange-500
                    "
            />

            {/* CONTEÚDO */}

            <div
              className="
                        px-8
                        pb-8
                        pt-9
                        text-center
                    "
            >
              {/* ÍCONE */}

              <div
                className="
                            mx-auto
                            flex
                            h-20
                            w-20
                            items-center
                            justify-center
                            rounded-full
                            bg-green-100
                        "
              >
                <div
                  className="
                                flex
                                h-14
                                w-14
                                items-center
                                justify-center
                                rounded-full
                                bg-green-500
                                text-3xl
                                font-bold
                                text-white
                            "
                >
                  ✓
                </div>
              </div>

              {/* TÍTULO */}

              <h2
                className="
                            mt-6
                            text-2xl
                            font-bold
                            text-[#10245d]
                        "
              >
                Pedido de contratação enviado!
              </h2>

              {/* TEXTO */}

              <p
                className="
                            mx-auto
                            mt-3
                            max-w-[410px]
                            text-sm
                            leading-6
                            text-slate-500
                        "
              >
                Sua solicitação foi recebida com sucesso e será analisada pela
                equipe da
                <span
                  className="
                                font-semibold
                                text-[#10245d]
                            "
                >
                  {" "}
                  NEXORA Logistics
                </span>
                .
              </p>

              {/* CAIXA DE INFORMAÇÃO */}

              <div
                className="
                            mt-6
                            rounded-xl
                            border
                            border-blue-100
                            bg-blue-50
                            px-5
                            py-4
                            text-left
                        "
              >
                <div
                  className="
                                flex
                                items-start
                                gap-3
                            "
                >
                  <span className="text-xl">📋</span>

                  <div>
                    <p
                      className="
                                        text-sm
                                        font-bold
                                        text-[#10245d]
                                    "
                    >
                      Acompanhe sua solicitação
                    </p>

                    <p
                      className="
                                        mt-1
                                        text-sm
                                        leading-5
                                        text-slate-500
                                    "
                    >
                      Você poderá acompanhar o andamento, atualizações e o
                      status da contratação através da aba
                      <strong className="text-[#10245d]"> Pedidos</strong>.
                    </p>
                  </div>
                </div>
              </div>

              {/* AGRADECIMENTO */}

              <p
                className="
                            mt-5
                            text-sm
                            font-medium
                            text-slate-600
                        "
              >
                Obrigado por escolher a NEXORA Logistics!
              </p>

              {/* BOTÕES */}

              <div
                className="
                            mt-7
                            grid
                            grid-cols-2
                            gap-3
                        "
              >
                <button
                  type="button"
                  onClick={() => setPopupSucesso(false)}
                  className="
                                rounded-lg
                                border
                                border-slate-300
                                bg-white
                                px-4
                                py-3
                                text-sm
                                font-semibold
                                text-slate-600
                                transition
                                hover:bg-slate-50
                            "
                >
                  Fechar
                </button>

                <Link
                  href="/PerfilCliente/Pedido"
                  className="
                                rounded-lg
                                bg-blue-600
                                px-4
                                py-3
                                text-center
                                text-sm
                                font-semibold
                                text-white
                                transition
                                hover:bg-blue-700
                            "
                >
                  Ir para Pedidos →
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
