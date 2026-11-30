"use client";

import { useActionState } from "react";
import Link from "next/link";
import { entrar } from "@/app/actions/auth";
import AuthShell from "@/components/AuthShell";

export default function LoginPage() {
  const [estado, acao, pendente] = useActionState(entrar, null);

  return (
    <AuthShell variante="login">
      <h1 className="titulo text-4xl">Faça login</h1>
      <p className="mt-2 text-sm text-neutral-500">
        Acesse sua conta para participar da comunidade, avaliar filmes e séries.
      </p>
      <form action={acao} className="mt-8 space-y-4">
        <label className="block text-sm">
          E-mail
          <input name="email" type="email" required placeholder="seuemail@exemplo.com"
            className="mt-1 w-full rounded-xl border border-neutral-300 bg-white px-4 py-3" />
        </label>
        <label className="block text-sm">
          Senha
          <input name="senha" type="password" required placeholder="Sua senha"
            className="mt-1 w-full rounded-xl border border-neutral-300 bg-white px-4 py-3" />
        </label>
        {estado?.erro && <p className="text-sm text-red-600">{estado.erro}</p>}
        <button disabled={pendente}
          className="w-full rounded-full bg-neutral-900 py-3 text-white disabled:opacity-60">
          {pendente ? "Entrando..." : "Fazer login →"}
        </button>
      </form>
      <p className="mt-6 text-center text-sm">
        Ainda não tem uma conta?{" "}
        <Link href="/cadastro" className="underline">Cadastre-se</Link>
      </p>
    </AuthShell>
  );
}
