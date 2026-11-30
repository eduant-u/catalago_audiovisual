"use client";

import { useActionState } from "react";
import Link from "next/link";

export default function FormObra({ acao, obra }) {
  const [estado, enviar, pendente] = useActionState(acao, null);

  return (
    <form action={enviar} className="mt-8 max-w-xl space-y-4">
      {obra && <input type="hidden" name="id" value={obra.id} />}
      <label className="block text-sm">
        Título *
        <input name="titulo" required defaultValue={obra?.titulo || ""}
          className="mt-1 w-full rounded-xl border border-neutral-300 bg-white px-4 py-3" />
      </label>
      <label className="block text-sm">
        Ano
        <input name="ano" type="number" min="1888" defaultValue={obra?.ano || ""}
          className="mt-1 w-full rounded-xl border border-neutral-300 bg-white px-4 py-3" />
      </label>
      <label className="block text-sm">
        Descrição / Sinopse
        <textarea name="descricao" rows={5} defaultValue={obra?.descricao || ""}
          className="mt-1 w-full rounded-xl border border-neutral-300 bg-white px-4 py-3" />
      </label>
      {estado?.erro && <p className="text-sm text-red-600">{estado.erro}</p>}
      <div className="flex gap-3">
        <Link href="/admin/obras" className="rounded-full border border-neutral-300 px-6 py-3 text-sm">
          Cancelar
        </Link>
        <button disabled={pendente}
          className="rounded-full bg-neutral-900 px-6 py-3 text-sm text-white disabled:opacity-60">
          {pendente ? "Salvando..." : obra ? "Salvar alterações" : "Salvar obra"}
        </button>
      </div>
    </form>
  );
}
