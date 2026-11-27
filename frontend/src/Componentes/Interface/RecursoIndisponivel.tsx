import PainelPagina from "./PainelPagina";
export default function RecursoIndisponivel({ titulo }: { titulo: string }) {
  return (
    <PainelPagina titulo={titulo} voltar="/PerfilSetorFin">
      <section
        role="status"
        className="max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm"
      >
        <h2 className="text-xl font-semibold">
          Recurso ainda indisponível neste ambiente
        </h2>
        <p className="mt-3 text-slate-600">
          Esta função ainda não está habilitada. Nenhuma operação financeira foi
          realizada.
        </p>
        <p className="mt-2 text-slate-600">
          Você pode continuar usando Clientes, Motoristas e Liberação de
          serviços pelo painel.
        </p>
      </section>
    </PainelPagina>
  );
}
