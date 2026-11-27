"use client";

import PainelOficios from "@/Componentes/Oficios/PainelOficios";
export default function Setores() {
  return (
    <PainelOficios
      origem="CENTRAL"
      endpoint="/central/oficios"
      voltar="/PerfilSetorCen"
    />
  );
}
