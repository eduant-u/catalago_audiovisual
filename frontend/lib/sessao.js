import { redirect } from "next/navigation";
import { api, getToken } from "./api";

export async function usuarioAtual() {
  const token = await getToken();
  if (!token) return null;
  const r = await api("/auth/me", { auth: true });
  return r.ok ? r.dados.usuario : null;
}

export async function exigirLogin() {
  const usuario = await usuarioAtual();
  if (!usuario) redirect("/login");
  return usuario;
}

export async function exigirAdmin() {
  const usuario = await exigirLogin();
  if (usuario.papel !== "ADMIN") redirect("/");
  return usuario;
}
