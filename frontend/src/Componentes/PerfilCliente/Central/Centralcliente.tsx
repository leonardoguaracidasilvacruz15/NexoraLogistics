"use client";

import PainelAtendimento from "@/Componentes/Atendimento/PainelAtendimento";
export default function Central() {
  return (
    <PainelAtendimento
      endpoint="/cliente/atendimentos"
      voltar="/PerfilCliente"
      tipos={[
        { valor: "DUVIDA", nome: "Dúvida" },
        { valor: "OCORRENCIA", nome: "Ocorrência" },
        { valor: "REBOQUE", nome: "Reboque" },
        { valor: "FINANCEIRO", nome: "Financeiro" },
        { valor: "OUTROS", nome: "Outros" },
      ]}
    />
  );
}
