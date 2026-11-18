import { z } from "zod";

// #anotações: Zod rejeita nota em texto, decimal ou fora de 1 a 5.
export const criarAvaliacaoSchema = z.object({
  nota: z.number().int().min(1).max(5),
  comentario: z.string().trim().nullable().optional(),
}).strict();

// #anotações: partial permite editar só um campo; refine rejeita um corpo vazio.
export const atualizarAvaliacaoSchema = criarAvaliacaoSchema.partial()
  .refine((dados) => Object.keys(dados).length > 0, "Informe ao menos um campo para atualizar");
