# API da Champions League ⚽

Uma API REST construída com Node.js, Express, TypeScript e PostgreSQL para gerenciar clubes e jogadores da Champions League.

## ✨ Funcionalidades

- Listar clubes da Champions League
- Listar todos os jogadores
- Buscar um jogador por ID
- Cadastrar um novo jogador
- Atualizar as estatísticas de um jogador
- Remover um jogador
- CORS habilitado na aplicação Express
- Suíte de testes automatizados (positivos e negativos) com Vitest e Supertest

## 🧰 Tecnologias

- Node.js
- TypeScript
- Express 5
- PostgreSQL
- `pg` para acesso ao PostgreSQL
- CORS
- Vitest e Supertest para testes automatizados
- Biome para lint e formatação
- `tsx` para desenvolvimento e modo watch

## 📁 Estrutura do Projeto

```text
src/
├── controllers/    # Manipuladores de requisições HTTP
├── data/           # Dados JSON usados na carga inicial (seed)
├── database/       # Conexão com PostgreSQL, migração SQL e seed
├── models/         # Interfaces TypeScript
├── repositories/   # Camada de acesso a dados no PostgreSQL
├── services/       # Regras de negócio e validações
├── utils/          # Auxiliares de resposta e mensagens HTTP
├── app.ts          # Configuração da aplicação Express
├── routes.ts       # Definição das rotas da API
└── server.ts       # Ponto de entrada do servidor

tests/
├── routes/         # Testes HTTP (positivos e negativos) com Supertest
├── services/       # Testes unitários da camada de serviços
└── utils/          # Testes unitários dos auxiliares HTTP
```

## 🚀 Como Começar

### Pré-requisitos

- Node.js
- npm
- PostgreSQL (necessário para executar a API e o seed; os testes automatizados usam mocks e não dependem de banco ativo)

### Instalação

```bash
npm install
```

Crie um banco de dados PostgreSQL, por exemplo:

```sql
CREATE DATABASE champions_league;
```

Crie um arquivo `.env` na raiz do projeto com a porta do servidor e a URL de conexão:

```env
PORT=3333
DATABASE_URL=postgresql://usuario:senha@localhost:5432/champions_league
```

Substitua `usuario` e `senha` pelas credenciais do PostgreSQL no seu ambiente local. Mantenha o arquivo `.env` fora do controle de versão, pois ele contém credenciais.

### Criar as tabelas do banco de dados

Execute a migração SQL inicial a partir da raiz do projeto:

```bash
psql -U usuario -d champions_league -f src/database/migrations/001-create-tables.sql
```

Esse script cria as tabelas `clubs` e `players`. Cada jogador referencia um clube por meio de `players.club_id`, e as restrições do banco validam o relacionamento e o intervalo permitido para as estatísticas.

### Importar os dados iniciais

Após criar as tabelas, execute:

```bash
npm run seed
```

O seed lê `src/data/clubs.json` e `src/data/players.json` e insere os clubes e jogadores no PostgreSQL. Os clubes são inseridos primeiro porque os jogadores dependem deles. Esse script destina-se à carga inicial; não o execute novamente em um banco já populado, pois IDs duplicados farão a transação falhar e sofrer rollback.

### Executar a API

Inicie o servidor em modo de desenvolvimento:

```bash
npm run start:dev
```

Inicie o servidor com recarregamento automático ao alterar arquivos:

```bash
npm run start:watch
```

O servidor verifica a conexão com o PostgreSQL antes de começar a escutar requisições. Ele utiliza a porta definida em `PORT` e expõe todos os endpoints sob o prefixo `/api`.

## 📡 Endpoints da API

| Método   | Endpoint           | Descrição                                  |
| -------- | ------------------ | ------------------------------------------ |
| `GET`    | `/api/players`     | Lista todos os jogadores                   |
| `GET`    | `/api/players/:id` | Busca um jogador por ID                    |
| `POST`   | `/api/players`     | Cadastra um novo jogador                   |
| `PATCH`  | `/api/players/:id` | Substitui as estatísticas de um jogador    |
| `DELETE` | `/api/players/:id` | Remove um jogador                          |
| `GET`    | `/api/clubs`       | Lista todos os clubes                      |

### Cadastrar um jogador

`POST /api/players` espera um objeto JSON no seguinte formato:

```json
{
  "id": 100,
  "name": "Example Player",
  "club": "Example Club",
  "nationality": "Example Country",
  "position": "CM",
  "statistics": {
    "Overall": 80,
    "Pace": 75,
    "Shooting": 70,
    "Passing": 85,
    "Dribbling": 82,
    "Physical": 78
  }
}
```

Regras de validação:

- `id` deve ser um número inteiro positivo e ainda não existente no banco.
- `name`, `club`, `nationality` e `position` devem ser textos não vazios.
- `club` deve corresponder a um clube já cadastrado no banco de dados.
- Todas as estatísticas (`Overall`, `Pace`, `Shooting`, `Passing`, `Dribbling` e `Physical`) devem ser números inteiros entre `0` e `99`.
- Uma requisição válida retorna `201 Created`.

### Atualizar estatísticas de um jogador

`PATCH /api/players/:id` espera um objeto de estatísticas completo:

```json
{
  "Overall": 84,
  "Pace": 78,
  "Shooting": 73,
  "Passing": 88,
  "Dribbling": 85,
  "Physical": 80
}
```

A atualização substitui integralmente as estatísticas do jogador selecionado. Todos os campos devem ser inteiros de `0` a `99`.

### Validação de parâmetros e respostas de erro

- Rotas com `:id` aceitam apenas números inteiros positivos estritamente numéricos (valores como `0`, `-1`, `1.5`, `abc` ou `1abc` retornam `400 Bad Request`).
- Payloads vazios, incompletos ou com estatísticas fora do intervalo `0`–`99` retornam `400 Bad Request`.
- Tentativas de criar jogador com clube inexistente ou ID já cadastrado retornam `400 Bad Request`.
- Operações sobre um jogador inexistente retornam `404 Not Found`.

## 🧪 Testes

O projeto conta com testes automatizados escritos com **Vitest** e **Supertest** na pasta `tests/`. Os testes de rotas simulam o pool de conexões do PostgreSQL (`pool.query`) com mocks do Vitest, exercitando toda a pilha da aplicação (rotas, controllers, services e repositories) sem depender de uma instância do PostgreSQL em execução.

A suíte cobre cenários positivos e negativos:

- **Rotas de jogadores (`tests/routes/players.routes.test.ts`)**: listagem, busca por ID, criação, atualização de estatísticas, remoção, valores de borda (`0` e `99`), IDs inválidos, payloads incompletos ou inválidos, clube inexistente, ID duplicado, jogador não encontrado, rota inexistente e falhas de banco.
- **Rotas de clubes (`tests/routes/clubs.routes.test.ts`)**: listagem com CORS habilitado, lista vazia, método não suportado e falha de banco.
- **Serviços (`tests/services/`)**: cenários de retorno `200`, `201`, `204`, `400` e `404` com mocks dos repositórios.
- **Auxiliares HTTP (`tests/utils/http-helper.test.ts`)**: validação dos status codes e formatos de resposta.

Para executar toda a suíte uma vez:

```bash
npm test
```

Para executar os testes em modo watch durante o desenvolvimento:

```bash
npm run test:watch
```

## 🛠️ Scripts Disponíveis

| Script                | Descrição                                                      |
| --------------------- | -------------------------------------------------------------- |
| `npm run start:dev`   | Inicia o servidor em modo de desenvolvimento                   |
| `npm run start:watch` | Inicia o servidor em modo watch                                |
| `npm run start:dist`  | Gera o build e inicia o servidor compilado                     |
| `npm run seed`        | Importa os dados iniciais dos JSONs para o PostgreSQL          |
| `npm run dist`        | Compila o projeto com `tsdown`                                 |
| `npm run typecheck`   | Executa a verificação de tipos do TypeScript sem emitir build  |
| `npm run lint`        | Verifica lint e formatação com Biome                           |
| `npm run format`      | Formata o projeto com Biome                                    |
| `npm test`            | Executa a suíte de testes uma vez com Vitest                   |
| `npm run test:watch`  | Executa os testes em modo watch com Vitest                     |

## 💾 Armazenamento de Dados

O PostgreSQL é a camada de persistência da API. Os arquivos JSON em `src/data/` são mantidos como fonte para a carga inicial (seed); após a importação, todas as leituras e escritas da API são feitas diretamente no PostgreSQL.
