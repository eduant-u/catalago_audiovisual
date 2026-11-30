"use client";

import { useActionState } from "react";
import Link from "next/link";
import { cadastrar } from "@/app/actions/auth";
import AuthShell from "@/components/AuthShell";

export default function CadastroPage() {
  const [estado, acao, pendente] = useActionState(cadastrar, null);

  return (
    <AuthShell variante="cadastro">
      <h1 className="titulo text-4xl">Crie sua conta</h1>
      <p className="mt-2 text-sm text-neutral-500">
        Participe da nossa comunidade, avalie filmes e séries e compartilhe suas opiniões.
      </p>
      <form action={acao} className="mt-8 space-y-4">
        <label className="block text-sm">
          Nome
          <input name="nome" required placeholder="Seu nome completo"
            className="mt-1 w-full rounded-xl border border-neutral-300 bg-white px-4 py-3" />
        </label>
        <label className="block text-sm">
          E-mail
          <input name="email" type="email" required placeholder="seuemail@exemplo.com"
            className="mt-1 w-full rounded-xl border border-neutral-300 bg-white px-4 py-3" />
        </label>
        <label className="block text-sm">
          Senha (mínimo 6 caracteres)
          <input name="senha" type="password" minLength={6} required placeholder="Crie uma senha segura"
            className="mt-1 w-full rounded-xl border border-neutral-300 bg-white px-4 py-3" />
        </label>
        {estado?.erro && <p className="text-sm text-red-600">{estado.erro}</p>}
        <button disabled={pendente}
          className="w-full rounded-full bg-neutral-900 py-3 text-white disabled:opacity-60">
          {pendente ? "Cadastrando..." : "Cadastrar →"}
        </button>
      </form>
      <p className="mt-6 text-center text-sm">
        Já tem uma conta? <Link href="/login" className="underline">Fazer login</Link>
      </p>
    </AuthShell>
  );
}
