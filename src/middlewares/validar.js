export default function validar(schema) {
  return (req, res, next) => {
    const resultado = schema.safeParse(req.body);
    if (!resultado.success) {
      const erro = new Error("Dados inválidos");
      erro.status = 400;
      erro.detalhes = resultado.error.issues.map(({ path, message }) => ({ path, message }));
      return next(erro);
    }
    // #anotações: o controller recebe os dados já validados pelo schema da rota.
    req.body = resultado.data;
    next();
  };
}
