import "dotenv/config";

if (!process.env.DATABASE_URL?.startsWith("file:")) {
  throw new Error("Configure DATABASE_URL com o caminho do banco SQLite (file:...).");
}
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error("Configure JWT_SECRET com pelo menos 32 caracteres aleatórios.");
}
const port = Number(process.env.PORT || 3001);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT deve ser um inteiro entre 1 e 65535.");
}
if (process.env.NODE_ENV === "production" && !process.env.CORS_ORIGIN?.trim()) {
  throw new Error("Configure CORS_ORIGIN com a origem do frontend em produção.");
}

export const PORT = port;
export const JWT_SECRET = process.env.JWT_SECRET;
export const DATABASE_URL = process.env.DATABASE_URL;
export const CORS_ORIGINS = (process.env.CORS_ORIGIN || "http://localhost:3000")
  .split(",").map((origin) => origin.trim()).filter(Boolean);

for (const origin of CORS_ORIGINS) {
  const url = new URL(origin);
  if (!["http:", "https:"].includes(url.protocol) || url.origin !== origin) {
    throw new Error("CORS_ORIGIN deve conter origens HTTP/HTTPS sem caminho ou barra final.");
  }
}
