import Image from "next/image";

const GRADIENTES = [
  "linear-gradient(160deg,#2a2140 0%,#6b3f7a 55%,#f08a4b 100%)",
  "linear-gradient(160deg,#10162f 0%,#2f4a7a 60%,#e9a35b 100%)",
  "linear-gradient(160deg,#1f1b2e 0%,#7a2f4a 55%,#f0b36b 100%)",
  "linear-gradient(160deg,#142a2a 0%,#2f6b5f 60%,#e0c27a 100%)",
  "linear-gradient(160deg,#2b1a14 0%,#8a4a2a 60%,#f2d08a 100%)",
];

export default function Poster({ obra, sizes = "20vw", priority = false, className = "" }) {
  const fundo = GRADIENTES[obra.id % GRADIENTES.length];

  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: fundo }}>
      {obra.posterUrl ? (
        <Image
          src={obra.posterUrl}
          alt={`Pôster de ${obra.titulo}`}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
      ) : (
        <div className="absolute inset-0 flex flex-col justify-end p-4">
          <span className="text-[10px] uppercase tracking-[0.3em] text-white/60">Cinérie</span>
          <span className="titulo mt-1 text-xl leading-tight text-white">{obra.titulo}</span>
        </div>
      )}
    </div>
  );
}
