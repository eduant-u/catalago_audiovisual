import prisma from "../lib/prisma.js";

// #anotações: evita criar ou listar avaliações de uma obra que não existe.
async function exigirObra(obraId) {
  const obra = await prisma.obra.findUnique({ where: { id: obraId } });
  if (!obra) {
    const erro = new Error("Obra não encontrada");
    erro.status = 404;
    throw erro;
  }
}

async function buscarDoDono(id, usuarioId) {
  const avaliacao = await prisma.avaliacao.findUnique({ where: { id } });
  if (!avaliacao) {
    const erro = new Error("Avaliação não encontrada");
    erro.status = 404;
    throw erro;
  }
  // #anotações: só o dono altera/exclui; ADMIN também precisa ser o dono.
  if (avaliacao.usuarioId !== usuarioId) {
    const erro = new Error("Você só pode alterar ou excluir suas próprias avaliações");
    erro.status = 403;
    throw erro;
  }
  return avaliacao;
}

export async function listarPorObra(obraId) {
  await exigirObra(obraId);
  return prisma.avaliacao.findMany({
    where: { obraId },
    orderBy: { id: "asc" },
    include: { usuario: { select: { id: true, nome: true } } },
  });
}

export async function criarAvaliacao(obraId, usuarioId, dados) {
  await exigirObra(obraId);
  return prisma.avaliacao.create({
    // #anotações: não aceitamos um autor escolhido no corpo da requisição.
    data: { nota: dados.nota, comentario: dados.comentario, obraId, usuarioId },
  });
}

export async function atualizarAvaliacao(id, usuarioId, dados) {
  await buscarDoDono(id, usuarioId);
  return prisma.avaliacao.update({
    where: { id },
    data: { nota: dados.nota, comentario: dados.comentario },
  });
}

export async function removerAvaliacao(id, usuarioId) {
  await buscarDoDono(id, usuarioId);
  await prisma.avaliacao.delete({ where: { id } });
}
