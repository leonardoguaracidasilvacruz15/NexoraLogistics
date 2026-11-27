import type { ReactNode } from "react";
import SessaoProtegida from "@/Componentes/Sessao/SessaoProtegida";
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <SessaoProtegida perfil="SETOR" setor="OPERACIONAL">
      {children}
    </SessaoProtegida>
  );
}
