import "dotenv/config";
import { mkdirSync, openSync, closeSync } from "node:fs";
import { dirname, resolve } from "node:path";

const url = process.env.DATABASE_URL;
if (!url?.startsWith("file:") || !url.slice(5).trim()) {
  throw new Error("Configure DATABASE_URL com o caminho do banco SQLite (file:...).");
}
const caminho = resolve(url.slice(5));
mkdirSync(dirname(caminho), { recursive: true });
// Abre em append: cria um banco vazio se faltar e preserva os dados existentes.
closeSync(openSync(caminho, "a"));
