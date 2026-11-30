"use client";

import { useState } from "react";
import Link from "next/link";
import Poster from "@/components/Poster";

export default function CatalogoCliente({ obras, buscaInicial = "" }) {
  const [busca, setBusca] = useState(buscaInicial);

  const filtradas = obras.filter((obra) =>
    obra.titulo.toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <div>
      <input
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
        placeholder="Buscar filmes..."
        className="w-full max-w-md rounded-full border border-neutral-300 bg-white px-5 py-3 text-sm"
      />

      {filtradas.length === 0 ? (
        <p className="mt-10 text-neutral-500">Nenhuma obra encontrada.</p>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-6 md:grid-cols-4 lg:grid-cols-5">
          {filtradas.map((obra) => (
            <Link key={obra.id} href={`/obras/${obra.id}`} className="group block">
              <Poster
                obra={obra}
                sizes="(max-width: 768px) 50vw, 20vw"
                className="aspect-[2/3] rounded-2xl shadow-md transition duration-300 group-hover:-translate-y-1 group-hover:shadow-xl"
              />
              <h3 className="titulo mt-3 text-lg leading-tight">{obra.titulo}</h3>
              {obra.ano && <p className="text-sm text-neutral-500">{obra.ano}</p>}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
