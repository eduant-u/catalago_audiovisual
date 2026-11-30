import bcrypt from "bcrypt";
import { registerSchema } from "../src/schemas/auth.schema.js";
import prisma from "../src/lib/prisma.js";

async function main() {
  // #anotações: dados do ADMIN vêm do ambiente, sem senha fixa no código.
  const resultado = registerSchema.safeParse({
    nome: process.env.SEED_ADMIN_NOME,
    email: process.env.SEED_ADMIN_EMAIL,
    senha: process.env.SEED_ADMIN_SENHA,
  });
  if (!resultado.success) {
    throw new Error("Configure SEED_ADMIN_NOME, SEED_ADMIN_EMAIL e SEED_ADMIN_SENHA válidos para executar o seed.");
  }
  const { nome, email, senha } = resultado.data;
  const existente = await prisma.usuario.findUnique({ where: { email } });
  if (existente && existente.papel !== "ADMIN") {
    throw new Error("O email do seed já pertence a um USER. Use outro email; o seed não promove contas existentes.");
  }

  // Não redefine a senha nem altera dados de um ADMIN que já existe.
  if (!existente) {
    await prisma.usuario.create({
      data: { nome, email, senha: await bcrypt.hash(senha, 10), papel: "ADMIN" },
    });
  }

  const obras = [
    { titulo: "Central do Brasil", descricao: "Uma viagem pelo Brasil e seus encontros.", ano: 1998 },
    { titulo: "O Auto da Compadecida", descricao: "As aventuras de João Grilo e Chicó.", ano: 2000 },
    { titulo: "Cidade de Deus", descricao: "Histórias de moradores de uma comunidade carioca.", ano: 2002 },
  ];
  // #anotações: consulta antes de criar para não repetir as obras a cada subida.
  for (const obra of obras) {
    const encontrada = await prisma.obra.findFirst({ where: { titulo: obra.titulo, ano: obra.ano } });
    if (!encontrada) await prisma.obra.create({ data: obra });
  }
  console.log("Seed concluído: ADMIN e obras de demonstração disponíveis.");
}

try {
  await main();
} catch (erro) {
  console.error(erro.message.startsWith("Configure ") || erro.message.startsWith("O email ")
    ? erro.message : "Falha ao executar o seed.");
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
