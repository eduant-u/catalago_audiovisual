import Link from "next/link";
import { api } from "@/lib/api";
import Poster from "@/components/Poster";

const POSICOES = [
  { pos: "left-[2%] top-[6%]", rot: -12, w: 150, delay: "0s" },
  { pos: "left-[14%] top-[40%]", rot: 8, w: 110, delay: "0.8s", longe: true },
  { pos: "left-[5%] top-[62%]", rot: 6, w: 140, delay: "1.6s" },
  { pos: "left-[20%] top-[10%]", rot: -6, w: 95, delay: "2.2s", longe: true },
  { pos: "left-[22%] top-[70%]", rot: 10, w: 115, delay: "0.4s" },
  { pos: "right-[2%] top-[8%]", rot: 11, w: 150, delay: "0.6s" },
  { pos: "right-[15%] top-[42%]", rot: -8, w: 110, delay: "1.4s", longe: true },
  { pos: "right-[6%] top-[62%]", rot: -9, w: 140, delay: "1.8s" },
  { pos: "right-[21%] top-[10%]", rot: 7, w: 95, delay: "2.6s", longe: true },
  { pos: "right-[24%] top-[72%]", rot: -7, w: 115, delay: "1s" },
  { pos: "left-[36%] top-[82%]", rot: 4, w: 90, delay: "3s", longe: true },
  { pos: "right-[36%] top-[84%]", rot: -4, w: 90, delay: "3.4s", longe: true },
];

export const metadata = { title: "Início" };

export default async function Home() {
  const r = await api("/obras");
  const obras = r.ok ? r.dados : [];

  return (
    <main className="relative min-h-[calc(100vh-73px)] overflow-hidden bg-[radial-gradient(ellipse_at_center,#fffaf2,#f7f4ee_60%,#efe6d8)]">
      {obras.slice(0, POSICOES.length).map((obra, i) => {
        const p = POSICOES[i];
        return (
          <Link
            key={obra.id}
            href={`/obras/${obra.id}`}
            className={`flutuando absolute hidden md:block ${p.pos} ${p.longe ? "opacity-60 blur-[1.5px]" : ""}`}
            style={{ width: p.w, "--rot": `${p.rot}deg`, animationDelay: p.delay }}
          >
            <Poster obra={obra} sizes="150px" className="aspect-[2/3] rounded-xl shadow-2xl" />
          </Link>
        );
      })}

      <section className="relative z-10 mx-auto flex min-h-[calc(100vh-73px)] max-w-2xl flex-col items-center justify-center px-6 text-center">
        <p className="text-xs uppercase tracking-[0.35em] text-neutral-500">
          Filmes • Séries • Opiniões
        </p>
        <h1 className="titulo mt-6 text-5xl leading-tight md:text-6xl">
          Toda história merece uma <em>opinião.</em>
        </h1>
        <p className="mt-5 text-neutral-600">
          Descubra, avalie e compartilhe suas obras favoritas com uma comunidade que também ama boas histórias.
        </p>
        <form action="/obras" className="mt-8 flex w-full max-w-xl gap-2">
          <input
            name="busca"
            placeholder="Buscar filmes, séries ou documentários..."
            className="w-full rounded-full border border-neutral-300 bg-white px-6 py-3 text-sm shadow-sm"
          />
          <button className="rounded-full bg-neutral-900 px-6 py-3 text-sm text-white">Buscar</button>
        </form>
        <Link href="/obras" className="mt-6 text-sm underline">
          Ver todo o catálogo
        </Link>
      </section>
    </main>
  );
}
