import { exigirAdmin } from "@/lib/sessao";
import { criarObra } from "@/app/actions/obras";
import FormObra from "@/components/FormObra";

export const metadata = { title: "Nova obra" };

export default async function NovaObraPage() {
  await exigirAdmin();
  return (
    <main className="mx-auto max-w-5xl px-8 py-10">
      <h1 className="titulo text-4xl">Nova obra</h1>
      <p className="mt-1 text-sm text-neutral-500">Cadastre um novo filme, série ou documentário.</p>
      <FormObra acao={criarObra} />
    </main>
  );
}
