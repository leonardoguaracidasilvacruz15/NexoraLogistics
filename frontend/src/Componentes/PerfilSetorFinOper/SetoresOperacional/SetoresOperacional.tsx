"use client";

import PainelOficios from "@/Componentes/Oficios/PainelOficios";
export default function Setores() {
  return (
    <PainelOficios
      origem="OPERACIONAL"
      endpoint="/operacional/oficios"
      voltar="/PerfilSetorOper"
    />
  );
}
