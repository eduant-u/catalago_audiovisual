"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { api } from "@/lib/api";

export async function entrar(estado, formData) {
  const r = await api("/auth/login", {
    method: "POST",
    body: { email: formData.get("email"), senha: formData.get("senha") },
  });
  if (!r.ok) return { erro: r.dados?.erro || "Não foi possível entrar" };

  const store = await cookies();
  store.set("token", r.dados.token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7,
  });
  redirect("/");
}

export async function cadastrar(estado, formData) {
  const r = await api("/auth/register", {
    method: "POST",
    body: {
      nome: formData.get("nome"),
      email: formData.get("email"),
      senha: formData.get("senha"),
    },
  });
  if (!r.ok) return { erro: r.dados?.erro || "Não foi possível cadastrar" };
  redirect("/login");
}

export async function sair() {
  const store = await cookies();
  store.delete("token");
  redirect("/");
}
