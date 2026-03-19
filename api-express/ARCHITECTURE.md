# 🏗️ Arquitetura e Fluxos da API

Documento detalhado sobre a estrutura, padrões e fluxos da API REST.

---

## 📚 Índice

1. [Camadas da Aplicação](#camadas-da-aplicação)
2. [Fluxo de Requisição](#fluxo-de-requisição)
3. [Padrão de Autenticação](#padrão-de-autenticação)
4. [Padrão de Segurança](#padrão-de-segurança)
5. [Padrão de Tratamento de Erros](#padrão-de-tratamento-de-erros)
6. [Diagrama de Relacionamentos](#diagrama-de-relacionamentos)

---

## Camadas da Aplicação

### 1. Camada de Rotas (Routes)

**Arquivo:** `src/routes/*.routes.js`

**Responsabilidades:**
- Definir endpoints HTTP (GET, POST, PUT, DELETE)
- Registrar middlewares de autenticação e autorização
- Documentação Swagger/OpenAPI

**Exemplo:**
```javascript
router.post("/", 
  authenticateToken,           // Middleware 1: Valida JWT
  authorizeRoles(["user", "admin"]),  // Middleware 2: Valida role
  controller.create            // Handler principal
);
```

**Ciclo de vida:**
```
Request HTTP → Match Route → Apply Middlewares → Call Controller
```

---

### 2. Camada de Controllers (Controllers)

**Arquivo:** `src/controllers/*.controller.js`

**Responsabilidades:**
- Receber dados da requisição (body, params, query)
- Validar dados básicos
- Chamar serviço correspondente
- Retornar resposta formatada
- Passar erros para middleware de erro

**Exemplo:**
```javascript
async function create(req, res, next) {
  try {
    // req.body = { nome, email, senha, ... }
    // req.params = { id }
    // req.user = dados do JWT
    
    const created = await service.create(req.body);
    res.status(201).json(created);  // Resposta bem-sucedida
  } catch (err) {
    next(err);  // Passa erro para errorHandler
  }
}
```

**Ciclo de vida:**
```
1. Recebe requisição
2. Valida dados básicos
3. Chama service
4. Formata resposta
5. Retorna ou passa erro
```

---

### 3. Camada de Serviços (Services)

**Arquivo:** `src/services/*.service.js`

**Responsabilidades:**
- Lógica de negócio
- Validações complexas
- Transformações de dados
- Criptografia (bcrypt)
- Orquestração de operações

**Exemplo:**
```javascript
async function create(payload) {
  // Validações
  if (!payload.nome || !payload.email) {
    const error = new Error("Campos obrigatórios ausentes");
    error.statusCode = 400;
    throw error;
  }

  // Criptografia
  const senha = await bcrypt.hash(payload.senha, 10);

  // Delegação ao repositório
  const novo = await repo.create({ ...payload, senha });

  // Retorna dados sem senha
  return repo.findById(novo.id);
}
```

**Ciclo de vida:**
```
1. Recebe dados do controller
2. Valida dados complexos
3. Transforma dados (criptografia, formatação)
4. Chama repositório
5. Retorna resultado
```

---

### 4. Camada de Repositórios (Repositories)

**Arquivo:** `src/repositories/*.repository.js`

**Responsabilidades:**
- Acesso exclusivo ao banco de dados
- Queries Sequelize/SQL
- Relacionamentos (includes)
- Nunca contém lógica de negócio

**Exemplo:**
```javascript
async function create(data) {
  return Usuario.create(data);
}

function findById(id) {
  return Usuario.findByPk(id, {
    attributes: { exclude: ["senha"] },  // Segurança
    include: [
      { model: Endereco, as: "enderecos" },  // Relacionamento
      { model: Contato, as: "contatos" }
    ]
  });
}
```

**Ciclo de vida:**
```
1. Recebe parâmetros do service
2. Executa query no banco
3. Retorna dados brutos
```

---

### 5. Camada de Modelos (Models)

**Arquivo:** `src/database/models/*.model.js`

**Responsabilidades:**
- Definir estrutura de tabelas
- Tipos de dados (DataTypes)
- Validações do banco
- Relacionamentos (associations)

**Exemplo:**
```javascript
module.exports = (sequelize, DataTypes) => {
  const Usuario = sequelize.define("Usuario", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    nome: { type: DataTypes.STRING(120), allowNull: false },
    email: { type: DataTypes.STRING(150), allowNull: false, unique: true },
    senha: { type: DataTypes.STRING(120), allowNull: false },
    role: { type: DataTypes.STRING(50), defaultValue: "user" }
  }, {
    tableName: "usuarios",
    timestamps: true
  });

  Usuario.associate = (models) => {
    Usuario.hasMany(models.Endereco, { foreignKey: "idUsuario" });
    Usuario.hasMany(models.Contato, { foreignKey: "idUsuario" });
  };

  return Usuario;
};
```

---

## Fluxo de Requisição

### Fluxo Completo: POST /api/v1/users

```
┌─────────────────────────────────────────────────────────────────────┐
│                    CLIENTE (HTTP Request)                            │
│  POST /api/v1/users                                                 │
│  Authorization: Bearer eyJhbGc...                                    │
│  { "nome": "João", "email": "joao@...", "senha": "..." }           │
└────────────────────────────────┬────────────────────────────────────┘
                                 │
                    ┌────────────▼─────────────┐
                    │   Express Middleware    │
                    │  (app.use middleware)   │
                    └────────────┬─────────────┘
                                 │
         ┌───────────────────────▼───────────────────────┐
         │  Route Matching (users.routes.js)             │
         │  Encontrou: POST /api/v1/users                │
         └───────────────────────┬───────────────────────┘
                                 │
      ┌──────────────────────────▼──────────────────────┐
      │ Middleware 1: authenticateToken                 │
      │ ✓ Valida token JWT                              │
      │ ✓ Extrai dados: { sub, username, role, ... }   │
      │ ✓ Anexa em req.user                             │
      └──────────────────────────┬──────────────────────┘
                                 │
      ┌──────────────────────────▼──────────────────────┐
      │ Middleware 2: authorizeRoles(['user', 'admin']) │
      │ ✓ Verifica req.user.role                        │
      │ ✓ Confirma se está em roles permitidos          │
      └──────────────────────────┬──────────────────────┘
                                 │
      ┌──────────────────────────▼──────────────────────┐
      │ Controller: usuario.controller.create()          │
      │ - Recebe req.body                               │
      │ - Chama service.create(req.body)                │
      │ - Aguarda resultado                             │
      └──────────────────────────┬──────────────────────┘
                                 │
      ┌──────────────────────────▼──────────────────────┐
      │ Service: usuario.service.create()               │
      │ 1. Valida campos obrigatórios                   │
      │ 2. Criptografa senha com bcrypt                │
      │    senha = await bcrypt.hash(payload.senha, 10)│
      │    resultado: $2a$10$N9qo8uL...                │
      │ 3. Chama repo.create(data)                      │
      │ 4. Busca novo usuário (sem senha)              │
      │ 5. Retorna para controller                      │
      └──────────────────────────┬──────────────────────┘
                                 │
      ┌──────────────────────────▼──────────────────────┐
      │ Repository: usuario.repository.create()         │
      │ - Usuario.create(data)                          │
      │ - Insere na tabela 'usuarios'                   │
      │ - Retorna registro criado                       │
      └──────────────────────────┬──────────────────────┘
                                 │
      ┌──────────────────────────▼──────────────────────┐
      │ Repository: usuario.repository.findById()       │
      │ - Busca usuário criado                          │
      │ - EXCLUI campo 'senha'                          │
      │ - Inclui relacionamentos                        │
      │ - Retorna para service                          │
      └──────────────────────────┬──────────────────────┘
                                 │
      ┌──────────────────────────▼──────────────────────┐
      │ Controller Responde                             │
      │ res.status(201).json(data)                      │
      └──────────────────────────┬──────────────────────┘
                                 │
┌────────────────────────────────▼────────────────────────────────────┐
│                 CLIENTE (HTTP Response)                              │
│ 201 Created                                                         │
│ { "id": 2, "nome": "João", "email": "joao@...", "role": "user" }  │
│ (NOTA: senha NÃO está na resposta)                                │
└─────────────────────────────────────────────────────────────────────┘
```

### Fluxo de Erro

```
┌─────────────────────────────────────────────┐
│        Erro em Qualquer Camada              │
│  throw new Error("Email já existe")         │
└────────────────────┬────────────────────────┘
                     │
        ┌────────────▼────────────┐
        │  next(err) é chamado    │
        │  (passado para handler) │
        └────────────┬────────────┘
                     │
        ┌────────────▼────────────┐
        │  errorHandler Middleware│
        │  console.error(err)     │
        │  status = err.statusCode│
        │  ou 500 padrão          │
        └────────────┬────────────┘
                     │
┌────────────────────▼───────────────────────────┐
│ Resposta Formatada                             │
│ {                                              │
│   "error": "Email já existe",                 │
│   "details": null                             │
│ }                                              │
└────────────────────────────────────────────────┘
```

---

## Padrão de Autenticação

### 1. Geração de Token (Login)

```javascript
// POST /auth/login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  // 1. Busca usuário
  const user = await findByEmail(email);
  if (!user) {
    return res.status(401).json({ message: "Credenciais inválidas." });
  }

  // 2. Valida senha com bcrypt
  const ok = bcrypt.compareSync(password, user.senha);
  if (!ok) {
    return res.status(401).json({ message: "Credenciais inválidas." });
  }

  // 3. Cria payload
  const payload = {
    sub: String(user.id),      // Subject (ID do usuário)
    username: user.nome,
    role: user.role
  };

  // 4. Assina com chave secreta
  const token = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: "1h"
  });

  // 5. Retorna token
  return res.json({
    tokenType: "Bearer",
    accessToken: token,
    expiresIn: "1h"
  });
});
```

**Estrutura do JWT:**

```
Header.Payload.Signature

Header: {
  "alg": "HS256",
  "typ": "JWT"
}

Payload: {
  "sub": "1",
  "username": "João",
  "role": "user",
  "iat": 1710917702,
  "exp": 1710921302
}

Signature: HMACSHA256(
  base64UrlEncode(header) + "." + base64UrlEncode(payload),
  JWT_SECRET
)
```

### 2. Validação de Token

```javascript
// authenticateToken middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ message: "Token ausente." });
  }

  const [type, token] = authHeader.split(" ");

  if (type !== "Bearer" || !token) {
    return res.status(401).json({
      message: "Formato inválido. Use: Authorization: Bearer <token>"
    });
  }

  try {
    // Verifica assinatura e expiração
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Anexa dados do token na requisição
    req.user = decoded;  // { sub, username, role, iat, exp }
    
    return next();
  } catch (err) {
    return res.status(401).json({ 
      message: "Token inválido ou expirado." 
    });
  }
}
```

### 3. Verificação de Role

```javascript
// authorizeRoles middleware
function authorizeRoles(...allowedRoles) {
  const roles = Array.isArray(allowedRoles[0]) 
    ? allowedRoles[0] 
    : allowedRoles;

  return (req, res, next) => {
    // Verifica autenticação
    if (!req.user || !req.user.role) {
      return res.status(401).json({ message: "Não autenticado." });
    }

    // Verifica se role está permitida
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Sem permissão." });
    }

    return next();
  };
}
```

---

## Padrão de Segurança

### Criptografia de Senha (Bcrypt)

#### 1. Cadastro (Hashing)

```javascript
async function create(payload) {
  // Entrada: password = "minha_senha_123"
  
  // Hash com 10 salt rounds
  const senha = await bcrypt.hash(payload.senha, 10);
  
  // Resultado: $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWdeS86AGR7PCOB
  
  // Salva no banco de dados
  const novo = await repo.create({ ...payload, senha });
  
  return repo.findById(novo.id);  // Retorna SEM senha
}
```

**Por que 10 salt rounds?**
- Salt rounds = 2^rounds iterações
- 10 rounds = ~1000 ms (1 segundo) por hash
- Seguro contra força bruta
- Rápido o suficiente para operação normal

#### 2. Login (Verificação)

```javascript
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await findByEmail(email);

  // Compara senha em texto plano com hash
  const ok = bcrypt.compareSync(password, user.senha);
  // bcrypt.compare("minha_senha_123", "$2a$10$N9qo8uL...")
  // Retorna: true ou false

  if (!ok) {
    return res.status(401).json({ message: "Credenciais inválidas." });
  }

  // Continua para gerar token...
});
```

#### 3. Atualização de Senha

```javascript
async function update(id, payload) {
  const data = { ...payload };

  // Se nova senha foi fornecida, criptografa
  if (data.senha) {
    data.senha = await bcrypt.hash(data.senha, 10);
  }

  const affected = await repo.update(id, data);

  return repo.findById(id);  // Retorna SEM senha
}
```

---

## Padrão de Tratamento de Erros

### 1. Lançamento de Erro (Service)

```javascript
async function create(payload) {
  // Validação
  if (!payload.email) {
    const error = new Error("Email é obrigatório");
    error.statusCode = 400;
    throw error;
  }

  // Email já existe
  const exists = await repo.findByEmail(payload.email);
  if (exists) {
    const error = new Error("Email já cadastrado");
    error.statusCode = 400;
    error.details = { field: "email" };
    throw error;
  }

  return repo.create(payload);
}
```

### 2. Captura e Repasse (Controller)

```javascript
async function create(req, res, next) {
  try {
    const created = await service.create(req.body);
    res.status(201).json(created);
  } catch (err) {
    // Repassa para errorHandler
    next(err);
  }
}
```

### 3. Tratamento Central (Middleware)

```javascript
function errorHandler(err, req, res, next) {
  console.error("Erro:", err);

  const status = err.statusCode || 500;
  const message = status === 500 
    ? "Erro interno no servidor." 
    : err.message;

  res.status(status).json({
    error: message,
    details: err.details ?? null
  });
}
```

### Códigos de Status Padronizados

```
200 OK              - Requisição bem-sucedida (GET, PUT)
201 Created         - Recurso criado (POST)
204 No Content      - Sucesso sem conteúdo (DELETE)

400 Bad Request     - Dados inválidos, campos ausentes
401 Unauthorized    - Token ausente ou inválido
403 Forbidden       - Usuário sem permissão (role)
404 Not Found       - Recurso não encontrado

500 Internal Error  - Erro no servidor
```

---

## Diagrama de Relacionamentos

### Banco de Dados

```
┌──────────────────────┐
│      USUARIOS        │
├──────────────────────┤
│ id (PK)              │
│ nome                 │
│ email (UNIQUE)       │
│ senha (HASH)         │
│ cpf (UNIQUE)         │
│ role (user|admin)    │
│ createdAt            │
│ updatedAt            │
└──────┬───────┬───────┘
       │       │
       │       ├──────────────┐
       │       │              │
       │       │              │
┌──────▼───────▼──┐   ┌───────▼────────┐
│   ENDERECOS     │   │    CONTATOS    │
├─────────────────┤   ├────────────────┤
│ id (PK)         │   │ id (PK)        │
│ idUsuario (FK)  │   │ idUsuario (FK) │
│ cep             │   │ numeroTelefone │
│ rua             │   │ createdAt      │
│ numero          │   │ updatedAt      │
│ complemento     │   └────────────────┘
│ bairro          │
│ cidade          │
│ estado          │
│ createdAt       │
│ updatedAt       │
└─────────────────┘

FK = Foreign Key (Chave Estrangeira)
PK = Primary Key (Chave Primária)
UNIQUE = Valor único no banco

Relacionamentos:
- 1 Usuário tem MUITOS Endereços (1:N)
- 1 Usuário tem MUITOS Contatos (1:N)
```

### API REST Structure

```
/auth
├── POST /login
    └─ Retorna: { tokenType, accessToken, expiresIn }

/api/v1/users (CRUD)
├── GET /          (Lista todos)
├── GET /:id       (Busca um)
├── POST /         (Cria novo) - Requer JWT
├── PUT /:id       (Atualiza) - Requer JWT
└── DELETE /:id    (Remove) - Requer JWT + admin

/api/v1/enderecos (CRUD)
├── GET /          (Lista todos)
├── GET /:id       (Busca um)
├── POST /         (Cria novo) - Requer JWT
├── PUT /:id       (Atualiza) - Requer JWT
└── DELETE /:id    (Remove) - Requer JWT + admin

/api/v1/contatos (CRUD)
├── GET /          (Lista todos)
├── GET /:id       (Busca um)
├── POST /         (Cria novo) - Requer JWT
├── PUT /:id       (Atualiza) - Requer JWT
└── DELETE /:id    (Remove) - Requer JWT + admin

/api-docs
└── GET / (Documentação Swagger/OpenAPI)
```

---

## Segurança - Checklist

✅ **Autenticação**
- Login com JWT
- Token com expiração
- Validação em rotas protegidas

✅ **Autorização**
- Verificação de roles (user, admin)
- Acesso diferenciado (DELETE apenas admin)

✅ **Criptografia**
- Bcrypt para senhas
- Salt rounds = 10
- bcrypt.compare() para verificação

✅ **Validação**
- Campos obrigatórios
- Tipos de dados
- Formatos (email, CPF, estado)

✅ **Dados Sensíveis**
- Senhas nunca em respostas
- Senhas não em logs
- Atributo 'senha' excluído com Sequelize

✅ **HTTPS (Recomendado em Produção)**
- Usar certificado SSL/TLS
- Redirecionar HTTP para HTTPS

✅ **Rate Limiting (Futuro)**
- Limitar requisições por IP
- Proteção contra brute force

✅ **CORS (Futuro)**
- Configurar origens permitidas
- Proteger contra requisições não autorizadas

---

**Documento de Arquitetura v1.0**
**Atualizado em: 2024-03-19**
