const configured =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8080/api";
export const API_BASE_URL = configured
  .trim()
  .replace(/\/+$/, "")
  .replace(/(?:\/api)?$/, "/api");
export const API_ORIGIN = API_BASE_URL.replace(/\/api$/, "");
export function apiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const relative = path.replace(/^\/?api(?:\/|$)/, "").replace(/^\/+/, "");
  return relative ? API_BASE_URL + "/" + relative : API_BASE_URL;
}
export async function mensagemApi(
  response: Response,
  fallback = "Não foi possível concluir a solicitação.",
): Promise<string> {
  if (response.status === 401)
    return "Sua sessão expirou. Entre novamente para continuar.";
  if (response.status === 403)
    return "Seu perfil não tem permissão para esta operação.";
  if (response.status === 404)
    return "O recurso solicitado não foi encontrado neste ambiente.";
  if (response.status === 503)
    return "Este recurso está temporariamente indisponível. Tente novamente mais tarde.";
  try {
    const body: unknown = await response.clone().json();
    if (
      body &&
      typeof body === "object" &&
      "mensagem" in body &&
      typeof body.mensagem === "string"
    )
      return body.mensagem;
  } catch {}
  return fallback;
}
