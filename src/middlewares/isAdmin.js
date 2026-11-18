export default function isAdmin(req, res, next) {
  if (!req.usuario) {
    const erro = new Error("Autenticação necessária");
    erro.status = 401;
    return next(erro);
  }
  // #anotações: autenticar deve rodar antes; aqui verificamos a permissão.
  if (req.usuario.papel !== "ADMIN") {
    const erro = new Error("Acesso permitido apenas para administradores");
    erro.status = 403;
    return next(erro);
  }
  next();
}
