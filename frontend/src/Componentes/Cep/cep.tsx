"use client";

import { useEffect, useState, useEffectEvent } from "react";

import { buscarCep, formatarCep } from "@/utils/cep";

export type DadosEndereco = {
  cep: string;
  rua: string;
  numero: string;
  complemento: string;
  bairro: string;
  cidade: string;
  estado: string;
};

type CepProps = {
  titulo: string;

  onEnderecoChange?: (endereco: DadosEndereco) => void;
};

export default function Cep({ titulo, onEnderecoChange }: CepProps) {
  /* ================================================= */
  /* ESTADOS */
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
  /* ENVIAR ENDEREÇO PARA O COMPONENTE PAI */
  /* ================================================= */

  const emitirEndereco = useEffectEvent((endereco: DadosEndereco) =>
    onEnderecoChange?.(endereco),
  );

  useEffect(() => {
    emitirEndereco({
      cep,
      rua,
      numero,
      complemento,
      bairro,
      cidade,
      estado,
    });
  }, [cep, rua, numero, complemento, bairro, cidade, estado]);

  /* ================================================= */
  /* FORMATAR CEP */
  /* ================================================= */

  function alterarCep(valor: string) {
    setCep(formatarCep(valor));

    setErroCep("");
  }

  /* ================================================= */
  /* CONSULTAR CEP */
  /* ================================================= */

  async function consultarCep() {
    try {
      setBuscandoCep(true);

      setErroCep("");

      const endereco = await buscarCep(cep);

      setRua(endereco.logradouro);

      setBairro(endereco.bairro);

      setCidade(endereco.cidade);

      setEstado(endereco.uf);
    } catch (erro) {
      setRua("");

      setBairro("");

      setCidade("");

      setEstado("");

      if (erro instanceof Error) {
        setErroCep(erro.message);
      } else {
        setErroCep("Não foi possível consultar o CEP.");
      }
    } finally {
      setBuscandoCep(false);
    }
  }

  /* ================================================= */
  /* RETURN */
  /* ================================================= */

  return (
    <section
      className="
                rounded-xl
                border
                border-slate-200
                bg-white
                p-5
            "
    >
      {/* ================================================= */}
      {/* TÍTULO */}
      {/* ================================================= */}

      <h2
        className="
                    mb-5
                    text-lg
                    font-bold
                    text-[#10245d]
                "
      >
        {titulo}
      </h2>

      {/* ================================================= */}
      {/* CEP */}
      {/* ================================================= */}

      <div className="mb-4">
        <label
          className="
                        mb-1
                        block
                        text-sm
                        font-semibold
                        text-[#10245d]
                    "
        >
          CEP
          <span className="text-red-500"> *</span>
        </label>

        <div
          className="
                        flex
                        items-center
                        gap-3
                    "
        >
          <input
            type="text"
            value={cep}
            onChange={(e) => alterarCep(e.target.value)}
            placeholder="00000-000"
            inputMode="numeric"
            maxLength={9}
            className="
                            w-[220px]
                            rounded-md
                            border
                            border-slate-300
                            px-4
                            py-2.5
                            outline-none
                            focus:border-blue-500
                        "
          />

          <button
            type="button"
            onClick={consultarCep}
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

      {/* ================================================= */}
      {/* RUA / NÚMERO / COMPLEMENTO */}
      {/* ================================================= */}

      <div
        className="
                    mb-4
                    grid
                    grid-cols-[2fr_0.7fr_1.3fr]
                    gap-4
                "
      >
        {/* RUA */}

        <div>
          <label
            className="
                            mb-1
                            block
                            text-sm
                            font-semibold
                            text-[#10245d]
                        "
          >
            Rua
            <span className="text-red-500"> *</span>
          </label>

          <input
            type="text"
            value={rua}
            readOnly
            placeholder="Nome da rua"
            className="
                            w-full
                            cursor-not-allowed
                            rounded-md
                            border
                            border-slate-300
                            bg-slate-100
                            px-4
                            py-2.5
                            text-slate-700
                            outline-none
                        "
          />
        </div>

        {/* NÚMERO */}

        <div>
          <label
            className="
                            mb-1
                            block
                            text-sm
                            font-semibold
                            text-[#10245d]
                        "
          >
            Número
            <span className="text-red-500"> *</span>
          </label>

          <input
            type="text"
            value={numero}
            onChange={(e) => {
              const somenteNumeros = e.target.value.replace(/\D/g, "");

              setNumero(somenteNumeros);
            }}
            placeholder="Nº"
            inputMode="numeric"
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

        {/* COMPLEMENTO */}

        <div>
          <label
            className="
                            mb-1
                            block
                            text-sm
                            font-semibold
                            text-[#10245d]
                        "
          >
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

      {/* ================================================= */}
      {/* BAIRRO / CIDADE / ESTADO */}
      {/* ================================================= */}

      <div
        className="
                    grid
                    grid-cols-3
                    gap-4
                "
      >
        {/* BAIRRO */}

        <div>
          <label
            className="
                            mb-1
                            block
                            text-sm
                            font-semibold
                            text-[#10245d]
                        "
          >
            Bairro
            <span className="text-red-500"> *</span>
          </label>

          <input
            type="text"
            value={bairro}
            readOnly
            placeholder="Nome do bairro"
            className="
                            w-full
                            cursor-not-allowed
                            rounded-md
                            border
                            border-slate-300
                            bg-slate-100
                            px-4
                            py-2.5
                            text-slate-700
                            outline-none
                        "
          />
        </div>

        {/* CIDADE */}

        <div>
          <label
            className="
                            mb-1
                            block
                            text-sm
                            font-semibold
                            text-[#10245d]
                        "
          >
            Cidade
            <span className="text-red-500"> *</span>
          </label>

          <input
            type="text"
            value={cidade}
            readOnly
            placeholder="Nome da cidade"
            className="
                            w-full
                            cursor-not-allowed
                            rounded-md
                            border
                            border-slate-300
                            bg-slate-100
                            px-4
                            py-2.5
                            text-slate-700
                            outline-none
                        "
          />
        </div>

        {/* ESTADO */}

        <div>
          <label
            className="
                            mb-1
                            block
                            text-sm
                            font-semibold
                            text-[#10245d]
                        "
          >
            Estado
            <span className="text-red-500"> *</span>
          </label>

          <input
            type="text"
            value={estado}
            readOnly
            placeholder="UF"
            className="
                            w-full
                            cursor-not-allowed
                            rounded-md
                            border
                            border-slate-300
                            bg-slate-100
                            px-4
                            py-2.5
                            text-slate-700
                            outline-none
                        "
          />
        </div>
      </div>
    </section>
  );
}
