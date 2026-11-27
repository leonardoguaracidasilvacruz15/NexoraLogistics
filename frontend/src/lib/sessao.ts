export type Perfil = "CLIENTE" | "MOTORISTA" | "SETOR" | "ADM";
export type Setor = "CENTRAL" | "FINANCEIRO" | "OPERACIONAL";
export type Sessao = {
  id?: number;
  nome?: string;
  email?: string;
  tipoUsuario: Perfil;
  setor?: Setor;
};
export function tokenAtual(): string | null {
  return typeof window === "undefined" ? null : sessionStorage.getItem("token");
}
export function limparSessao(): void {
  if (typeof window === "undefined") return;
  for (const key of [
    "token",
    "tipoUsuario",
    "setor",
    "nomeUsuario",
    "usuario",
    "emailUsuario",
    "origemVerificacao",
    "fluxoCadastro",
    "fluxoVerificacao",
  ])
    sessionStorage.removeItem(key);
  for (const key of ["token", "jwt", "accessToken"])
    localStorage.removeItem(key);
}
export function rotaPerfil(perfil: string, setor?: string): string {
  if (perfil === "CLIENTE") return "/PerfilCliente";
  if (perfil === "MOTORISTA") return "/PerfilMotorista";
  if (perfil === "ADM") return "/PerfilSetorAdmin";
  if (perfil === "SETOR")
    return (
      (
        {
          FINANCEIRO: "/PerfilSetorFin",
          CENTRAL: "/PerfilSetorCen",
          OPERACIONAL: "/PerfilSetorOper",
        } as Record<string, string>
      )[setor || ""] || "/login"
    );
  return "/login";
}
export function atualizarSessao(perfil: Sessao): void {
  sessionStorage.setItem("tipoUsuario", perfil.tipoUsuario);
  sessionStorage.setItem("usuario", JSON.stringify(perfil));
  if (perfil.nome) sessionStorage.setItem("nomeUsuario", perfil.nome);
  if (perfil.setor) sessionStorage.setItem("setor", perfil.setor);
  else sessionStorage.removeItem("setor");
}
