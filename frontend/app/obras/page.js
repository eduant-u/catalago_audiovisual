import { api } from "@/lib/api";
import CatalogoCliente from "@/components/CatalogoCliente";

export const metadata = { title: "Catálogo" };

export default async function ObrasPage({ searchParams }) {
  const { busca } = await searchParams;
  const r = await api("/obras");
  const obras = r.ok ? r.dados : [];

  return (
    <main className="mx-auto max-w-7xl px-8 py-10">
      <p className="text-xs uppercase tracking-[0.3em] text-neutral-500">Catálogo</p>
      <h1 className="titulo mt-2 text-5xl">Descubra novas histórias.</h1>
      <p className="mb-8 mt-2 text-neutral-500">Filmes que marcam, ideias que ficam.</p>
      {!r.ok && (
        <p className="mb-6 text-sm text-red-600">Não foi possível carregar as obras agora.</p>
      )}
      <CatalogoCliente obras={obras} buscaInicial={busca || ""} />
    </main>
  );
}
