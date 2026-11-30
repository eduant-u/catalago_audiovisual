"use client";

import { useState } from "react";
import { editarAvaliacao, excluirAvaliacao } from "@/app/actions/avaliacoes";

export default function MinhaAvaliacao({ avaliacao, obraId }) {
  const [editando, setEditando] = useState(false);

  if (!editando) {
    return (
      <div className="mt-3 flex gap-3">
        <button onClick={() => setEditando(true)}
          className="rounded-full border border-white/30 px-4 py-1 text-sm text-white hover:bg-white/10">
          Editar
        </button>
        <form action={excluirAvaliacao}>
          <input type="hidden" name="id" value={avaliacao.id} />
          <input type="hidden" name="obraId" value={obraId} />
          <button className="rounded-full border border-red-300/50 px-4 py-1 text-sm text-red-200 hover:bg-red-500/20">
            Excluir
          </button>
        </form>
      </div>
    );
  }

  return (
    <form
      action={async (formData) => {
        await editarAvaliacao(formData);
        setEditando(false);
      }}
      className="mt-3 space-y-2"
    >
      <input type="hidden" name="id" value={avaliacao.id} />
      <input type="hidden" name="obraId" value={obraId} />
      <select name="nota" defaultValue={avaliacao.nota}
        className="rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900">
        {[5, 4, 3, 2, 1].map((n) => (
          <option key={n} value={n}>{"★".repeat(n)} ({n})</option>
        ))}
      </select>
      <textarea name="comentario" rows={2} defaultValue={avaliacao.comentario || ""}
        className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900" />
      <div className="flex gap-3">
        <button className="rounded-full bg-white px-4 py-1 text-sm text-neutral-900">Salvar</button>
        <button type="button" onClick={() => setEditando(false)}
          className="rounded-full border border-white/30 px-4 py-1 text-sm text-white">
          Cancelar
        </button>
      </div>
    </form>
  );
}
