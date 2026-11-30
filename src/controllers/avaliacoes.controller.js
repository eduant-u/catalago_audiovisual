import * as avaliacoesService from "../services/avaliacoes.service.js";

// #anotações: parâmetros da URL chegam como texto e precisam virar um ID válido.
function lerId(valor) {
  const id = Number(valor);
  if (!/^\d+$/.test(valor) || !Number.isSafeInteger(id) || id < 1 || id > 2147483647) {
    const erro = new Error("ID inválido");
    erro.status = 400;
    throw erro;
  }
  return id;
}

export async function listarPorObra(req, res, next) {
  try {
    const avaliacoes = await avaliacoesService.listarPorObra(lerId(req.params.obraId));
    return res.json(avaliacoes);
  } catch (erro) {
    // #anotações: next(erro) envia a falha para o errorHandler.
    next(erro);
  }
}

// #anotações: o controller lê a requisição, chama o service e escolhe o status HTTP.
export async function criar(req, res, next) {
  try {
    const avaliacao = await avaliacoesService.criarAvaliacao(
      lerId(req.params.obraId), req.usuario.id, req.body
    );
    return res.status(201).json(avaliacao);
  } catch (erro) {
    // #anotações: next(erro) envia a falha para o errorHandler.
    next(erro);
  }
}

export async function atualizar(req, res, next) {
  try {
    const avaliacao = await avaliacoesService.atualizarAvaliacao(
      lerId(req.params.id), req.usuario.id, req.body
    );
    return res.json(avaliacao);
  } catch (erro) {
    // #anotações: next(erro) envia a falha para o errorHandler.
    next(erro);
  }
}

export async function remover(req, res, next) {
  try {
    await avaliacoesService.removerAvaliacao(lerId(req.params.id), req.usuario.id);
    return res.status(204).send();
  } catch (erro) {
    // #anotações: next(erro) envia a falha para o errorHandler.
    next(erro);
  }
}
