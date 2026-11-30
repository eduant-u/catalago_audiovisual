export default function AuthShell({ variante, children }) {
  const fundos = {
    login: "linear-gradient(135deg,#05070d 0%,#1a1020 55%,#c2622b 150%)",
    cadastro: "linear-gradient(160deg,#2a2140 0%,#7a3f6b 55%,#f08a4b 100%)",
  };

  const painel = (
    <div
      className="relative hidden min-h-[460px] flex-col items-center justify-center rounded-[1.6rem] p-10 text-center text-white md:flex"
      style={{ background: fundos[variante === "login" ? "cadastro" : "login"] }}
    >
      <span className="titulo text-4xl tracking-[0.3em]">CINÉRIE</span>
      <span className="mt-3 text-[11px] uppercase tracking-[0.35em] text-white/70">
        Filmes • Séries • Opiniões
      </span>
      <p className="titulo mt-10 max-w-xs text-2xl italic leading-snug text-white/90">
        Toda história merece uma opinião.
      </p>
    </div>
  );

  const conteudo = <div className="flex flex-col justify-center px-4 py-6 md:px-8">{children}</div>;

  return (
    <div
      className="flex min-h-[calc(100vh-73px)] items-center justify-center p-6"
      style={{ background: fundos[variante] }}
    >
      <div className="grid w-full max-w-4xl gap-4 rounded-[2rem] bg-[#f8f5ef] p-4 shadow-2xl md:grid-cols-2">
        {variante === "login" ? (
          <>
            {painel}
            {conteudo}
          </>
        ) : (
          <>
            {conteudo}
            {painel}
          </>
        )}
      </div>
    </div>
  );
}
