/**
 * Arquivo Principal da Aplicação Express
 * 
 * Responsável por:
 * - Configurar middlewares
 * - Conectar ao banco de dados
 * - Registrar rotas
 * - Configurar Swagger
 * 
 * ORDEM IMPORTANTE DOS MIDDLEWARES:
 * 1. dotenv - carrega variáveis de ambiente
 * 2. express.json - transforma requisições em JSON
 * 3. logger - registra todas as requisições
 * 4. swagger-ui - documentação
 * 5. rotas - endpoints da API
 * 6. notFound - rotas não encontradas
 * 7. errorHandler - tratamento de erros (DEVE SER O ÚLTIMO)
 */

const express = require("express");
const path = require("path");
const swaggerUi = require('swagger-ui-express'); 
const swaggerSpec = require('./docs/swagger'); 

const logger = require("./middlewares/logger");
const notFound = require("./middlewares/notFound");
const errorHandler = require("./middlewares/errorHandler");

const usersRoutes = require("./routes/users.routes");
const enderecosRoutes = require("./routes/enderecos.routes");
const contatosRoutes = require("./routes/contatos.routes");
const authRoutes = require("./routes/auth.routes");

// Carrega variáveis de ambiente do arquivo .env
require("dotenv").config();
require("dotenv").config({ path: path.resolve(__dirname, ".env") });

// Importa modelos e inicializa conexão com banco de dados
const db = require("./database/models");

// Cria instância Express
const app = express();

/**
 * CONEXÃO COM BANCO DE DADOS
 */
db.sequelize.authenticate()
  .then(() => {
    console.log("✓ Banco de dados conectado com sucesso!");
  })
  .catch((err) => {
    console.error("✗ Erro ao conectar no banco de dados:", err);
    process.exit(1); // Encerra a aplicação se não conseguir conectar
  });

/**
 * MIDDLEWARES GLOBAIS
 */

// Transforma requisições JSON em objetos JavaScript
app.use(express.json());

// Logger - registra todas as requisições
// Exemplo de saída: [2024-03-19T10:30:45.123Z] GET /api/v1/users
app.use(logger);

/**
 * SWAGGER - Documentação da API
 * Disponível em: http://localhost:3000/api-docs
 */
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

/**
 * ROTAS DA API
 */

// Autenticação (sem proteção)
app.use("/auth", authRoutes);

// Usuários
app.use("/api/v1/users", usersRoutes);

// Endereços
app.use("/api/v1/enderecos", enderecosRoutes);

// Contatos
app.use("/api/v1/contatos", contatosRoutes);

/**
 * MIDDLEWARES DE FINALIZAÇÃO
 */

// Rota não encontrada (404)
// Deve estar ANTES do errorHandler
app.use(notFound);

// Tratamento de erros
// DEVE SER O ÚLTIMO MIDDLEWARE REGISTRADO
app.use(errorHandler);

module.exports = app;

