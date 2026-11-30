import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config/env.js";
import { buscarUsuarioAutenticado } from "../services/auth.service.js";

export default async function autenticar(req, res, next) {
  const partes = req.headers.authorization?.split(" ");
  if (!partes || partes.length !== 2 || partes[0].toLowerCase() !== "bearer" || !partes[1]) {
    const erro = new Error("Informe o token no formato Bearer TOKEN");
    erro.status = 401;
    return next(erro);
  }

  // #anotações: verify confere a assinatura e a expiração antes de confiar no ID.
  let dados;
  try {
    dados = jwt.verify(partes[1], JWT_SECRET, { algorithms: ["HS256"] });
    if (!Number.isSafeInteger(dados.id) || dados.id < 1 || dados.id > 2147483647) {
      throw new Error("ID inválido no token");
    }
  } catch {
    const erro = new Error("Token inválido ou expirado");
    erro.status = 401;
    return next(erro);
  }

  try {
    // #anotações: req.usuario fica disponível para os próximos middlewares/controllers.
    // O papel atual vem do banco, mesmo se o token foi emitido antes da alteração.
    req.usuario = await buscarUsuarioAutenticado(dados.id);
    return next();
  } catch (erro) {
    return next(erro);
  }
}
