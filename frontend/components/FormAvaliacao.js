"use client";

import { useActionState } from "react";
import { criarAvaliacao } from "@/app/actions/avaliacoes";

export default function FormAvaliacao({ obraId }) {
  const [estado, acao, pendente] = useActionState(criarAvaliacao, null);

  return (
    <form action={acao} className="space-y-3 rounded-2xl border border-neutral-200 bg-white p-5">
      <h3 className="titulo text-xl">Avaliar esta obra</h3>
      <input type="hidden" name="obraId" value={obraId} />
      <label className="block text-sm">
        Nota
        <select name="nota" defaultValue="5"
          className="mt-1 w-full rounded-xl border border-neutral-300 px-3 py-2">
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>{"★".repeat(n)} ({n})</option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        Comentário (opcional)
        <textarea name="comentario" rows={3}
          className="mt-1 w-full rounded-xl border border-neutral-300 px-3 py-2" />
      </label>
      {estado?.erro && <p className="text-sm text-red-600">{estado.erro}</p>}
      {estado?.ok && <p className="text-sm text-green-700">Avaliação enviada!</p>}
      <button disabled={pendente}
        className="rounded-full bg-neutral-900 px-6 py-2 text-sm text-white disabled:opacity-60">
        {pendente ? "Enviando..." : "Enviar avaliação"}
      </button>
    </form>
  );
}
