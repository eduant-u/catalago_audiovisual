import { Playfair_Display, Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { usuarioAtual } from "@/lib/sessao";
import { sair } from "./actions/auth";

const titulo = Playfair_Display({ subsets: ["latin"], variable: "--font-titulo" });
const texto = Inter({ subsets: ["latin"] });

export const metadata = {
  title: { default: "CINÉRIE | Filmes, séries e opiniões", template: "%s | CINÉRIE" },
  description: "Descubra, avalie e compartilhe suas obras favoritas.",
};

export default async function RootLayout({ children }) {
  const usuario = await usuarioAtual();

  return (
    <html lang="pt-BR" className={titulo.variable}>
      <body className={texto.className}>
        <header className="flex items-center justify-between border-b border-neutral-200 bg-[#f7f4ee] px-8 py-4">
          <div className="flex items-center gap-8">
            <Link href="/" className="titulo text-2xl tracking-[0.25em]">
              CINÉRIE
            </Link>
            <Link href="/" className="text-sm text-neutral-600 hover:text-black">
              Início
            </Link>
            <Link href="/obras" className="text-sm text-neutral-600 hover:text-black">
              Obras
            </Link>
            {usuario?.papel === "ADMIN" && (
              <Link href="/admin/obras" className="text-sm text-neutral-600 hover:text-black">
                Painel admin
              </Link>
            )}
          </div>
          <div className="flex items-center gap-4 text-sm">
            {usuario ? (
              <>
                <span>{usuario.nome}</span>
                <form action={sair}>
                  <button className="rounded-full border border-neutral-300 px-4 py-1.5 hover:bg-white">
                    Sair
                  </button>
                </form>
              </>
            ) : (
              <>
                <Link href="/login" className="hover:underline">Entrar</Link>
                <Link href="/cadastro" className="rounded-full bg-neutral-900 px-4 py-1.5 text-white">
                  Cadastrar
                </Link>
              </>
            )}
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
