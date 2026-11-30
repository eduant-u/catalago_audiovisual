const API = "http://localhost:3001";
const email = process.env.ADMIN_EMAIL;
const senha = process.env.ADMIN_SENHA;

const obras = [
  { titulo: "La La Land", ano: 2016, descricao: "Uma atriz e um pianista de jazz se apaixonam em Los Angeles." },
  { titulo: "Interestelar", ano: 2014, descricao: "Exploradores atravessam um buraco de minhoca em busca de um novo lar." },
  { titulo: "Parasita", ano: 2019, descricao: "Uma família pobre se infiltra na vida de uma família rica." },
  { titulo: "Clube da Luta", ano: 1999, descricao: "Um homem insone cria um clube secreto de lutas." },
  { titulo: "Matrix", ano: 1999, descricao: "Um hacker descobre que a realidade é uma simulação." },
  { titulo: "O Grande Hotel Budapeste", ano: 2014, descricao: "As aventuras de um concierge lendário em um hotel de luxo." },
  { titulo: "Oppenheimer", ano: 2023, descricao: "A história do físico por trás da bomba atômica." },
  { titulo: "Duna", ano: 2021, descricao: "Um jovem herdeiro é levado a um planeta desértico e perigoso." },
  { titulo: "O Senhor dos Anéis: A Sociedade do Anel", ano: 2001, descricao: "Um hobbit parte em uma jornada para destruir um anel poderoso." },
  { titulo: "Titanic", ano: 1997, descricao: "Um romance a bordo do transatlântico que naufragou em 1912." },
  { titulo: "A Viagem de Chihiro", ano: 2001, descricao: "Uma menina entra em um mundo de espíritos para salvar os pais." },
  { titulo: "Pulp Fiction", ano: 1994, descricao: "Histórias de criminosos de Los Angeles se cruzam." },
  { titulo: "O Poderoso Chefão", ano: 1972, descricao: "A saga de uma família mafiosa e a sucessão do poder." },
  { titulo: "Forrest Gump", ano: 1994, descricao: "Um homem de bom coração atravessa décadas da história americana." },
  { titulo: "Tropa de Elite", ano: 2007, descricao: "Um capitão do BOPE enfrenta o tráfico no Rio de Janeiro." },
  { titulo: "Ainda Estou Aqui", ano: 2024, descricao: "Uma mulher reconstrói a vida após o desaparecimento do marido na ditadura." },
];

async function main() {
  const login = await fetch(`${API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, senha }),
  });
  if (!login.ok) {
    console.log("Falha no login do admin:", login.status, await login.text());
    return;
  }
  const { token } = await login.json();

  const existentes = await (await fetch(`${API}/obras`)).json();
  const jaTem = new Set(existentes.map((o) => `${o.titulo}|${o.ano}`));

  for (const obra of obras) {
    if (jaTem.has(`${obra.titulo}|${obra.ano}`)) {
      console.log("Já existe:", obra.titulo);
      continue;
    }
    const r = await fetch(`${API}/obras`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(obra),
    });
    console.log(r.ok ? "Criada:" : `Erro ${r.status}:`, obra.titulo);
  }
}

main();
