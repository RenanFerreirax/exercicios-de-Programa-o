const swaggerJsdoc = require('swagger-jsdoc');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'API REST - Gestão de Usuários, Endereços e Contatos',
            version: '1.0.0',
            description: 'API RESTful completa desenvolvida com Node.js, Express, Sequelize e MySQL com autenticação JWT e documentação Swagger.',
            contact: {
                name: 'API Support',
                email: 'support@api.com'
            }
        },
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                    description: 'Token JWT obtido através do endpoint /auth/login'
                }
            },
            schemas: {
                Usuario: {
                    type: 'object',
                    properties: {
                        id: { type: 'integer', example: 1 },
                        nome: { type: 'string', example: 'João Silva' },
                        email: { type: 'string', example: 'joao@example.com' },
                        dataNascimento: { type: 'string', format: 'date', example: '1990-05-15' },
                        rg: { type: 'string', example: '123456789' },
                        cpf: { type: 'string', example: '12345678900' },
                        role: { type: 'string', enum: ['user', 'admin'], example: 'user' },
                        createdAt: { type: 'string', format: 'date-time' },
                        updatedAt: { type: 'string', format: 'date-time' }
                    }
                },
                Endereco: {
                    type: 'object',
                    properties: {
                        id: { type: 'integer', example: 1 },
                        idUsuario: { type: 'integer', example: 1 },
                        cep: { type: 'string', example: '01310-100' },
                        rua: { type: 'string', example: 'Rua Exemplo' },
                        numero: { type: 'string', example: '123' },
                        complemento: { type: 'string', example: 'Apto 45' },
                        bairro: { type: 'string', example: 'Centro' },
                        cidade: { type: 'string', example: 'São Paulo' },
                        estado: { type: 'string', example: 'SP' },
                        createdAt: { type: 'string', format: 'date-time' },
                        updatedAt: { type: 'string', format: 'date-time' }
                    }
                },
                Contato: {
                    type: 'object',
                    properties: {
                        id: { type: 'integer', example: 1 },
                        idUsuario: { type: 'integer', example: 1 },
                        numeroTelefone: { type: 'string', example: '11987654321' },
                        createdAt: { type: 'string', format: 'date-time' },
                        updatedAt: { type: 'string', format: 'date-time' }
                    }
                },
                Error: {
                    type: 'object',
                    properties: {
                        message: { type: 'string', example: 'Erro ao processar requisição' },
                        error: { type: 'string', example: 'Erro interno no servidor.' }
                    }
                }
            }
        },
        servers: [
            {
                url: 'http://localhost:3000',
                description: 'Servidor local de desenvolvimento'
            }
        ]
    },
    apis: ['./src/routes/*.js']
};

const swaggerSpec = swaggerJsdoc(options);
module.exports = swaggerSpec; 