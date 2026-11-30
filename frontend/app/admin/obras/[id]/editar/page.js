import { notFound } from "next/navigation";
import { api } from "@/lib/api";
import { exigirAdmin } from "@/lib/sessao";
import { atualizarObra } from "@/app/actions/obras";
import FormObra from "@/components/FormObra";

export const metadata = { title: "Editar obra" };

export default async function EditarObraPage({ params }) {
  await exigirAdmin();
  const { id } = await params;
  const r = await api(`/obras/${id}`);
  if (!r.ok) notFound();

  return (
    <main className="mx-auto max-w-5xl px-8 py-10">
      <h1 className="titulo text-4xl">Editar obra</h1>
      <p className="mt-1 text-sm text-neutral-500">Atualize as informações da obra.</p>
      <FormObra acao={atualizarObra} obra={r.dados} />
    </main>
  );
}
