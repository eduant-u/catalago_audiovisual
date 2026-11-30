import { z } from "zod";

export const registerSchema = z.object({
  nome: z.string().trim().min(1),
  email: z.string().trim().email(),
  senha: z.string().min(6).refine((senha) => Buffer.byteLength(senha, "utf8") <= 72, "Senha deve ter no máximo 72 bytes"),
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  senha: z.string().min(1).refine((senha) => Buffer.byteLength(senha, "utf8") <= 72, "Senha deve ter no máximo 72 bytes"),
});
