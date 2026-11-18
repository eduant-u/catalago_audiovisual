import express from "express";
import cors from "cors";
import { CORS_ORIGINS } from "./config/env.js";
import authRoutes from "./routes/auth.routes.js";
import obrasRoutes from "./routes/obras.routes.js";
import avaliacoesRoutes from "./routes/avaliacoes.routes.js";
import errorHandler from "./middlewares/errorHandler.js";

const app = express();

// #anotações: CORS libera as origens do frontend configuradas no ambiente.
app.use(cors({
  origin(origin, callback) {
    // Clientes como Insomnia e chamadas servidor-servidor não enviam Origin.
    if (!origin || CORS_ORIGINS.includes(origin)) return callback(null, true);
    const erro = new Error("Origem não permitida pelo CORS");
    erro.status = 403;
    return callback(erro);
  },
}));
app.use(express.json());

app.get("/health", (req, res) => res.json({ status: "ok" }));
// #anotações: cada grupo encaminha a requisição para seu arquivo de rotas.
app.use("/auth", authRoutes);
app.use("/obras", obrasRoutes);
app.use("/avaliacoes", avaliacoesRoutes);

app.use((req, res, next) => {
  const erro = new Error("Rota não encontrada");
  erro.status = 404;
  next(erro);
});
// #anotações: o tratamento de erros fica por último para receber next(erro).
app.use(errorHandler);

export default app;
