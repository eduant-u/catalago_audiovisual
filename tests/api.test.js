import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";

const require = createRequire(import.meta.url);
const root = fileURLToPath(new URL("../", import.meta.url));
const pasta = mkdtempSync(join(tmpdir(), "catalogo-api-test-"));
process.env.DATABASE_URL = "file:" + join(pasta, "teste.db").replaceAll("\\", "/");
process.env.JWT_SECRET = randomBytes(48).toString("hex");
process.env.NODE_ENV = "test";
process.env.PORT = "3001";
process.env.CORS_ORIGIN = "http://localhost:3000";
process.env.SEED_ADMIN_NOME = "Admin de teste";
process.env.SEED_ADMIN_EMAIL = "admin@example.test";
process.env.SEED_ADMIN_SENHA = randomBytes(20).toString("hex");

let app, prisma, jwt, servidor, base, user, outro, adminToken, userToken, outroToken, obra;
const senha = randomBytes(20).toString("hex");

function executar(args) {
  const resultado = spawnSync(process.execPath, args, {
    cwd: root, env: process.env, encoding: "utf8", timeout: 120000,
    windowsHide: true,
  });
  assert.equal(resultado.status, 0, resultado.stderr || resultado.stdout || resultado.error?.message);
}

async function chamar(method, path, body, token, headers = {}) {
  const resposta = await fetch(base + path, {
    method,
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: "Bearer " + token } : {}),
      ...headers,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const texto = await resposta.text();
  return { status: resposta.status, body: texto ? JSON.parse(texto) : null, headers: resposta.headers };
}

before(async () => {
  const cli = join(dirname(require.resolve("prisma/config")), "build/index.js");
  executar(["scripts/preparar-banco.js"]);
  executar([cli, "migrate", "deploy"]);
  executar(["prisma/seed.js"]);
  ({ default: app } = await import("../src/app.js"));
  ({ default: prisma } = await import("../src/lib/prisma.js"));
  ({ default: jwt } = await import("jsonwebtoken"));
  servidor = await new Promise((resolveServer) => {
    const server = app.listen(0, "127.0.0.1", () => resolveServer(server));
  });
  base = "http://127.0.0.1:" + servidor.address().port;

  const registro = await chamar("POST", "/auth/register", { nome: "Ana", email: "ana@example.test", senha });
  assert.equal(registro.status, 201);
  user = registro.body;
  const registroOutro = await chamar("POST", "/auth/register", { nome: "Bia", email: "bia@example.test", senha });
  assert.equal(registroOutro.status, 201);
  outro = registroOutro.body;
  userToken = (await chamar("POST", "/auth/login", { email: user.email, senha })).body.token;
  outroToken = (await chamar("POST", "/auth/login", { email: outro.email, senha })).body.token;
  const loginAdmin = await chamar("POST", "/auth/login", {
    email: process.env.SEED_ADMIN_EMAIL, senha: process.env.SEED_ADMIN_SENHA,
  });
  assert.equal(loginAdmin.status, 200);
  adminToken = loginAdmin.body.token;
  const criada = await chamar("POST", "/obras", { titulo: "Obra dos testes", ano: 2024 }, adminToken);
  assert.equal(criada.status, 201);
  obra = criada.body;
});

after(async () => {
  if (servidor) await new Promise((resolveClose, reject) => servidor.close((erro) => erro ? reject(erro) : resolveClose()));
  if (prisma) await prisma.$disconnect();
  // Diretório temporário criado exclusivamente por este teste.
  if (dirname(pasta) === resolve(tmpdir()) && pasta.startsWith(join(tmpdir(), "catalogo-api-test-"))) {
    rmSync(pasta, { recursive: true, force: true });
  }
});

test("health e leituras de obras são públicos", async () => {
  assert.deepEqual((await chamar("GET", "/health")).body, { status: "ok" });
  assert.equal((await chamar("GET", "/obras")).status, 200);
  assert.equal((await chamar("GET", "/obras/" + obra.id)).status, 200);
});

test("cadastro valida dados, ignora papel enviado e não expõe senha", async () => {
  const registro = await chamar("POST", "/auth/register", {
    nome: "Novo", email: "novo@example.test", senha, papel: "ADMIN",
  });
  assert.equal(registro.status, 201);
  assert.equal(registro.body.papel, "USER");
  assert.equal("senha" in registro.body, false);
  const salvo = await prisma.usuario.findUnique({ where: { id: registro.body.id } });
  assert.notEqual(salvo.senha, senha);
  assert.equal((await chamar("POST", "/auth/register", { nome: "Ana", email: user.email, senha })).status, 409);
  assert.equal((await chamar("POST", "/auth/register", { nome: " ", email: "x@example.test", senha })).status, 400);
  assert.equal((await chamar("POST", "/auth/register", { nome: "X", email: "x@example.test", senha: "á".repeat(40) })).status, 400);
});

test("login rejeita credenciais erradas e emite JWT de sete dias", async () => {
  assert.equal((await chamar("POST", "/auth/login", { email: user.email, senha: "errada" })).status, 401);
  assert.equal((await chamar("POST", "/auth/login", { email: "ausente@example.test", senha })).status, 401);
  const dados = jwt.verify(userToken, process.env.JWT_SECRET);
  assert.equal(dados.exp - dados.iat, 7 * 24 * 60 * 60);
});

test("/auth/me devolve id, nome, email e papel sem senha", async () => {
  const resposta = await chamar("GET", "/auth/me", undefined, userToken);
  assert.equal(resposta.status, 200);
  assert.deepEqual(resposta.body.usuario, user);
});

test("autenticação rejeita token ausente, inválido, expirado e formato incorreto", async () => {
  const expirado = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: -1 });
  const semId = jwt.sign({ papel: "ADMIN" }, process.env.JWT_SECRET);
  const outroAlgoritmo = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { algorithm: "HS384" });
  for (const token of [undefined, "invalido", expirado, semId, outroAlgoritmo]) {
    assert.equal((await chamar("GET", "/auth/me", undefined, token)).status, 401);
  }
  assert.equal((await chamar("GET", "/auth/me", undefined, undefined, { Authorization: "Basic " + userToken })).status, 401);
  assert.equal((await chamar("GET", "/auth/me", undefined, undefined, { Authorization: "Bearer " + userToken + " extra" })).status, 401);
});

test("papel atualizado e usuário excluído são verificados no banco", async () => {
  const admin = await prisma.usuario.findUnique({ where: { email: process.env.SEED_ADMIN_EMAIL } });
  await prisma.usuario.update({ where: { id: admin.id }, data: { papel: "USER" } });
  try {
    assert.equal((await chamar("GET", "/auth/admin", undefined, adminToken)).status, 403);
  } finally {
    await prisma.usuario.update({ where: { id: admin.id }, data: { papel: "ADMIN" } });
  }
  const removido = await prisma.usuario.create({ data: { nome: "Removido", email: "removido@example.test", senha: "sem-login" } });
  const token = jwt.sign({ id: removido.id }, process.env.JWT_SECRET);
  await prisma.usuario.delete({ where: { id: removido.id } });
  assert.equal((await chamar("GET", "/auth/me", undefined, token)).status, 401);
});

test("escrita de obras exige ADMIN em todos os métodos", async () => {
  for (const token of [undefined, userToken]) {
    const esperado = token ? 403 : 401;
    assert.equal((await chamar("POST", "/obras", { titulo: "Bloqueada" }, token)).status, esperado);
    assert.equal((await chamar("PUT", "/obras/" + obra.id, { titulo: "Bloqueada" }, token)).status, esperado);
    assert.equal((await chamar("DELETE", "/obras/" + obra.id, undefined, token)).status, esperado);
  }
  assert.equal((await chamar("GET", "/auth/admin", undefined, adminToken)).status, 200);
});

test("ADMIN cria, consulta, edita e exclui uma obra", async () => {
  const criada = await chamar("POST", "/obras", { titulo: "Filme", ano: 2000 }, adminToken);
  assert.equal(criada.status, 201);
  const caminho = "/obras/" + criada.body.id;
  assert.equal((await chamar("GET", caminho)).body.titulo, "Filme");
  const editada = await chamar("PUT", caminho, { titulo: "Filme editado" }, adminToken);
  assert.equal(editada.status, 200);
  assert.equal(editada.body.titulo, "Filme editado");
  assert.equal((await chamar("PUT", caminho, {}, adminToken)).status, 400);
  assert.equal((await chamar("DELETE", caminho, undefined, adminToken)).status, 204);
  for (const method of ["GET", "PUT", "DELETE"]) {
    assert.equal((await chamar(method, caminho, method === "PUT" ? { titulo: "X" } : undefined, adminToken)).status, 404);
  }
});

test("IDs inválidos e obra ausente retornam 400 e 404", async () => {
  for (const id of ["abc", "0", "-1", "1.5", "1e2", "999999999999999999"]) {
    assert.equal((await chamar("GET", "/obras/" + id)).status, 400);
    assert.equal((await chamar("GET", "/obras/" + id + "/avaliacoes")).status, 400);
  }
  assert.equal((await chamar("GET", "/obras/2147483647")).status, 404);
  assert.equal((await chamar("GET", "/obras/2147483647/avaliacoes")).status, 404);
  assert.equal((await chamar("POST", "/obras/2147483647/avaliacoes", { nota: 3 }, userToken)).status, 404);
});

test("avaliação exige login e nota inteira entre 1 e 5", async () => {
  const caminho = "/obras/" + obra.id + "/avaliacoes";
  assert.equal((await chamar("POST", caminho, { nota: 3 })).status, 401);
  assert.deepEqual((await chamar("GET", caminho)).body, []);
  for (const nota of [0, 6, 2.5, "5", null]) {
    assert.equal((await chamar("POST", caminho, { nota }, userToken)).status, 400);
  }
  assert.equal((await chamar("POST", caminho, {}, userToken)).status, 400);
  assert.equal((await chamar("POST", caminho, { nota: 5, usuarioId: outro.id }, userToken)).status, 400);
  assert.equal((await chamar("POST", caminho, { nota: 5, obraId: 123 }, userToken)).status, 400);
});

test("criação, listagem pública e edição parcial da avaliação pelo dono", async () => {
  const caminho = "/obras/" + obra.id + "/avaliacoes";
  for (const nota of [1, 5]) {
    const criada = await chamar("POST", caminho, { nota, comentario: "Muito bom" }, userToken);
    assert.equal(criada.status, 201);
    assert.equal(criada.body.usuarioId, user.id);
    const id = criada.body.id;
    const lista = (await chamar("GET", caminho)).body;
    const item = lista.find((avaliacao) => avaliacao.id === id);
    assert.deepEqual(item.usuario, { id: user.id, nome: user.nome });
    assert.equal(JSON.stringify(lista).includes('"senha"'), false);
    const editada = await chamar("PUT", "/avaliacoes/" + id, { nota: 4 }, userToken);
    assert.equal(editada.status, 200);
    assert.equal(editada.body.nota, 4);
    assert.equal(editada.body.comentario, "Muito bom");
    const limpa = await chamar("PUT", "/avaliacoes/" + id, { comentario: null }, userToken);
    assert.equal(limpa.body.comentario, null);
  }
});

test("outro USER e ADMIN não editam nem excluem avaliações alheias", async () => {
  const criada = await chamar("POST", "/obras/" + obra.id + "/avaliacoes", { nota: 2 }, userToken);
  const caminho = "/avaliacoes/" + criada.body.id;
  for (const token of [outroToken, adminToken]) {
    assert.equal((await chamar("PUT", caminho, { nota: 5 }, token)).status, 403);
    assert.equal((await chamar("DELETE", caminho, undefined, token)).status, 403);
  }
  assert.equal((await prisma.avaliacao.findUnique({ where: { id: criada.body.id } })).nota, 2);
  assert.equal((await chamar("PUT", caminho, {}, userToken)).status, 400);
  assert.equal((await chamar("PUT", caminho, { nota: 0 }, userToken)).status, 400);
  assert.equal((await chamar("PUT", caminho, { usuarioId: outro.id }, userToken)).status, 400);
  assert.equal((await chamar("PUT", caminho, { nota: 5 })).status, 401);
  assert.equal((await chamar("DELETE", caminho)).status, 401);
});

test("dono exclui avaliação e registro ausente retorna 404", async () => {
  const criada = await chamar("POST", "/obras/" + obra.id + "/avaliacoes", { nota: 3 }, userToken);
  const caminho = "/avaliacoes/" + criada.body.id;
  assert.equal((await chamar("DELETE", caminho, undefined, userToken)).status, 204);
  assert.equal((await chamar("DELETE", caminho, undefined, userToken)).status, 404);
  assert.equal((await chamar("PUT", caminho, { nota: 4 }, userToken)).status, 404);
  assert.equal((await chamar("DELETE", "/avaliacoes/abc", undefined, userToken)).status, 400);
});

test("exclusão de obra remove avaliações associadas na transação", async () => {
  const criada = await chamar("POST", "/obras", { titulo: "Temporária" }, adminToken);
  const avaliacao = await chamar("POST", "/obras/" + criada.body.id + "/avaliacoes", { nota: 3 }, userToken);
  assert.equal(avaliacao.status, 201);
  assert.equal((await chamar("DELETE", "/obras/" + criada.body.id, undefined, adminToken)).status, 204);
  assert.equal(await prisma.avaliacao.findUnique({ where: { id: avaliacao.body.id } }), null);
});

test("CORS permite frontend configurado e preflight; bloqueia origem diferente", async () => {
  const headers = { Origin: "http://localhost:3000" };
  const permitida = await chamar("GET", "/obras", undefined, undefined, headers);
  assert.equal(permitida.status, 200);
  assert.equal(permitida.headers.get("access-control-allow-origin"), headers.Origin);
  const preflight = await chamar("OPTIONS", "/obras", undefined, undefined, {
    ...headers, "Access-Control-Request-Method": "POST", "Access-Control-Request-Headers": "authorization,content-type",
  });
  assert.equal(preflight.status, 204);
  assert.equal((await chamar("GET", "/obras", undefined, undefined, { Origin: "https://outro.example" })).status, 403);
});

test("JSON malformado e rota ausente recebem erros JSON", async () => {
  const resposta = await fetch(base + "/auth/login", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: '{"email":',
  });
  assert.equal(resposta.status, 400);
  assert.deepEqual(await resposta.json(), { erro: "JSON inválido" });
  assert.deepEqual((await chamar("GET", "/ausente")).body, { erro: "Rota não encontrada" });
});

test("tratamento central converte conflitos Prisma e esconde erro inesperado", async () => {
  const { default: errorHandler } = await import("../src/middlewares/errorHandler.js");
  const { Prisma } = require("@prisma/client");
  function tratar(erro) {
    let status;
    let body;
    errorHandler(erro, {}, {
      status(valor) { status = valor; return this; },
      json(valor) { body = valor; return this; },
    }, () => assert.fail("Não deveria encaminhar"));
    return { status, body };
  }
  assert.equal(tratar(new Prisma.PrismaClientKnownRequestError("detalhe privado", {
    code: "P2002", clientVersion: "7.10.0",
  })).status, 409);
  const erro = tratar(new Error("segredo que não pode aparecer"));
  assert.deepEqual(erro, { status: 500, body: { erro: "Erro interno do servidor" } });
});

test("seed pode rodar novamente sem duplicar obras nem redefinir ADMIN", async () => {
  const usuariosAntes = await prisma.usuario.count();
  const obrasAntes = await prisma.obra.count();
  const adminAntes = await prisma.usuario.findUnique({ where: { email: process.env.SEED_ADMIN_EMAIL } });
  executar(["prisma/seed.js"]);
  assert.equal(await prisma.usuario.count(), usuariosAntes);
  assert.equal(await prisma.obra.count(), obrasAntes);
  const adminDepois = await prisma.usuario.findUnique({ where: { id: adminAntes.id } });
  assert.equal(adminDepois.senha, adminAntes.senha);
  const resultado = spawnSync(process.execPath, ["prisma/seed.js"], {
    cwd: root, encoding: "utf8", windowsHide: true,
    env: { ...process.env, SEED_ADMIN_EMAIL: user.email },
  });
  assert.equal(resultado.status, 1);
  assert.equal((await prisma.usuario.findUnique({ where: { id: user.id } })).papel, "USER");
});
