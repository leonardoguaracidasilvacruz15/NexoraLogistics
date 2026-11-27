"use client";

import PainelOficios from "@/Componentes/Oficios/PainelOficios";
export default function Setores() {
  return (
    <PainelOficios
      origem="FINANCEIRO"
      endpoint="/financeiro/oficios"
      voltar="/PerfilSetorFin"
    />
  );
}
