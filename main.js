const logger = require('./utils/logger');
const { config } = require('dotenv');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');
config();
const express = require('express');
const app = express();
const healthRoute = require('./routes/health.route');

const port = process.env.PORT || 3000;

const sawggerDocs = swaggerJsdoc({
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'My API',
            version: '1.0',
            description: 'API Documentation using Swagger to describe HomeWork',
        },
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
        },
        security: [
            {
                bearerAuth: [],
            },
        ],
    },
    apis: ['./routes/*.js'],
});

app.use('/docs', swaggerUi.serve, swaggerUi.setup(sawggerDocs));
app.use('/', healthRoute);

app.listen(port, () => {
    logger.info(`Server runing on the port: ${port}`);
});
