"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { api } from "@/lib/api";
import { exigirAdmin } from "@/lib/sessao";

function lerCampos(formData) {
  const corpo = { titulo: formData.get("titulo") };
  const descricao = formData.get("descricao");
  const ano = formData.get("ano");
  if (descricao) corpo.descricao = descricao;
  if (ano) corpo.ano = Number(ano);
  return corpo;
}

export async function criarObra(estado, formData) {
  await exigirAdmin();
  const r = await api("/obras", { method: "POST", body: lerCampos(formData), auth: true });
  if (!r.ok) return { erro: r.dados?.erro || "Não foi possível salvar a obra" };
  revalidatePath("/"); revalidatePath("/obras");
  redirect("/admin/obras");
}

export async function atualizarObra(estado, formData) {
  await exigirAdmin();
  const id = formData.get("id");
  const r = await api(`/obras/${id}`, { method: "PUT", body: lerCampos(formData), auth: true });
  if (!r.ok) return { erro: r.dados?.erro || "Não foi possível salvar as alterações" };
  revalidatePath("/"); revalidatePath("/obras");
  revalidatePath(`/obras/${id}`);
  redirect("/admin/obras");
}

export async function excluirObra(formData) {
  await exigirAdmin();
  const id = formData.get("id");
  await api(`/obras/${id}`, { method: "DELETE", auth: true });
  revalidatePath("/"); revalidatePath("/obras");
  revalidatePath("/admin/obras");
  redirect("/admin/obras");
}
