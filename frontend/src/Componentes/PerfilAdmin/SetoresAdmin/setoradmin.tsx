"use client";

import PainelOficios from "@/Componentes/Oficios/PainelOficios";
export default function Setores() {
  return (
    <PainelOficios
      origem="ADMINISTRADOR"
      endpoint="/adm/oficios"
      voltar="/PerfilSetorAdmin"
    />
  );
}
