import pkg from "@prisma/client";

const { Prisma } = pkg;

export default function errorHandler(erro, req, res, next) {
  if (res.headersSent) return next(erro);
  if (erro.type === "entity.parse.failed") {
    return res.status(400).json({ erro: "JSON inválido" });
  }
  if (erro.type === "entity.too.large") {
    return res.status(413).json({ erro: "Corpo da requisição muito grande" });
  }
  // #anotações: erros conhecidos do banco viram respostas HTTP sem detalhes internos.
  if (erro instanceof Prisma.PrismaClientKnownRequestError) {
    if (erro.code === "P2002") {
      return res.status(409).json({ erro: "Registro já cadastrado" });
    }
    if (erro.code === "P2025") {
      return res.status(404).json({ erro: "Registro não encontrado" });
    }
    if (erro.code === "P2003") {
      return res.status(409).json({ erro: "Operação em conflito com registros relacionados" });
    }
  }
  if ([400, 401, 403, 404, 409].includes(erro.status)) {
    return res.status(erro.status).json({
      erro: erro.message,
      ...(erro.detalhes ? { detalhes: erro.detalhes } : {}),
    });
  }
  // #anotações: em falhas inesperadas, o cliente recebe somente uma mensagem genérica.
  console.error("Erro interno do servidor:", erro.name);
  return res.status(500).json({ erro: "Erro interno do servidor" });
}
