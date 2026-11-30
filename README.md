# Catálogo Audiovisual — API

Backend em Node.js 24, Express 5, Prisma 7, SQLite, Zod, bcrypt e JWT. Mantém o fluxo simples usado em aula:

```text
routes → middlewares → controllers → services → Prisma → SQLite
```

## Instalação

Execute na pasta que contém o package.json:

```bash
npm ci
```

Copie `.env.example` para `.env`:

```powershell
Copy-Item .env.example .env
```

No Linux/macOS, use `cp .env.example .env`. No PowerShell, caso a política de execução bloqueie npm/npx, use `npm.cmd`/`npx.cmd`.

Preencha as variáveis antes de iniciar. Para gerar sua própria chave JWT, execute e copie o resultado para JWT_SECRET (não publique essa chave):

```bash
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

| Variável | Configuração |
| --- | --- |
| `DATABASE_URL` | Local: `file:./dev.db`. Produção: caminho absoluto dentro de volume persistente. |
| `JWT_SECRET` | Obrigatória, pelo menos 32 caracteres aleatórios. Sem valor padrão no código. |
| `PORT` | Inteiro de 1 a 65535; padrão 3001. |
| `NODE_ENV` | `development` local; `production` na hospedagem. |
| `CORS_ORIGIN` | Origem exata do frontend, sem caminho ou barra final. Local: `http://localhost:3000`. Mais de uma: separar por vírgulas. Obrigatória em produção. |
| `SEED_ADMIN_NOME` | Nome do administrador inicial; obrigatório para o seed. |
| `SEED_ADMIN_EMAIL` | Email próprio do administrador inicial; obrigatório para o seed. |
| `SEED_ADMIN_SENHA` | Senha própria do administrador inicial, pelo menos 6 caracteres e no máximo 72 bytes UTF-8. Use uma senha forte; obrigatória para o seed. |

Não envie `.env`, senhas, tokens ou bancos ao Git. O exemplo de ambiente tem segredos vazios. A API interrompe a inicialização se faltar a configuração obrigatória.

Prepare o cliente e o banco:

```bash
npm run build
npm run db:deploy
npm run db:seed
npm run dev
```

`db:deploy` cria diretórios e o arquivo SQLite se faltarem, sem truncar um banco existente, e aplica as migrações versionadas. O seed cria um ADMIN e três obras de demonstração: Central do Brasil, O Auto da Compadecida e Cidade de Deus.

O seed pode rodar novamente: não duplica as obras com mesmo título/ano e não redefine a senha nem os dados de um ADMIN existente. Se o email informado já pertencer a um USER, ele falha e pede outro email; não concede privilégios a essa conta. Mudanças futuras na senha do seed não alteram uma conta já criada.

`npm start` inicia somente o servidor; `npm run start:deploy` aplica migrações, roda seed e inicia. A API escuta em `0.0.0.0` na porta configurada. Confira `GET http://localhost:3001/health`, que retorna `{"status":"ok"}`. Esse endpoint verifica o processo HTTP, não a conexão com o banco.

## Organização

| Caminho | Responsabilidade |
| --- | --- |
| `src/routes/` | Métodos, caminhos e ordem dos middlewares. |
| `src/middlewares/autenticar.js` | Verifica o Bearer JWT e consulta os dados atuais do usuário. |
| `src/middlewares/isAdmin.js` | Libera escrita de obras para ADMIN. |
| `src/middlewares/validar.js` | Valida o corpo com Zod e encaminha falhas ao tratamento central. |
| `src/middlewares/errorHandler.js` | Padroniza erros e esconde mensagens de falhas inesperadas. |
| `src/controllers/` | Lê parâmetros e corpo, chama o service e monta a resposta. |
| `src/services/` | Regras de negócio, propriedade das avaliações e consultas Prisma. |
| `src/schemas/` | Validações de cadastro, login, obras e avaliações. |
| `src/config/env.js` | Lê e verifica configuração da API. |
| `src/lib/prisma.js` | Cliente Prisma e adaptador SQLite. |
| `prisma/` | Modelos, migração existente e seed inicial. |
| `scripts/preparar-banco.js` | Cria arquivo SQLite antes da migração, preservando dados. |
| `tests/api.test.js` | Testes HTTP com banco temporário e credenciais aleatórias. |

Os comentários `// #anotações: ...` explicam as etapas principais no código para ajudar na apresentação. Não foi adicionada uma arquitetura nova: controllers e services seguem funções simples, com `try/catch` e `next(erro)`.

Os modelos existentes foram preservados; nenhuma migração nova é necessária. Ao excluir uma obra, suas avaliações são removidas junto em uma transação.

## Endpoints

URL base local: `http://localhost:3001`. Envie JSON com `Content-Type: application/json`.

| Método | Caminho | Acesso | Sucesso |
| --- | --- | --- | --- |
| GET | `/health` | Público | 200 |
| POST | `/auth/register` | Público | 201, usuário sem senha |
| POST | `/auth/login` | Público | 200, token |
| GET | `/auth/me` | Autenticado | 200, objeto usuario |
| GET | `/auth/admin` | ADMIN | 200 |
| GET | `/obras` | Público | 200, lista |
| GET | `/obras/:id` | Público | 200, obra e avaliações |
| POST | `/obras` | ADMIN | 201 |
| PUT | `/obras/:id` | ADMIN | 200 |
| DELETE | `/obras/:id` | ADMIN | 204, sem corpo |
| GET | `/obras/:obraId/avaliacoes` | Público | 200, lista com id/nome dos autores |
| POST | `/obras/:obraId/avaliacoes` | Autenticado | 201 |
| PUT | `/avaliacoes/:id` | Dono da avaliação | 200 |
| DELETE | `/avaliacoes/:id` | Dono da avaliação | 204, sem corpo |

IDs devem ser inteiros positivos de até 2147483647. Obra/avaliação inexistente retorna 404; IDs inválidos retornam 400.

### Cadastro e login

`POST /auth/register`:

```json
{
  "nome": "Ana",
  "email": "ana@example.com",
  "senha": "escolha-uma-senha-propria"
}
```

Nome não pode ficar vazio após remover espaços. Email tem espaços das extremidades removidos e mantém a distinção de maiúsculas/minúsculas do projeto original; senha tem mínimo de 6 caracteres e limite de 72 bytes por causa do bcrypt. Cadastro público sempre cria USER; enviar papel ADMIN não concede privilégios. Senhas são armazenadas como hash e não aparecem nas respostas.

`POST /auth/login`:

```json
{
  "email": "ana@example.com",
  "senha": "escolha-uma-senha-propria"
}
```

Resposta: `{"token":"..."}`. Nas rotas protegidas, use:

```text
Authorization: Bearer SEU_TOKEN
```

JWTs novos são assinados com HS256 e expiram em **7 dias**. Tokens antigos mantêm sua expiração original; faça login novamente para obter o prazo novo. `autenticar` verifica assinatura, validade e ID e consulta o usuário no banco. Contas removidas deixam de acessar rotas protegidas; mudanças de papel valem sem esperar o token expirar.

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

A API recebe Bearer no cabeçalho. O frontend pode guardar o token em cookie e encaminhá-lo nesse formato em chamadas ao backend. Cookies e redirecionamentos do Next.js pertencem à integração do frontend; a API não cria cookie nem depende dele. Logout no frontend apaga a sessão local; não há lista de revogação de JWT.

### Obras

Com token ADMIN, envie em `POST /obras`:

```json
{
  "titulo": "Filme de exemplo",
  "descricao": "Descrição opcional",
  "ano": 2024
}
```

Título é obrigatório e não pode conter apenas espaços. Descrição é opcional. Ano é opcional, inteiro, a partir de 1888 e dentro do limite inteiro do banco.

`PUT /obras/:id` aceita atualização parcial, por exemplo `{"titulo":"Novo título"}`. Corpo vazio recebe 400. Leituras são públicas; todos os métodos de escrita exigem autenticação e ADMIN.

### Avaliações

Com token de qualquer usuário cadastrado (USER ou ADMIN), envie em `POST /obras/:obraId/avaliacoes`:

```json
{
  "nota": 5,
  "comentario": "Gostei muito!"
}
```

A nota deve ser um **número inteiro entre 1 e 5**; strings como `"5"` são rejeitadas. Comentário é opcional e pode ser `null`. A obra vem da URL e o autor vem do token validado. Não envie `usuarioId`, `obraId` ou outros campos no corpo: o schema rejeita campos desconhecidos.

A listagem pública por obra inclui as avaliações e somente id/nome do autor; nunca senha ou email do autor. Obra sem avaliações retorna `[]`; obra inexistente retorna 404. O modelo atual permite mais de uma avaliação do mesmo usuário por obra.

`PUT /avaliacoes/:id` aceita atualização parcial, como `{"nota":4}` ou `{"comentario":null}`. Exige ao menos um campo válido. Somente o dono pode editar ou excluir, inclusive quando o solicitante é ADMIN: ser administrador não libera alterações em avaliações alheias. O ADMIN pode remover uma obra inteira, o que também remove suas avaliações.

## Erros

Formato comum:

```json
{
  "erro": "Mensagem do erro"
}
```

Erros de validação também podem incluir `detalhes`, com caminho e mensagem do campo inválido.

| Status | Situação |
| --- | --- |
| 400 | Dados inválidos, nota fora de 1–5, ID inválido, JSON malformado, atualização vazia. |
| 401 | Token ausente, malformado, inválido, expirado; usuário removido; login incorreto. |
| 403 | USER tentando escrita de obra, alteração de avaliação alheia ou origem CORS bloqueada. |
| 404 | Rota, obra ou avaliação não encontrada. |
| 409 | Email duplicado, conflito de unicidade ou vínculo no banco. |
| 413 | Corpo excede o limite JSON do Express. |
| 500 | Falha inesperada; retorna somente `{"erro":"Erro interno do servidor"}`. |

Conflitos Prisma conhecidos (P2002/P2003/P2025) recebem status adequado sem expor a mensagem do banco.

## Testes

Com as dependências instaladas e o cliente gerado:

```bash
npm run build
npm test
```

A suíte cria um banco em diretório temporário exclusivo, usa a migração real, roda o seed, inicia HTTP em porta livre e apaga o banco ao terminar. Não usa o banco nem as credenciais do seu `.env`.

Cobre cadastro → login → /auth/me → CRUD de obras como ADMIN → CRUD de avaliações como USER, além de outro usuário/ADMIN tentando alterar avaliações alheias, notas inválidas, token expirado, mudança de papel, erros, CORS e repetição do seed.

Para demonstrar no Insomnia/Postman:

1. Confira `GET /health` e as obras sem token.
2. Cadastre um USER; repita o email para ver 409.
3. Faça login e use o token em `GET /auth/me`; confira nome e papel.
4. Tente criar uma obra com USER: deve receber 403; sem token, 401.
5. Entre com o ADMIN definido no seed e crie/edite uma obra.
6. Como USER, crie avaliação nessa obra e liste sem token.
7. Edite/exclua a avaliação com o mesmo USER.
8. Crie outro USER e tente alterar avaliação do primeiro: 403. Repita com ADMIN: 403.
9. Tente nota 0, 6, 2.5 ou string: 400. Use um ID válido inexistente: 404.
10. Exclua a obra com ADMIN; confira 204 e depois 404 na consulta.

## Deploy da API

A configuração está pronta para uma hospedagem com **processo Node.js 24 e disco persistente para SQLite**. Não foi escolhido provedor, criado banco remoto ou realizado deploy. Nenhuma credencial de produção está incluída.

Configure a pasta raiz do serviço como a pasta deste package.json. Na hospedagem:

1. Defina NODE_ENV=production e as demais variáveis no painel de segredos.
2. Aponte DATABASE_URL para o arquivo em um volume persistente gravável, por exemplo `file:/data/catalogo.db` em Linux. Use sempre o mesmo volume a cada reinício/deploy.
3. Configure CORS_ORIGIN com a origem real do frontend, como `https://seu-front.example`, sem barra final. Não use `*`.
4. Informe os dados próprios do ADMIN inicial nas variáveis SEED_ADMIN_*.
5. Comando de instalação/build: `npm ci --include=dev && npm run build`.
6. Comando de início: `npm run start:deploy`.
7. Configure a verificação HTTP em `/health` e use HTTPS no domínio público.

O Prisma CLI está em devDependencies; ele precisa estar disponível no build **e no início**, pois start:deploy executa migração e seed. Não remova as devDependencies nesse processo. Build gera o cliente; start:deploy cria o arquivo se necessário, aplica migrações, executa o seed e sobe o servidor. Qualquer falha nessas etapas interrompe a subida.

Mantenha uma única instância da API usando esse arquivo SQLite. Não use disco efêmero/serverless para esse banco: os dados podem desaparecer entre execuções. Se o provedor não oferecer disco persistente, será necessário escolher outro banco e adaptar provider, adapter e migrações antes do deploy. Faça backups do volume.

CORS controla origens de navegadores; não substitui JWT nem autorização. Clientes sem Origin, como Insomnia, são aceitos e continuam sujeitos às permissões das rotas.

Depois que uma plataforma e repositório estiverem configurados, conecte o serviço à branch main e habilite deploy automático conforme os recursos dela. O frontend deve receber a URL pública da API em sua variável de ambiente. A integração automática e a URL pública dependem dessa configuração externa.

Para estudar o backend: a route escolhe o percurso; os middlewares autenticam/autorizam/validam; o controller organiza entrada e resposta; o service verifica regras, como quem é dono da avaliação; o Prisma executa as consultas.

Referências oficiais usadas para a configuração: [SQLite no Prisma 7](https://www.prisma.io/docs/orm/v7/core-concepts/supported-databases/sqlite) e [seed no Prisma 7](https://www.prisma.io/docs/orm/v7/prisma-migrate/workflows/seeding).

## Publicação do código

A versão recuperada da parte 2 do backend foi enviada ao GitHub.
