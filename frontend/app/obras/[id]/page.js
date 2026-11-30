import Link from "next/link";
import { notFound } from "next/navigation";
import { api } from "@/lib/api";
import { usuarioAtual } from "@/lib/sessao";
import Poster from "@/components/Poster";
import FormAvaliacao from "@/components/FormAvaliacao";
import MinhaAvaliacao from "@/components/MinhaAvaliacao";

export async function generateMetadata({ params }) {
  const { id } = await params;
  const r = await api(`/obras/${id}`);
  return { title: r.ok ? r.dados.titulo : "Obra" };
}

export default async function ObraPage({ params }) {
  const { id } = await params;

  const rObra = await api(`/obras/${id}`);
  if (!rObra.ok) notFound();
  const obra = rObra.dados;

  const rAval = await api(`/obras/${id}/avaliacoes`);
  const avaliacoes = rAval.ok ? rAval.dados : [];
  const usuario = await usuarioAtual();

  const media = avaliacoes.length
    ? (avaliacoes.reduce((soma, a) => soma + a.nota, 0) / avaliacoes.length).toFixed(1)
    : null;
  const percentual = media ? (Number(media) / 5) * 100 : 0;
  const jaAvaliou = usuario && avaliacoes.some((a) => a.usuario?.id === usuario.id);

  return (
    <div className="min-h-[calc(100vh-73px)] bg-gradient-to-b from-[#2a2140] via-[#6e3d5c] to-[#1b1530] text-white">
      <main className="mx-auto max-w-5xl px-8 py-10">
        <Link href="/obras" className="text-sm text-white/70 hover:text-white">← Voltar</Link>

        <section className="mt-6 flex flex-col gap-8 md:flex-row md:items-start">
          <Poster
            obra={obra}
            sizes="260px"
            priority
            className="aspect-[2/3] w-full max-w-[260px] rounded-2xl shadow-2xl"
          />
          <div className="flex-1">
            <h1 className="titulo text-5xl md:text-6xl">{obra.titulo}</h1>
            {obra.ano && <p className="mt-2 text-white/70">{obra.ano}</p>}
            <p className="mt-6 max-w-xl leading-relaxed text-white/85">
              {obra.descricao || "Sem descrição cadastrada."}
            </p>
          </div>
          <div className="flex flex-col items-center md:items-end">
            <div
              className="flex h-36 w-36 items-center justify-center rounded-full"
              style={{
                background: `conic-gradient(#f5c04a ${percentual}%, rgba(255,255,255,0.18) 0)`,
              }}
            >
              <div className="flex h-[7.6rem] w-[7.6rem] flex-col items-center justify-center rounded-full bg-[#2a2140]">
                <span className="titulo text-4xl">{media ?? "–"}</span>
                <span className="text-xs text-white/60">de 5</span>
              </div>
            </div>
            <p className="mt-2 text-sm text-white/70">
              Média de {avaliacoes.length} {avaliacoes.length === 1 ? "avaliação" : "avaliações"}
            </p>
          </div>
        </section>

        <section className="mt-12 grid gap-6 rounded-3xl bg-white/10 p-6 backdrop-blur md:grid-cols-[1fr_320px]">
          <div>
            <h2 className="titulo text-3xl">Avaliações</h2>
            {avaliacoes.length === 0 && (
              <p className="mt-4 text-white/70">Ainda não há avaliações. Seja a primeira pessoa!</p>
            )}
            <ul className="mt-4 space-y-4">
              {avaliacoes.map((a) => (
                <li key={a.id} className="rounded-2xl bg-white/10 p-5">
                  <div className="flex items-center justify-between">
                    <strong>{a.usuario?.nome}</strong>
                    <span className="text-amber-300">{"★".repeat(a.nota)}</span>
                  </div>
                  {a.comentario && <p className="mt-2 text-white/85">{a.comentario}</p>}
                  {usuario?.id === a.usuario?.id && (
                    <MinhaAvaliacao avaliacao={a} obraId={obra.id} />
                  )}
                </li>
              ))}
            </ul>
          </div>

          <aside>
            {!usuario && (
              <p className="rounded-2xl bg-white/10 p-5 text-sm">
                <Link href="/login" className="underline">Faça login</Link> para avaliar esta obra.
              </p>
            )}
            {usuario && !jaAvaliou && (
              <div className="text-neutral-900">
                <FormAvaliacao obraId={obra.id} />
              </div>
            )}
            {usuario && jaAvaliou && (
              <p className="rounded-2xl bg-white/10 p-5 text-sm">
                Você já avaliou esta obra. Use os botões na sua avaliação para editar ou excluir.
              </p>
            )}
          </aside>
        </section>
      </main>
    </div>
  );
}
