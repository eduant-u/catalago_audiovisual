import { Router } from "express";
import * as avaliacoesController from "../controllers/avaliacoes.controller.js";
import { atualizarAvaliacaoSchema } from "../schemas/avaliacao.schema.js";
import autenticar from "../middlewares/autenticar.js";
import validar from "../middlewares/validar.js";

const router = Router();

// #anotações: estar logado libera a rota; o service ainda confere se a avaliação é sua.
router.put("/:id", autenticar, validar(atualizarAvaliacaoSchema), avaliacoesController.atualizar);
router.delete("/:id", autenticar, avaliacoesController.remover);

export default router;
