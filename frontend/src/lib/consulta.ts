import { apiUrl, mensagemApi, API_BASE_URL } from "./api";
import { tokenAtual } from "./sessao";
export async function consultar<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = tokenAtual();
  if (!token) throw new Error("Entre novamente para continuar.");
  const destino = apiUrl(path);
  if (new URL(destino).origin !== new URL(API_BASE_URL).origin)
    throw new Error("Destino de API não autorizado.");
  const headers = new Headers(options.headers);
  headers.set("Authorization", "Bearer " + token);
  if (options.body && !(options.body instanceof FormData))
    headers.set("Content-Type", "application/json");
  const response = await fetch(destino, {
    ...options,
    headers,
    cache: "no-store",
  });
  if (!response.ok) throw new Error(await mensagemApi(response));
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}
export async function baixar(path: string, nome: string): Promise<void> {
  const destino = apiUrl(path);
  if (new URL(destino).origin !== new URL(API_BASE_URL).origin)
    throw new Error("Destino de API não autorizado.");
  const response = await fetch(destino, {
    headers: { Authorization: "Bearer " + tokenAtual() },
  });
  if (!response.ok) throw new Error(await mensagemApi(response));
  const url = URL.createObjectURL(await response.blob());
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function dataHora(value: string | null | undefined): string {
  if (!value) return "Não informado";
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? "Não informado"
    : d.toLocaleString("pt-BR");
}
