import { z } from "zod";

export const criarObraSchema = z.object({
  titulo: z.string().trim().min(1),
  descricao: z.string().optional(),
  ano: z.number().int().min(1888).max(2147483647).optional(),
});

export const atualizarObraSchema = criarObraSchema.partial()
  .refine((dados) => Object.keys(dados).length > 0, "Informe ao menos um campo para atualizar");
