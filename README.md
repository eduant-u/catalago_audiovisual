# CINÉRIE — Catálogo audiovisual

Projeto full-stack da disciplina **Desenvolvimento de Sistemas Web**: um catálogo de filmes, séries e documentários em que usuários cadastrados avaliam as obras e administradores gerenciam o catálogo.

- **Back-end:** API REST em Node.js + Express, com Prisma e SQLite (raiz do repositório).
- **Front-end:** aplicação Next.js (App Router), na pasta `frontend/`.

## Links do projeto

| O quê | Endereço |
| --- | --- |
| Site (front-end, Vercel) | https://catalagoaudiovisual.vercel.app |
| API (back-end, Render) | https://catalago-audiovisual.onrender.com |
| Verificação da API | https://catalago-audiovisual.onrender.com/health |

> **Observações sobre o deploy gratuito**
>
> - A API na Render dorme depois de um tempo sem uso. A primeira requisição pode levar cerca de um minuto; abra o endereço de verificação acima para acordá-la.
> - O banco é um arquivo SQLite, e a hospedagem gratuita não garante disco persistente: os dados cadastrados podem ser perdidos quando o servidor reinicia. A cada subida, o comando `npm run start:deploy` aplica as migrações e executa o seed, que recria o administrador e três obras de demonstração.

## Integrantes

- Anny Stefany Gonçalves Dos Reis
- Eduardo Camilo Antunes

## Tecnologias

**Back-end:** Node.js 24, Express 5, Prisma 7, SQLite (adaptador better-sqlite3), Zod, bcrypt e JWT.

**Front-end:** Next.js 16 (App Router), React e Tailwind CSS.

## Funcionalidades

- **Qualquer visitante:** vê a página inicial, o catálogo (com busca) e o detalhe de cada obra, com a nota média e as avaliações.
- **Usuário cadastrado:** cria conta, faz login e cria, edita e exclui as **próprias** avaliações (nota de 1 a 5 e comentário opcional).
- **Administrador:** cria, edita e remove obras pelo painel `/admin/obras`.

## Estrutura do repositório

```text
.
├── src/                 API: rotas, middlewares, controllers, services, schemas
├── prisma/              schema, migrações e seed
├── scripts/             preparação do banco e carga de obras de exemplo
├── tests/               testes HTTP da API
└── frontend/            aplicação Next.js
    ├── app/             páginas, layout e Server Actions
    ├── components/      componentes (Server e Client)
    └── lib/             acesso à API e controle de sessão
```

## Arquitetura

### Back-end

O fluxo de uma requisição é:

```text
routes → middlewares → controllers → services → Prisma → SQLite
```

- **routes:** definem métodos, caminhos e a ordem dos middlewares.
- **middlewares:** autenticam (JWT), autorizam (administrador), validam o corpo (Zod) e tratam erros de forma centralizada.
- **controllers:** leem parâmetros e corpo, chamam o service e montam a resposta.
- **services:** contêm as regras de negócio (como a propriedade das avaliações) e as consultas ao banco.

Controllers e services são funções simples, com `try/catch` e `next(erro)`. O código tem comentários `// #anotações: ...` que explicam as etapas principais.

### Front-end

- **Server Components** buscam dados reais da API (`lib/api.js`): página inicial, catálogo, detalhe da obra e painel do administrador.
- **Client Components** cuidam da interação: filtro de busca do catálogo, formulário e edição de avaliações, formulário de obra e telas de login e cadastro.
- **Server Actions** (`app/actions/`) fazem login, cadastro, logout e as operações de criar, editar e remover obras e avaliações.
- **Autenticação:** o JWT emitido pela API é guardado em um cookie `httpOnly` e enviado à API no cabeçalho `Authorization: Bearer`.
- **Rotas protegidas:** `exigirLogin` e `exigirAdmin` (`lib/sessao.js`) redirecionam quem não está autenticado (ou não é administrador).
- **Otimizações:** `next/image` nos pôsteres, `next/link` na navegação e metadados de SEO por página.

## Como rodar localmente

Requisitos: Node.js 24 e npm.

### 1. Back-end (na raiz do projeto)

```bash
npm ci
cp .env.example .env
```

Preencha o `.env` conforme a tabela de variáveis abaixo. Para gerar uma chave JWT própria (não publique essa chave):

```bash
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Depois, prepare o cliente e o banco e inicie a API:

```bash
npm run build
npm run db:deploy
npm run db:seed
npm run dev
```

A API fica em `http://localhost:3001`. Confira em `http://localhost:3001/health`, que deve responder `{"status":"ok"}`. Esse endpoint verifica o processo HTTP, não a conexão com o banco.

- `db:deploy` cria diretórios e o arquivo SQLite se faltarem, sem truncar um banco existente, e aplica as migrações versionadas.
- `db:seed` cria um administrador e três obras de demonstração (Central do Brasil, O Auto da Compadecida e Cidade de Deus). Pode rodar novamente: não duplica obras com mesmo título e ano e não redefine a senha nem os dados de um administrador existente. Se o e-mail informado já pertencer a um usuário comum, o seed falha e pede outro e-mail, sem conceder privilégios a essa conta.
- `npm start` inicia somente o servidor; `npm run start:deploy` aplica as migrações, executa o seed e inicia.

### 2. Front-end (em outro terminal)

```bash
cd frontend
npm install
```

Crie o arquivo `frontend/.env.local` com:

```env
API_URL=http://localhost:3001
```

E inicie:

```bash
npm run dev
```

O site fica em `http://localhost:3000`.

## Variáveis de ambiente

### Back-end (`.env`, modelo em `.env.example`)

| Variável | Configuração |
| --- | --- |
| `DATABASE_URL` | Local: `file:./dev.db`. Produção: caminho de um arquivo gravável. |
| `JWT_SECRET` | Obrigatória, com pelo menos 32 caracteres aleatórios. Sem valor padrão no código. |
| `PORT` | Inteiro de 1 a 65535; padrão 3001. |
| `NODE_ENV` | `development` localmente; `production` na hospedagem. |
| `CORS_ORIGIN` | Origem exata do front-end, sem caminho ou barra final. Local: `http://localhost:3000`. Mais de uma: separar por vírgulas. Obrigatória em produção. |
| `SEED_ADMIN_NOME` | Nome do administrador inicial; obrigatório para o seed. |
| `SEED_ADMIN_EMAIL` | E-mail do administrador inicial; obrigatório para o seed. |
| `SEED_ADMIN_SENHA` | Senha do administrador inicial: mínimo de 6 caracteres e máximo de 72 bytes UTF-8. Use uma senha forte; obrigatória para o seed. |

### Front-end (`frontend/.env.local`)

| Variável | Configuração |
| --- | --- |
| `API_URL` | Endereço da API. Local: `http://localhost:3001`. Produção: endereço público da API. |

Não envie `.env`, `.env.local`, senhas, tokens ou bancos ao Git. O `.env.example` tem os segredos vazios. A API interrompe a inicialização se faltar uma configuração obrigatória.

## Organização do back-end

| Caminho | Responsabilidade |
| --- | --- |
| `src/routes/` | Métodos, caminhos e ordem dos middlewares. |
| `src/middlewares/autenticar.js` | Verifica o Bearer JWT e consulta os dados atuais do usuário. |
| `src/middlewares/isAdmin.js` | Libera a escrita de obras para o administrador. |
| `src/middlewares/validar.js` | Valida o corpo com Zod e encaminha falhas ao tratamento central. |
| `src/middlewares/errorHandler.js` | Padroniza os erros e esconde mensagens de falhas inesperadas. |
| `src/controllers/` | Lê parâmetros e corpo, chama o service e monta a resposta. |
| `src/services/` | Regras de negócio, propriedade das avaliações e consultas Prisma. |
| `src/schemas/` | Validações de cadastro, login, obras e avaliações. |
| `src/config/env.js` | Lê e verifica a configuração da API. |
| `src/lib/prisma.js` | Cliente Prisma e adaptador SQLite. |
| `prisma/` | Modelos, migrações e seed inicial. |
| `scripts/preparar-banco.js` | Cria o arquivo SQLite antes da migração, preservando os dados. |
| `tests/api.test.js` | Testes HTTP com banco temporário e credenciais aleatórias. |

Ao excluir uma obra, as avaliações dela são removidas junto, em uma transação.

## Telas do front-end

| Rota | Descrição | Acesso |
| --- | --- | --- |
| `/` | Página inicial com busca | Público |
| `/obras` | Catálogo com filtro de busca | Público |
| `/obras/[id]` | Detalhe da obra, nota média e avaliações | Público (avaliar exige login) |
| `/login` | Login | Público |
| `/cadastro` | Cadastro | Público |
| `/admin/obras` | Lista de obras para o administrador | Administrador |
| `/admin/obras/nova` | Cadastro de obra | Administrador |
| `/admin/obras/[id]/editar` | Edição de obra | Administrador |

Usuários sem login que tentam abrir uma rota protegida são redirecionados para `/login`.

## Endpoints da API

URL base local: `http://localhost:3001`. Envie JSON com `Content-Type: application/json`.

| Método | Caminho | Acesso | Sucesso |
| --- | --- | --- | --- |
| GET | `/health` | Público | 200 |
| POST | `/auth/register` | Público | 201, usuário sem senha |
| POST | `/auth/login` | Público | 200, token |
| GET | `/auth/me` | Autenticado | 200, objeto `usuario` |
| GET | `/auth/admin` | Administrador | 200 |
| GET | `/obras` | Público | 200, lista |
| GET | `/obras/:id` | Público | 200, obra e avaliações |
| POST | `/obras` | Administrador | 201 |
| PUT | `/obras/:id` | Administrador | 200 |
| DELETE | `/obras/:id` | Administrador | 204, sem corpo |
| GET | `/obras/:obraId/avaliacoes` | Público | 200, lista com id e nome dos autores |
| POST | `/obras/:obraId/avaliacoes` | Autenticado | 201 |
| PUT | `/avaliacoes/:id` | Dono da avaliação | 200 |
| DELETE | `/avaliacoes/:id` | Dono da avaliação | 204, sem corpo |

IDs devem ser inteiros positivos de até 2147483647. Obra ou avaliação inexistente retorna 404; IDs inválidos retornam 400.

### Cadastro e login

`POST /auth/register`:

```json
{
  "nome": "Ana",
  "email": "ana@example.com",
  "senha": "escolha-uma-senha-propria"
}
```

O nome não pode ficar vazio após remover os espaços. O e-mail tem os espaços das extremidades removidos. A senha tem mínimo de 6 caracteres e limite de 72 bytes, por causa do bcrypt. O cadastro público sempre cria um usuário comum (`USER`): enviar o papel `ADMIN` não concede privilégios. As senhas são armazenadas como hash e não aparecem nas respostas.

`POST /auth/login`:

```json
{
  "email": "ana@example.com",
  "senha": "escolha-uma-senha-propria"
}
```

A resposta é `{"token":"..."}`. Nas rotas protegidas, use:

```text
Authorization: Bearer SEU_TOKEN
```

Os tokens são assinados com HS256 e expiram em **7 dias**. O middleware `autenticar` verifica assinatura, validade e ID e consulta o usuário no banco: contas removidas deixam de acessar rotas protegidas, e mudanças de papel valem sem esperar o token expirar.

`GET /auth/me`:

```json
{
  "usuario": {
    "id": 1,
    "nome": "Ana",
    "email": "ana@example.com",
    "papel": "USER"
  }
}
```

A API recebe o token no cabeçalho `Authorization` e não cria cookies. No front-end, o token fica guardado em um cookie e é repassado à API nesse formato. O logout apaga a sessão local; não há lista de revogação de tokens.

### Obras

Com token de administrador, envie em `POST /obras`:

```json
{
  "titulo": "Filme de exemplo",
  "descricao": "Descrição opcional",
  "ano": 2024
}
```

O título é obrigatório e não pode conter apenas espaços. A descrição é opcional. O ano é opcional, inteiro e a partir de 1888.

`PUT /obras/:id` aceita atualização parcial, por exemplo `{"titulo":"Novo título"}`; um corpo vazio recebe 400. As leituras são públicas; todos os métodos de escrita exigem autenticação e papel de administrador.

### Avaliações

Com token de qualquer usuário cadastrado, envie em `POST /obras/:obraId/avaliacoes`:

```json
{
  "nota": 5,
  "comentario": "Gostei muito!"
}
```

A nota deve ser um **número inteiro entre 1 e 5**; textos como `"5"` são rejeitados. O comentário é opcional e pode ser `null`. A obra vem da URL e o autor vem do token validado. Não envie `usuarioId`, `obraId` ou outros campos no corpo: o schema rejeita campos desconhecidos.

A listagem pública por obra inclui as avaliações e somente o id e o nome do autor, nunca a senha ou o e-mail. Uma obra sem avaliações retorna `[]`; uma obra inexistente retorna 404. O modelo atual permite mais de uma avaliação do mesmo usuário por obra.

`PUT /avaliacoes/:id` aceita atualização parcial, como `{"nota":4}` ou `{"comentario":null}`, e exige ao menos um campo válido. Somente o dono edita ou exclui a avaliação, inclusive quando o solicitante é administrador. O administrador pode remover uma obra inteira, o que também remove as avaliações dela.

### Erros

Formato comum:

```json
{
  "erro": "Mensagem do erro"
}
```

Erros de validação também podem incluir `detalhes`, com o caminho e a mensagem do campo inválido.

| Status | Situação |
| --- | --- |
| 400 | Dados inválidos, nota fora de 1–5, ID inválido, JSON malformado, atualização vazia. |
| 401 | Token ausente, malformado, inválido ou expirado; usuário removido; login incorreto. |
| 403 | Usuário comum tentando escrever obras, alterar avaliação alheia ou origem CORS bloqueada. |
| 404 | Rota, obra ou avaliação não encontrada. |
| 409 | E-mail duplicado, conflito de unicidade ou vínculo no banco. |
| 413 | Corpo excede o limite JSON do Express. |
| 500 | Falha inesperada; retorna somente `{"erro":"Erro interno do servidor"}`. |

Conflitos conhecidos do Prisma (P2002, P2003 e P2025) recebem o status adequado sem expor a mensagem do banco.

## Testes

Com as dependências instaladas e o cliente gerado:

```bash
npm run build
npm test
```

A suíte cria um banco em diretório temporário, usa a migração real, roda o seed, inicia o HTTP em uma porta livre e apaga o banco ao terminar. Não usa o banco nem as credenciais do `.env`. Ela cobre cadastro, login, `/auth/me`, CRUD de obras como administrador, CRUD de avaliações como usuário, tentativas de alterar avaliações alheias, notas inválidas, token expirado, mudança de papel, erros, CORS e repetição do seed.

### Roteiro para demonstrar no Insomnia ou Postman

1. Confira `GET /health` e as obras sem token.
2. Cadastre um usuário e repita o e-mail para ver o 409.
3. Faça login e use o token em `GET /auth/me`.
4. Tente criar uma obra como usuário comum (403) e sem token (401).
5. Entre com o administrador do seed e crie e edite uma obra.
6. Como usuário comum, crie uma avaliação nessa obra e liste sem token.
7. Edite e exclua a avaliação com o mesmo usuário.
8. Crie outro usuário e tente alterar a avaliação do primeiro: 403. Repita como administrador: 403.
9. Tente nota 0, 6, 2.5 ou texto: 400. Use um ID válido inexistente: 404.
10. Exclua a obra como administrador, confira o 204 e depois o 404 na consulta.

## Deploy

### API (Render)

- Pasta raiz: a raiz do repositório.
- Build: `npm ci --include=dev && npm run build`
- Início: `npm run start:deploy`
- Verificação de saúde: `/health`
- Variáveis: `NODE_ENV=production`, `JWT_SECRET`, `DATABASE_URL`, `CORS_ORIGIN` (endereço do front-end) e `SEED_ADMIN_*`.

O Prisma CLI está em `devDependencies` e precisa estar disponível no build e no início, pois `start:deploy` executa a migração e o seed. O CORS controla as origens de navegadores e não substitui o JWT nem a autorização: clientes sem `Origin`, como o Insomnia, são aceitos e continuam sujeitos às permissões das rotas.

Para ter dados persistentes, o banco SQLite precisa de um volume em disco e de uma única instância da API usando esse arquivo; caso contrário, é preciso escolher outro banco e adaptar o provider, o adaptador e as migrações.

### Front-end (Vercel)

- Diretório raiz: `frontend`
- Variável: `API_URL` com o endereço público da API.

## Referências

- [SQLite no Prisma 7](https://www.prisma.io/docs/orm/v7/core-concepts/supported-databases/sqlite)
- [Seed no Prisma 7](https://www.prisma.io/docs/orm/v7/prisma-migrate/workflows/seeding)
