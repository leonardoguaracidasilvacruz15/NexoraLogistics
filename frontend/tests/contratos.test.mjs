import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import ts from "typescript";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const carregar = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const folder = fs.mkdtempSync(path.join(os.tmpdir(), "nexora-front-tests-"));
for (const name of ["api", "sessao", "consulta"]) {
  const source = fs.readFileSync(
    path.join(__dirname, "../src/lib", name + ".ts"),
    "utf8",
  );
  fs.writeFileSync(
    path.join(folder, name + ".js"),
    ts.transpileModule(source, {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.CommonJS,
      },
    }).outputText,
  );
}
process.env.NEXT_PUBLIC_API_BASE_URL = "http://api.test:8080/api/";
const api = carregar(path.join(folder, "api.js")),
  sessao = carregar(path.join(folder, "sessao.js")),
  consulta = carregar(path.join(folder, "consulta.js"));
const realFetch = global.fetch;
function storage() {
  const data = new Map();
  return {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: (k) => data.delete(k),
  };
}
beforeEach(() => {
  global.window = {};
  global.sessionStorage = storage();
  global.localStorage = storage();
});
afterEach(() => {
  global.fetch = realFetch;
  delete global.window;
  delete global.sessionStorage;
  delete global.localStorage;
});
test("URL configurada não duplica /api nem a barra final", () => {
  assert.equal(
    api.apiUrl("/api/financeiro/motoristas"),
    "http://api.test:8080/api/financeiro/motoristas",
  );
  assert.equal(
    api.apiUrl("/financeiro/motoristas"),
    "http://api.test:8080/api/financeiro/motoristas",
  );
});
for (const [perfil, setor, rota] of [
  ["CLIENTE", undefined, "/PerfilCliente"],
  ["MOTORISTA", undefined, "/PerfilMotorista"],
  ["ADM", undefined, "/PerfilSetorAdmin"],
  ["SETOR", "CENTRAL", "/PerfilSetorCen"],
  ["SETOR", "FINANCEIRO", "/PerfilSetorFin"],
  ["SETOR", "OPERACIONAL", "/PerfilSetorOper"],
])
  test("Destino de acesso: " + perfil + " " + (setor || ""), () =>
    assert.equal(sessao.rotaPerfil(perfil, setor), rota),
  );
test("Setor desconhecido não é direcionado ao Operacional", () =>
  assert.equal(sessao.rotaPerfil("SETOR", "OUTRO"), "/login"));
test("Logout remove tokens atuais e tokens legados", () => {
  sessionStorage.setItem("token", "atual");
  localStorage.setItem("jwt", "antigo");
  localStorage.setItem("accessToken", "antigo");
  sessao.limparSessao();
  assert.equal(sessao.tokenAtual(), null);
  assert.equal(localStorage.getItem("jwt"), null);
  assert.equal(localStorage.getItem("accessToken"), null);
});
test("Perfil administrativo elimina setor de uma sessão anterior", () => {
  sessionStorage.setItem("setor", "OPERACIONAL");
  sessao.atualizarSessao({ tipoUsuario: "ADM", nome: "Admin" });
  assert.equal(sessionStorage.getItem("setor"), null);
  assert.equal(sessionStorage.getItem("nomeUsuario"), "Admin");
});
for (const [status, trecho] of [
  [401, "sessão expirou"],
  [403, "permissão"],
  [404, "não foi encontrado"],
])
  test("Erro " + status + " mantém significado próprio", async () => {
    assert.ok(
      (await api.mensagemApi(new Response("{}", { status }))).includes(trecho),
    );
  });
test("Erro de negócio preserva a mensagem do servidor", async () =>
  assert.equal(
    await api.mensagemApi(
      new Response(JSON.stringify({ mensagem: "Operação incompatível" }), {
        status: 409,
      }),
    ),
    "Operação incompatível",
  ));
test("Consulta sem token não chama a rede", async () => {
  let chamada = false;
  global.fetch = async () => {
    chamada = true;
    throw Error();
  };
  await assert.rejects(consulta.consultar("/perfil"), /Entre novamente/);
  assert.equal(chamada, false);
});
test("Consulta transmite JWT e respeita AbortSignal", async () => {
  sessionStorage.setItem("token", "jwt-teste");
  const control = new AbortController();
  global.fetch = async (url, init) => {
    assert.equal(url, "http://api.test:8080/api/perfil");
    assert.equal(init.headers.get("Authorization"), "Bearer jwt-teste");
    assert.equal(init.signal, control.signal);
    return new Response(JSON.stringify({ tipoUsuario: "SETOR" }));
  };
  assert.equal(
    (await consulta.consultar("/perfil", { signal: control.signal }))
      .tipoUsuario,
    "SETOR",
  );
});
test("Multipart deixa o navegador definir o boundary", async () => {
  sessionStorage.setItem("token", "jwt-teste");
  const form = new FormData();
  form.append("assunto", "Teste");
  global.fetch = async (url, init) => {
    assert.equal(init.headers.get("Content-Type"), null);
    assert.equal(init.body, form);
    return new Response("{}");
  };
  await consulta.consultar("/central/oficios", { method: "POST", body: form });
});
test("Token nunca é enviado a uma origem diferente", async () => {
  sessionStorage.setItem("token", "jwt-teste");
  let chamada = false;
  global.fetch = async () => {
    chamada = true;
    return new Response("{}");
  };
  await assert.rejects(
    consulta.consultar("http://outro.test/api/perfil"),
    /não autorizado/,
  );
  assert.equal(chamada, false);
});

test("Novo login elimina marcador de cadastro anterior", () => {
  sessionStorage.setItem("fluxoVerificacao", "CADASTRO");
  sessao.limparSessao();
  assert.equal(sessionStorage.getItem("fluxoVerificacao"), null);
});
