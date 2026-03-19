# 💡 Guia de Desenvolvimento e Aprimoramentos

Guia prático para entender, expandir e melhorar a API REST.

---

## 📖 Como Lê

r o Código

### 1. Estrutura de Pastas
```
src/
├── routes/      ← COMECE AQUI (Endpoints)
├── controllers/ ← DEPOIS (Lógica básica)
├── services/    ← DEPOIS (Lógica de negócio)
├── repositories/← DEPOIS (Banco de dados)
└── database/    ← MODELS (Estrutura)
```

**Fluxo de Leitura Recomendado:**

1. Abra `src/routes/users.routes.js` para ver os endpoints
2. Abra `src/controllers/usuario.controller.js` para ver o fluxo
3. Abra `src/services/usuario.service.js` para ver a lógica
4. Abra `src/repositories/usuario.repository.js` para ver as queries
5. Abra `src/database/models/usuario.model.js` para ver a estrutura

### 2. Exemplo: Entender POST /api/v1/users

**Passo 1:** Ver rota definida
```javascript
// routes/users.routes.js
router.post("/", 
  authenticateToken, 
  authorizeRoles(["user", "admin"]), 
  controller.create
);
```

**Passo 2:** Ver controller
```javascript
// controllers/usuario.controller.js
async function create(req, res, next) {
  try {
    const created = await service.create(req.body);
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
}
```

**Passo 3:** Ver service
```javascript
// services/usuario.service.js
async function create(payload) {
  // Criptografa senha
  const senha = await bcrypt.hash(payload.senha, 10);
  
  // Cria usuário
  const novo = await repo.create({ ...payload, senha });
  
  // Retorna sem senha
  return repo.findById(novo.id);
}
```

**Passo 4:** Ver repository
```javascript
// repositories/usuario.repository.js
function create(data) {
  return Usuario.create(data);  // Insere no banco
}
```

**Passo 5:** Ver model
```javascript
// database/models/usuario.model.js
const Usuario = sequelize.define("Usuario", {
  id: { type: DataTypes.INTEGER, primaryKey: true },
  nome: { type: DataTypes.STRING(120), allowNull: false },
  email: { type: DataTypes.STRING(150), unique: true },
  senha: { type: DataTypes.STRING(120), allowNull: false },
  role: { type: DataTypes.STRING(50), defaultValue: "user" }
});
```

---

## 🚀 Adicionando um Novo Endpoint

### Exemplo: Adicionar endpoint de Perfil de Usuário

**Passo 1: Criar o Model** (se necessário)
```javascript
// database/models/perfil.model.js
module.exports = (sequelize, DataTypes) => {
  const Perfil = sequelize.define("Perfil", {
    id: { type: DataTypes.INTEGER, primaryKey: true },
    idUsuario: { type: DataTypes.INTEGER, allowNull: false },
    bio: { type: DataTypes.TEXT },
    avatar: { type: DataTypes.STRING },
    dataCriacao: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
  }, {
    tableName: "perfis",
    timestamps: true
  });

  Perfil.associate = (models) => {
    Perfil.belongsTo(models.Usuario, { foreignKey: "idUsuario" });
  };

  return Perfil;
};
```

**Passo 2: Criar o Repository**
```javascript
// repositories/perfil.repository.js
const { Perfil, Usuario } = require("../database/models");

function findAll() {
  return Perfil.findAll({
    include: [{ model: Usuario, as: "usuario", attributes: { exclude: ["senha"] } }]
  });
}

function findByIdUsuario(idUsuario) {
  return Perfil.findOne({
    where: { idUsuario },
    include: [{ model: Usuario, as: "usuario", attributes: { exclude: ["senha"] } }]
  });
}

function create(data) {
  return Perfil.create(data);
}

async function update(id, data) {
  const [affected] = await Perfil.update(data, { where: { id } });
  return affected;
}

function remove(id) {
  return Perfil.destroy({ where: { id } });
}

module.exports = { findAll, findByIdUsuario, create, update, remove };
```

**Passo 3: Criar o Service**
```javascript
// services/perfil.service.js
const repo = require("../repositories/perfil.repository");

function list() {
  return repo.findAll();
}

function getByIdUsuario(idUsuario) {
  return repo.findByIdUsuario(idUsuario);
}

async function create(payload) {
  if (!payload.idUsuario) {
    const error = new Error("idUsuario é obrigatório");
    error.statusCode = 400;
    throw error;
  }

  const novo = await repo.create(payload);
  return novo;
}

async function update(id, payload) {
  const affected = await repo.update(id, payload);
  if (!affected) return null;
  return repo.findById(id);
}

async function remove(id) {
  const affected = await repo.remove(id);
  return affected > 0;
}

module.exports = { list, getByIdUsuario, create, update, remove };
```

**Passo 4: Criar o Controller**
```javascript
// controllers/perfil.controller.js
const service = require("../services/perfil.service");

async function list(req, res, next) {
  try {
    const data = await service.list();
    res.json(data);
  } catch (err) {
    next(err);
  }
}

async function getByIdUsuario(req, res, next) {
  try {
    const { idUsuario } = req.params;
    const data = await service.getByIdUsuario(idUsuario);
    if (!data) {
      return res.status(404).json({ message: "Perfil não encontrado" });
    }
    res.json(data);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const created = await service.create(req.body);
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const { id } = req.params;
    const updated = await service.update(id, req.body);
    if (!updated) {
      return res.status(404).json({ message: "Perfil não encontrado" });
    }
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const { id } = req.params;
    const ok = await service.remove(id);
    if (!ok) {
      return res.status(404).json({ message: "Perfil não encontrado" });
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = { list, getByIdUsuario, create, update, remove };
```

**Passo 5: Criar as Routes**
```javascript
// routes/perfis.routes.js
const express = require("express");
const controller = require("../controllers/perfil.controller");
const { authenticateToken } = require("../middlewares/authenticateToken");
const { authorizeRoles } = require("../middlewares/authorizeRoles");

const router = express.Router();

/**
 * @swagger
 * /api/v1/perfis:
 *   get:
 *     summary: Lista todos os perfis
 *     tags: [Perfis]
 *     responses:
 *       200:
 *         description: Lista de perfis
 */
router.get("/", controller.list);

/**
 * @swagger
 * /api/v1/perfis/usuario/{idUsuario}:
 *   get:
 *     summary: Busca perfil de um usuário
 *     tags: [Perfis]
 *     parameters:
 *       - in: path
 *         name: idUsuario
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Perfil encontrado
 *       404:
 *         description: Perfil não encontrado
 */
router.get("/usuario/:idUsuario", controller.getByIdUsuario);

/**
 * @swagger
 * /api/v1/perfis:
 *   post:
 *     summary: Cria um novo perfil
 *     tags: [Perfis]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               idUsuario:
 *                 type: integer
 *               bio:
 *                 type: string
 *               avatar:
 *                 type: string
 *     responses:
 *       201:
 *         description: Perfil criado
 */
router.post("/", authenticateToken, authorizeRoles(["user", "admin"]), controller.create);

/**
 * @swagger
 * /api/v1/perfis/{id}:
 *   put:
 *     summary: Atualiza um perfil
 *     tags: [Perfis]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Perfil atualizado
 */
router.put("/:id", authenticateToken, authorizeRoles(["user", "admin"]), controller.update);

/**
 * @swagger
 * /api/v1/perfis/{id}:
 *   delete:
 *     summary: Remove um perfil
 *     tags: [Perfis]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Perfil removido
 */
router.delete("/:id", authenticateToken, authorizeRoles(["admin"]), controller.remove);

module.exports = router;
```

**Passo 6: Registrar a Rota no app.js**
```javascript
// app.js
const perfisRoutes = require("./routes/perfis.routes");

// ...

app.use("/api/v1/perfis", perfisRoutes);
```

---

## 📝 Melhorias Futuras

### 1. Validação Robusta (Joi ou Yup)

**Antes:**
```javascript
if (!payload.email) {
  throw new Error("Email obrigatório");
}
```

**Depois:**
```javascript
const schema = Joi.object({
  email: Joi.string().email().required(),
  senha: Joi.string().min(8).required(),
  nome: Joi.string().max(120).required()
});

const { error, value } = schema.validate(payload);
if (error) {
  const err = new Error(error.details[0].message);
  err.statusCode = 400;
  throw err;
}
```

**Instalação:**
```bash
npm install joi
```

### 2. Paginação

**Antes:**
```javascript
function findAll() {
  return Usuario.findAll();  // Retorna todos!
}
```

**Depois:**
```javascript
function findAll(page = 1, limit = 10) {
  const offset = (page - 1) * limit;
  return Usuario.findAndCountAll({
    limit,
    offset,
    order: [['createdAt', 'DESC']]
  });
}

// Controller
async function list(req, res, next) {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  
  const { count, rows } = await service.list(page, limit);
  
  res.json({
    data: rows,
    pagination: {
      total: count,
      page,
      limit,
      pages: Math.ceil(count / limit)
    }
  });
}
```

**Uso:**
```
GET /api/v1/users?page=1&limit=20
```

### 3. Filtros e Busca

```javascript
async function find(filters = {}) {
  const where = {};
  
  if (filters.nome) {
    where.nome = { [Op.like]: `%${filters.nome}%` };
  }
  
  if (filters.email) {
    where.email = { [Op.like]: `%${filters.email}%` };
  }
  
  if (filters.role) {
    where.role = filters.role;
  }
  
  return Usuario.findAll({ where });
}

// Uso
GET /api/v1/users?nome=João&role=admin
```

### 4. Testes Unitários (Jest)

```bash
npm install --save-dev jest
```

**Exemplo de teste:**
```javascript
// tests/usuario.service.test.js
describe("UsuarioService", () => {
  describe("create", () => {
    it("deve criar um usuário com senha criptografada", async () => {
      const payload = {
        nome: "João",
        email: "joao@test.com",
        senha: "senha123"
      };
      
      const result = await service.create(payload);
      
      expect(result.id).toBeDefined();
      expect(result.nome).toBe("João");
      expect(result.senha).toBeUndefined();  // Não retorna senha!
    });
    
    it("deve lançar erro se email inválido", async () => {
      const payload = {
        nome: "João",
        email: "email_invalido",
        senha: "senha123"
      };
      
      expect(() => service.create(payload)).rejects.toThrow();
    });
  });
});
```

### 5. Refresh Tokens

```javascript
// Além do accessToken, retorna refreshToken com expiração maior
const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: "15m" });
const refreshToken = jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: "7d" });

return res.json({
  accessToken,
  refreshToken,
  expiresIn: "15m"
});

// Endpoint para renovar token
router.post("/refresh", (req, res) => {
  const { refreshToken } = req.body;
  
  const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET);
  const newAccessToken = jwt.sign(decoded, JWT_SECRET, { expiresIn: "15m" });
  
  res.json({ accessToken: newAccessToken });
});
```

### 6. Rate Limiting

```bash
npm install express-rate-limit
```

```javascript
const rateLimit = require("express-rate-limit");

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutos
  max: 5,                     // 5 tentativas
  message: "Muitas tentativas de login"
});

router.post("/login", loginLimiter, async (req, res) => {
  // ...
});
```

### 7. Logging Avançado (Winston)

```bash
npm install winston
```

```javascript
const winston = require("winston");

const logger = winston.createLogger({
  level: "info",
  format: winston.format.json(),
  defaultMeta: { service: "api" },
  transports: [
    new winston.transports.File({ filename: "error.log", level: "error" }),
    new winston.transports.File({ filename: "combined.log" })
  ]
});

// Uso
logger.info("Usuário criado", { userId: 1 });
logger.error("Erro ao conectar", { error: err });
```

### 8. Documentação Automática de Código (JSDoc)

```javascript
/**
 * Cria um novo usuário no sistema
 * 
 * @async
 * @param {Object} payload - Dados do usuário
 * @param {string} payload.nome - Nome completo (máx 120 chars)
 * @param {string} payload.email - Email único
 * @param {string} payload.senha - Senha (será criptografada)
 * @param {string} [payload.cpf] - CPF único (opcional)
 * @returns {Promise<Object>} Usuário criado (sem senha)
 * @throws {Error} Se campos obrigatórios faltam
 * 
 * @example
 * const user = await usuarioService.create({
 *   nome: "João",
 *   email: "joao@example.com",
 *   senha: "segura123"
 * });
 */
async function create(payload) {
  // ...
}
```

### 9. CORS (Cross-Origin Resource Sharing)

```bash
npm install cors
```

```javascript
const cors = require("cors");

app.use(cors({
  origin: "http://localhost:3000",
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));
```

### 10. Environment para Diferentes Modos

```javascript
// .env.development
NODE_ENV=development
DB_HOST=localhost
DB_NAME=api_dev
JWT_SECRET=dev_secret

// .env.production
NODE_ENV=production
DB_HOST=prod.db.com
DB_NAME=api_prod
JWT_SECRET=prod_secret_muito_seguro
```

```javascript
// app.js
require("dotenv").config({ path: `.env.${process.env.NODE_ENV || 'development'}` });
```

---

## 🧪 Testando Melhorias

### Testar Validação com Joi

```bash
curl -X POST http://localhost:3000/api/v1/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"nome":"Jo","email":"invalido"}'  # Email inválido!
```

**Response:**
```json
{
  "error": "email deve ser um email válido",
  "details": null
}
```

### Testar Paginação

```bash
curl -X GET "http://localhost:3000/api/v1/users?page=1&limit=5"
```

**Response:**
```json
{
  "data": [...],
  "pagination": {
    "total": 42,
    "page": 1,
    "limit": 5,
    "pages": 9
  }
}
```

---

## 🔍 Debugging

### Usar Debugger do Node.js

```bash
# Terminal 1
node --inspect src/server.js

# Terminal 2 (Chrome DevTools)
chrome://inspect
```

### Console.log Estratégico

```javascript
async function create(payload) {
  console.log("📥 Recebido:", payload);
  
  const senha = await bcrypt.hash(payload.senha, 10);
  console.log("🔒 Senha criptografada");
  
  const novo = await repo.create({ ...payload, senha });
  console.log("✅ Usuário criado com ID:", novo.id);
  
  const final = await repo.findById(novo.id);
  console.log("📤 Retornando:", final);
  
  return final;
}
```

### Testar com Swagger UI

1. Acesse http://localhost:3000/api-docs
2. Authorize com token
3. Try out cada endpoint
4. Veja Response bodies completos

---

## 📚 Recursos para Aprender

### Node.js & Express
- [Express.js Official Docs](https://expressjs.com)
- [Node.js Official Docs](https://nodejs.org/docs)

### Sequelize ORM
- [Sequelize Docs](https://sequelize.org)
- [Sequelize Associations](https://sequelize.org/docs/associations)

### JWT
- [JWT.io](https://jwt.io)
- [JWT Best Practices](https://tools.ietf.org/html/rfc7519)

### Bcrypt
- [Bcryptjs Docs](https://github.com/dcodeIO/bcrypt.js)

### Swagger/OpenAPI
- [Swagger.io](https://swagger.io)
- [OpenAPI Spec](https://spec.openapis.org)

---

**Guia de Desenvolvimento v1.0**
**Última atualização: 2024-03-19**
