import { cookies } from "next/headers";

const API_URL = process.env.API_URL;

export async function getToken() {
  const store = await cookies();
  return store.get("token")?.value;
}

export async function api(caminho, { method = "GET", body, auth = false } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const token = await getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${caminho}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });

  let dados = null;
  if (res.status !== 204) {
    try {
      dados = await res.json();
    } catch {}
  }
  return { ok: res.ok, status: res.status, dados };
}
