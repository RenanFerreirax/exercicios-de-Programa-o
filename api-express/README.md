# API REST - Gestão de Usuários, Endereços e Contatos

> API RESTful completa desenvolvida com **Node.js**, **Express**, **Sequelize** e **MySQL**, com autenticação **JWT** e documentação **Swagger/OpenAPI**.

## 📋 Sumário

- [Características](#características)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Arquitetura e Padrões](#arquitetura-e-padrões)
- [Instalação e Configuração](#instalação-e-configuração)
- [Executando a API](#executando-a-api)
- [Documentação da API](#documentação-da-api)
- [Endpoints](#endpoints)
- [Autenticação JWT](#autenticação-jwt)
- [Segurança com Bcrypt](#segurança-com-bcrypt)
- [Exemplos de Uso](#exemplos-de-uso)
- [Boas Práticas Implementadas](#boas-práticas-implementadas)

---

## 🚀 Características

✅ **CRUD Completo** - Operações Create, Read, Update, Delete para 3 entidades  
✅ **Autenticação JWT** - Login seguro com tokens JSON Web Token  
✅ **Criptografia Bcrypt** - Senhas armazenadas de forma segura  
✅ **Autorização por Roles** - Controle de acesso baseado em papéis (user, admin)  
✅ **Swagger/OpenAPI** - Documentação interativa completa  
✅ **Tratamento de Erros** - Respostas padronizadas em JSON  
✅ **Logging** - Registro de todas as requisições  
✅ **Middleware** - Autenticação, autorização, tratamento de erros  
✅ **Separação de Responsabilidades** - Controllers, Services, Repositories  

---

## 📁 Estrutura do Projeto

```
api-express/
├── src/
│   ├── app.js                          # Configuração principal da aplicação
│   ├── server.js                       # Inicialização do servidor
│   │
│   ├── controllers/                    # Controladores (recebem requisições)
│   │   ├── auth.controller.js          # Controller de autenticação
│   │   ├── usuario.controller.js       # CRUD de usuários
│   │   ├── endereco.controller.js      # CRUD de endereços
│   │   └── contato.controller.js       # CRUD de contatos
│   │
│   ├── services/                       # Serviços (lógica de negócio)
│   │   ├── usuario.service.js          # Lógica de usuários (bcrypt)
│   │   ├── endereco.service.js         # Lógica de endereços
│   │   └── contato.service.js          # Lógica de contatos
│   │
│   ├── repositories/                   # Repositórios (acesso ao BD)
│   │   ├── usuario.repository.js       # Queries de usuários
│   │   ├── endereco.repository.js      # Queries de endereços
│   │   └── contato.repository.js       # Queries de contatos
│   │
│   ├── routes/                         # Rotas e endpoints
│   │   ├── auth.routes.js              # Rota de login
│   │   ├── users.routes.js             # CRUD de usuários
│   │   ├── enderecos.routes.js         # CRUD de endereços
│   │   └── contatos.routes.js          # CRUD de contatos
│   │
│   ├── middlewares/                    # Middlewares
│   │   ├── authenticateToken.js        # Validação JWT
│   │   ├── authorizeRoles.js           # Controle de acesso
│   │   ├── errorHandler.js             # Tratamento de erros
│   │   ├── logger.js                   # Log de requisições
│   │   └── notFound.js                 # Rota 404
│   │
│   ├── database/
│   │   ├── config/
│   │   │   └── config.js               # Configuração do banco de dados
│   │   └── models/                     # Modelos Sequelize
│   │       ├── usuario.model.js        # Model de usuário
│   │       ├── endereco.model.js       # Model de endereço
│   │       ├── contato.model.js        # Model de contato
│   │       └── index.js                # Carregador de modelos
│   │
│   └── docs/
│       └── swagger.js                  # Configuração do Swagger
│
├── .env                                # Variáveis de ambiente
├── .sequelizerc                        # Configuração Sequelize CLI
├── package.json                        # Dependências do projeto
└── README.md                           # Este arquivo

```

---

## 🏗️ Arquitetura e Padrões

### Padrão MVC + Repositório

A aplicação segue um padrão de separação em camadas:

```
Requisição HTTP
      ↓
  [ROUTE] - Define endpoint e middlewares
      ↓
[CONTROLLER] - Recebe requisição, valida básico
      ↓
  [SERVICE] - Lógica de negócio, validações
      ↓
[REPOSITORY] - Acesso ao banco de dados
      ↓
   [MODEL] - Estrutura do banco de dados
      ↓
   Resposta HTTP
```

**Vantagens:**
- Fácil manutenção
- Reutilização de código
- Testes mais simples
- Separação clara de responsabilidades

### Exemplo: Criar Usuário

1. **Route** (`users.routes.js`): Define POST /api/v1/users
2. **Controller** (`usuario.controller.js`): Recebe dados, chama service
3. **Service** (`usuario.service.js`): Criptografa senha com bcrypt
4. **Repository** (`usuario.repository.js`): Insere no banco de dados
5. **Model** (`usuario.model.js`): Define estrutura da tabela

---

## 🔧 Instalação e Configuração

### 1. Pré-requisitos

- Node.js v14+ instalado
- MySQL v5.7+ instalado e rodando
- npm ou yarn

### 2. Clonar/Acessar o Projeto

```bash
cd api-express
```

### 3. Instalar Dependências

```bash
npm install
```

Dependências principais:
- `express` - Framework web
- `sequelize` - ORM para banco de dados
- `mysql2` - Driver MySQL
- `jsonwebtoken` - Autenticação JWT
- `bcryptjs` - Criptografia de senhas
- `swagger-ui-express` - Documentação interativa
- `swagger-jsdoc` - Gerador de specs Swagger
- `dotenv` - Variáveis de ambiente

### 4. Configurar Variáveis de Ambiente

Edite ou crie o arquivo `.env`:

```env
# Servidor
NODE_ENV=development
PORT=3000

# Banco de Dados
DB_HOST=localhost
DB_PORT=3306
DB_NAME=seu_banco
DB_USER=seu_usuario
DB_PASS=sua_senha

# JWT (Segurança)
JWT_SECRET=sua_chave_secreta_muito_segura
JWT_EXPIRES_IN=1h
```

### 5. Criar Banco de Dados

```sql
CREATE DATABASE seu_banco CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 6. Executar Migrações (se houver)

```bash
npx sequelize-cli db:migrate
```

---

## ▶️ Executando a API

### Modo Desenvolvimento (com nodemon)

```bash
npm run dev
```

**Saída esperada:**
```
╔════════════════════════════════════════════╗
║        API REST iniciada com sucesso!      ║
╚════════════════════════════════════════════╝

📍 Servidor: http://localhost:3000
📚 Documentação Swagger: http://localhost:3000/api-docs
🔐 Login: POST http://localhost:3000/auth/login

Disponível em modo: development
```

### Modo Produção

```bash
npm start
```

---

## 📚 Documentação da API

### Acessar Swagger UI

Abra seu navegador e acesse:

```
http://localhost:3000/api-docs
```

Você verá:
- ✅ Todos os endpoints organizados por tags
- ✅ Descrição de cada operação
- ✅ Parâmetros e tipos esperados
- ✅ Exemplos de respostas
- ✅ Códigos de status HTTP
- ✅ Possibilidade de testar direto pela UI

---

## 🔌 Endpoints

### Autenticação

#### Login
```
POST /auth/login
```
Autentica um usuário e retorna um token JWT

**Request:**
```json
{
  "email": "usuario@example.com",
  "password": "senha123"
}
```

**Response (200):**
```json
{
  "tokenType": "Bearer",
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": "1h"
}
```

---

### Usuários

#### Listar Todos
```
GET /api/v1/users
```
**Resposta:** Array de usuários (sem senhas)

#### Buscar por ID
```
GET /api/v1/users/:id
```
**Resposta:** Um usuário específico

#### Criar
```
POST /api/v1/users
```
**Requer:** JWT + role (user ou admin)

**Body:**
```json
{
  "nome": "João Silva",
  "email": "joao@example.com",
  "senha": "senha123",
  "dataNascimento": "1990-05-15",
  "rg": "123456789",
  "cpf": "12345678900"
}
```

#### Atualizar
```
PUT /api/v1/users/:id
```
**Requer:** JWT + role (user ou admin)

#### Deletar
```
DELETE /api/v1/users/:id
```
**Requer:** JWT + role (admin)

---

### Endereços

#### Listar Todos
```
GET /api/v1/enderecos
```

#### Buscar por ID
```
GET /api/v1/enderecos/:id
```

#### Criar
```
POST /api/v1/enderecos
```
**Requer:** JWT + role (user ou admin)

**Body:**
```json
{
  "idUsuario": 1,
  "cep": "01310-100",
  "rua": "Rua Álvares Penteado",
  "numero": "100",
  "complemento": "Apto 201",
  "bairro": "Centro",
  "cidade": "São Paulo",
  "estado": "SP"
}
```

#### Atualizar
```
PUT /api/v1/enderecos/:id
```

#### Deletar
```
DELETE /api/v1/enderecos/:id
```

---

### Contatos

#### Listar Todos
```
GET /api/v1/contatos
```

#### Buscar por ID
```
GET /api/v1/contatos/:id
```

#### Criar
```
POST /api/v1/contatos
```

**Body:**
```json
{
  "idUsuario": 1,
  "numeroTelefone": "11987654321"
}
```

#### Atualizar
```
PUT /api/v1/contatos/:id
```

#### Deletar
```
DELETE /api/v1/contatos/:id
```

---

## 🔐 Autenticação JWT

### Como Funciona

1. **Login:** Usuário envia email e senha
2. **Validação:** Senha é verificada com `bcrypt.compare()`
3. **Token:** Se válido, servidor gera um JWT
4. **Armazenamento:** Cliente armazena o token localmente
5. **Requisição Autenticada:** Cliente envia token no header Authorization

### Fluxo Detalhado

```
CLIENT                                    SERVER
   │
   ├─── POST /auth/login ────────────────→ │
   │    { email, password }                 │
   │                                        ├─ Busca usuário por email
   │                                        ├─ Valida senha com bcrypt.compare()
   │                                        ├─ Se válido, gera JWT
   │←──── { accessToken, expiresIn } ───── │
   │
   ├─── POST /api/v1/users ───────────────→ │
   │    Authorization: Bearer TOKEN         │
   │    { nome, email, senha, ... }        │
   │                                        ├─ authenticateToken (valida JWT)
   │                                        ├─ authorizeRoles (verifica role)
   │                                        ├─ controller → service → repository
   │←──── { id, nome, email, ... } ────── │
```

### Header de Autenticação

Todas as rotas protegidas requerem o header:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWI...
```

### Exemplo com curl

```bash
# 1. Login
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"senha123"}'

# Resposta:
# {
#   "tokenType": "Bearer",
#   "accessToken": "eyJhbGc...",
#   "expiresIn": "1h"
# }

# 2. Usar o token
curl -X GET http://localhost:3000/api/v1/users \
  -H "Authorization: Bearer eyJhbGc..."
```

---

## 🔒 Segurança com Bcrypt

### Por Que Bcrypt?

Bcrypt é um algoritmo de hashing especificamente projetado para senhas:

- **Irreversível:** Impossível recuperar a senha original
- **Salt Automático:** Cada senha tem um salt único
- **Lento por Design:** Resiste a ataques de força bruta
- **Adaptive:** Pode aumentar a complexidade ao longo do tempo

### Fluxo de Segurança

#### Cadastro de Usuário

```javascript
// usuario.service.js - Função create()

async function create(payload) {
  // Criptografa a senha com bcrypt (salt rounds = 10)
  const senha = await bcrypt.hash(payload.senha, 10);
  
  // Salva no BD com a senha já criptografada
  const novo = await repo.create({ ...payload, senha });
  
  // Retorna usuário SEM a senha
  return repo.findById(novo.id); // senha excluída aqui
}
```

**Exemplo de senha armazenada:**
```
Entrada: "senha123"
Hash: "$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWdeS86AGR7PCOB"
```

#### Login de Usuário

```javascript
// auth.routes.js - POST /auth/login

const ok = bcrypt.compareSync(password, user.senha);
// Compara "senha123" (texto plano) com o hash armazenado
// Retorna true se corresponder, false caso contrário
```

### Boas Práticas Implementadas

✅ **Nunca retorna senhas** - Sempre excluído com `attributes: { exclude: ["senha"] }`  
✅ **Hash seguro** - Usa bcrypt com salt rounds = 10  
✅ **Sem logs de senha** - Não registra senhas nos logs  
✅ **Validação em login** - Usa `bcrypt.compare()` para verificar  
✅ **Update de senha** - Re-criptografa se enviada em PUT  

---

## 📝 Exemplos de Uso

### 1. Cadastrar um Novo Usuário

**Passo 1:** Faça login primeiro (para obter token)

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "admin123"
  }'
```

**Resposta:**
```json
{
  "tokenType": "Bearer",
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": "1h"
}
```

**Passo 2:** Use o token para criar um usuário

```bash
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

curl -X POST http://localhost:3000/api/v1/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "nome": "João Silva",
    "email": "joao@example.com",
    "senha": "senha_segura_123",
    "cpf": "12345678900"
  }'
```

### 2. Adicionar Endereço a um Usuário

```bash
TOKEN="seu_token_aqui"

curl -X POST http://localhost:3000/api/v1/enderecos \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "idUsuario": 1,
    "cep": "01310-100",
    "rua": "Avenida Paulista",
    "numero": "1000",
    "bairro": "Bela Vista",
    "cidade": "São Paulo",
    "estado": "SP"
  }'
```

### 3. Adicionar Telefone a um Usuário

```bash
curl -X POST http://localhost:3000/api/v1/contatos \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "idUsuario": 1,
    "numeroTelefone": "11987654321"
  }'
```

### 4. Listar Todos os Usuários

```bash
curl -X GET http://localhost:3000/api/v1/users
```

### 5. Buscar Usuário por ID

```bash
curl -X GET http://localhost:3000/api/v1/users/1
```

### 6. Atualizar Usuário

```bash
curl -X PUT http://localhost:3000/api/v1/users/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "nome": "João Silva Atualizado",
    "email": "joao.novo@example.com"
  }'
```

### 7. Deletar Usuário (Admin)

```bash
curl -X DELETE http://localhost:3000/api/v1/users/1 \
  -H "Authorization: Bearer $TOKEN"
```

---

## ✅ Boas Práticas Implementadas

### 1. **Separação de Responsabilidades**
- Routes: Define endpoints e middlewares
- Controllers: Recebe requisições e delega
- Services: Contém lógica de negócio
- Repositories: Acessa banco de dados
- Models: Define estrutura dos dados

### 2. **Tratamento de Erros**
- Middleware centralizado (errorHandler.js)
- Respostas padronizadas em JSON
- Códigos HTTP apropriados (200, 201, 400, 401, 403, 404, 500)

### 3. **Logging**
- Log de todas as requisições
- Formato: [timestamp] METHOD PATH
- Útil para debug e monitoramento

### 4. **Segurança**
- Autenticação JWT
- Criptografia bcrypt para senhas
- Autorização por roles
- Exclusão de senhas em respostas
- Validação de dados

### 5. **Documentação**
- Comentários explicativos em cada arquivo
- Swagger/OpenAPI completo
- Exemplos de uso em comentários
- README detalhado

### 6. **Configuração**
- Variáveis de ambiente (.env)
- Diferentes ambientes (dev, prod)
- Configuração centralizada

### 7. **Validação**
- Services validam campos obrigatórios
- Formatação de dados validada
- IDs verificados antes de operações

### 8. **Respostas HTTP Padrão**

**Sucesso (GET/POST):**
```json
{
  "id": 1,
  "nome": "João",
  "email": "joao@example.com",
  "createdAt": "2024-03-19T10:30:45.000Z",
  "updatedAt": "2024-03-19T10:30:45.000Z"
}
```

**Lista:**
```json
[
  { "id": 1, "nome": "João" },
  { "id": 2, "nome": "Maria" }
]
```

**Erro:**
```json
{
  "error": "Mensagem do erro",
  "details": null
}
```

---

## 🧪 Testando a API

### No Swagger UI
1. Acesse http://localhost:3000/api-docs
2. Clique em "Authorize" (cadeado)
3. Cole o token JWT
4. Use "Try it out" em cada endpoint

### Com Insomnia/Postman
1. Faça uma requisição POST para /auth/login
2. Copie o token da resposta
3. Adicione ao header: `Authorization: Bearer <TOKEN>`
4. Faça requisições protegidas

### Com curl (terminal)
```bash
# Login
TOKEN=$(curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"senha123"}' \
  | grep -o '"accessToken":"[^"]*' | cut -d'"' -f4)

# Usar token
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:3000/api/v1/users
```

---

## 🚨 Troubleshooting

### Erro: "Banco de dados não conectado"
```
✗ Erro ao conectar no banco de dados
```
**Solução:** 
- Verifique se MySQL está rodando
- Verifique credenciais em .env
- Verifique se o banco existe

### Erro: "Token inválido ou expirado"
```json
{ "message": "Token inválido ou expirado." }
```
**Solução:**
- Refaça login para obter novo token
- Copie o header Authorization corretamente
- Verifique se JWT_SECRET está configurado

### Erro: "Sem permissão"
```json
{ "message": "Sem permissão." }
```
**Solução:**
- Usuário normal (user) não pode deletar
- Apenas admin pode deletar
- Use um token de admin para operações restritivas

---

## 📚 Aprendendo Mais

### Conceitos Importantes

- **REST:** Representational State Transfer
- **JWT:** JSON Web Tokens para autenticação
- **Bcrypt:** Hashing de senhas
- **ORM:** Sequelize mapeia tabelas para objetos
- **Middleware:** Funções que processam requisições
- **Swagger:** Documentação automática de APIs

### Próximos Passos

1. Adicione validação mais robusta (joi, yup)
2. Implemente paginação nos GETs
3. Adicione filtros (buscar por email, etc)
4. Implemente refresh tokens
5. Adicione testes unitários (jest)
6. Configure CI/CD (GitHub Actions)
7. Deploy em produção

---

## 📄 Licença

Este projeto é educacional e pode ser usado livremente.

---

## 📞 Suporte

Para dúvidas sobre a API, verifique:
1. Documentação Swagger: http://localhost:3000/api-docs
2. Comentários no código (cada arquivo tem explicações)
3. Este README

---

**Desenvolvido com ❤️ para aprendizado de Node.js, Express e Segurança Web**
