"use server";

import { revalidatePath } from "next/cache";
import { api } from "@/lib/api";
import { exigirLogin } from "@/lib/sessao";

export async function criarAvaliacao(estado, formData) {
  await exigirLogin();
  const obraId = formData.get("obraId");
  const corpo = { nota: Number(formData.get("nota")) };
  const comentario = formData.get("comentario");
  if (comentario) corpo.comentario = comentario;

  const r = await api(`/obras/${obraId}/avaliacoes`, { method: "POST", body: corpo, auth: true });
  if (!r.ok) return { erro: r.dados?.erro || "Não foi possível avaliar" };
  revalidatePath(`/obras/${obraId}`);
  return { ok: true };
}

export async function editarAvaliacao(formData) {
  await exigirLogin();
  const id = formData.get("id");
  const obraId = formData.get("obraId");
  const comentario = formData.get("comentario");
  const corpo = { nota: Number(formData.get("nota")), comentario: comentario || null };

  await api(`/avaliacoes/${id}`, { method: "PUT", body: corpo, auth: true });
  revalidatePath(`/obras/${obraId}`);
}

export async function excluirAvaliacao(formData) {
  await exigirLogin();
  const id = formData.get("id");
  const obraId = formData.get("obraId");
  await api(`/avaliacoes/${id}`, { method: "DELETE", auth: true });
  revalidatePath(`/obras/${obraId}`);
}
