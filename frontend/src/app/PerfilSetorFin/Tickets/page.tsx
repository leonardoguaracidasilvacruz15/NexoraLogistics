import {Suspense} from "react";
import Tickets from "@/Componentes/PerfilSetorFin/Tickets/tickets";
export default function Page(){return <Suspense fallback={<p>Carregando tickets…</p>}><Tickets/></Suspense>;}
