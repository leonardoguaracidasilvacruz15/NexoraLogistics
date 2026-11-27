/* ================================================= */
/* TIPO DO ENDEREÇO RETORNADO PELO CEP */
/* ================================================= */

export type EnderecoCep = {
    logradouro: string;
    bairro: string;
    cidade: string;
    uf: string;
};


/* ================================================= */
/* FORMATAR CEP */
/* 00000000 -> 00000-000 */
/* ================================================= */

export function formatarCep(
    valor: string
) {

    const numeros =
        valor
            .replace(/\D/g, "")
            .slice(0, 8);


    if (numeros.length > 5) {

        return (
            numeros.slice(0, 5) +
            "-" +
            numeros.slice(5)
        );
    }


    return numeros;
}


/* ================================================= */
/* BUSCAR CEP */
/* ================================================= */

export async function buscarCep(
    cep: string
): Promise<EnderecoCep> {

    const cepSomenteNumeros =
        cep.replace(/\D/g, "");


    /* ================================================= */
    /* VALIDAR CEP */
    /* ================================================= */

    if (
        cepSomenteNumeros.length !== 8
    ) {

        throw new Error(
            "Digite um CEP válido com 8 números."
        );
    }


    /* ================================================= */
    /* CONSULTAR VIACEP */
    /* ================================================= */

    const resposta =
        await fetch(
            `https://viacep.com.br/ws/${cepSomenteNumeros}/json/`
        );


    if (!resposta.ok) {

        throw new Error(
            "Não foi possível consultar o CEP."
        );
    }


    const dados =
        await resposta.json();


    /* ================================================= */
    /* CEP NÃO ENCONTRADO */
    /* ================================================= */

    if (dados.erro) {

        throw new Error(
            "CEP não encontrado."
        );
    }


    /* ================================================= */
    /* RETORNAR ENDEREÇO */
/* ================================================= */

    return {

        logradouro:
            dados.logradouro || "",

        bairro:
            dados.bairro || "",

        cidade:
            dados.localidade || "",

        uf:
            dados.uf || ""

    };
}