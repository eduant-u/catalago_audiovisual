import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-6 py-24 text-center">
      <p className="titulo text-7xl">404</p>
      <h1 className="titulo mt-4 text-3xl">Obra não encontrada</h1>
      <p className="mt-3 text-neutral-500">
        Parece que esta página não existe ou foi removida do nosso catálogo.
      </p>
      <Link href="/obras" className="mt-8 inline-block rounded-full bg-neutral-900 px-6 py-3 text-sm text-white">
        ← Voltar para o catálogo
      </Link>
    </main>
  );
}
