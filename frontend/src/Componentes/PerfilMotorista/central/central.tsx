"use client";

import PainelAtendimento from "@/Componentes/Atendimento/PainelAtendimento";
export default function Central() {
  return (
    <PainelAtendimento
      endpoint="/motorista/atendimentos"
      voltar="/PerfilMotorista"
      tipos={[
        { valor: "REBOQUE", nome: "Reboque" },
        { valor: "ROUBO", nome: "Roubo ou furto" },
        { valor: "ACIDENTE", nome: "Acidente" },
        { valor: "CARGA", nome: "Carga" },
        { valor: "ERRO_ROTA", nome: "Erro de rota" },
        { valor: "OUTROS", nome: "Mensagem ou outros assuntos" },
      ]}
    />
  );
}
