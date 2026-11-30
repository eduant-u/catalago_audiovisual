import { Router } from "express";

import * as obrasController from "../controllers/obras.controller.js";
import * as avaliacoesController from "../controllers/avaliacoes.controller.js";
import { criarAvaliacaoSchema } from "../schemas/avaliacao.schema.js";

import {
  criarObraSchema,
  atualizarObraSchema,
} from "../schemas/obra.schema.js";

import validar from "../middlewares/validar.js";

import autenticar from "../middlewares/autenticar.js";

import isAdmin from "../middlewares/isAdmin.js";

const router = Router();

// #anotações: qualquer pessoa pode consultar obras e avaliações.
router.get("/", obrasController.listar);

router.get("/:obraId/avaliacoes", avaliacoesController.listarPorObra);
// #anotações: o usuário vem do token; obraId vem do endereço da requisição.
router.post("/:obraId/avaliacoes", autenticar, validar(criarAvaliacaoSchema), avaliacoesController.criar);

router.get("/:id", obrasController.buscar);

// #anotações: para escrever uma obra, primeiro autentica, depois verifica ADMIN e valida.
router.post(
  "/",
  autenticar,
  isAdmin,
  validar(criarObraSchema),
  obrasController.criar
);

router.put(
  "/:id",
  autenticar,
  isAdmin,
  validar(atualizarObraSchema),
  obrasController.atualizar
);

router.delete(
  "/:id",
  autenticar,
  isAdmin,
  obrasController.remover
);

export default router;
