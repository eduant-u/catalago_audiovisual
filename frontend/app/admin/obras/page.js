import Link from "next/link";
import { api } from "@/lib/api";
import { exigirAdmin } from "@/lib/sessao";
import { excluirObra } from "@/app/actions/obras";

export const metadata = { title: "Painel admin" };

export default async function AdminObrasPage() {
  await exigirAdmin();
  const r = await api("/obras");
  const obras = r.ok ? r.dados : [];

  return (
    <main className="mx-auto max-w-5xl px-8 py-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="titulo text-4xl">Obras</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Cadastre, edite ou remova filmes, séries e documentários.
          </p>
        </div>
        <Link href="/admin/obras/nova" className="rounded-full bg-neutral-900 px-5 py-3 text-sm text-white">
          + Nova obra
        </Link>
      </div>

      <div className="mt-8 overflow-hidden rounded-2xl border border-neutral-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-neutral-50 text-xs uppercase text-neutral-500">
            <tr>
              <th className="px-4 py-3">Título</th>
              <th className="px-4 py-3">Ano</th>
              <th className="px-4 py-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {obras.map((obra) => (
              <tr key={obra.id} className="border-t border-neutral-100">
                <td className="px-4 py-3">{obra.titulo}</td>
                <td className="px-4 py-3">{obra.ano}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <Link href={`/admin/obras/${obra.id}/editar`}
                      className="rounded-full border border-neutral-300 px-4 py-1">
                      Editar
                    </Link>
                    <form action={excluirObra}>
                      <input type="hidden" name="id" value={obra.id} />
                      <button className="rounded-full border border-red-200 px-4 py-1 text-red-600">
                        Excluir
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
