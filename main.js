const logger = require('./utils/logger');
const { config } = require('dotenv');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');
const cookieParser = require('cookie-parser');
const express = require('express');
const app = express();
const healthRoute = require('./routes/health.route');
const loginRoute = require('./routes/auth/login.route');
const registerRoute = require('./routes/auth/register.route');
const logoutRoute = require('./routes/auth/logout.route');
const newTokenRoute = require('./routes/auth/new.token.route');
const getProfileRoute = require('./routes/profile/get.profile.route');
const updateProfileRoute = require('./routes/profile/update.profile.route');
const createPostRoute = require('./routes/post/create.post.route');
const updatePostRoute = require('./routes/post/update.post.route');
const getPostRoute = require('./routes/post/get.posts.route');
const deletePostRoute = require('./routes/post/delete.post.route');
config();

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
    apis: ['./routes/*.js', './routes/**/*.js'], // change the routes add all routes to the apis.
});

app.use(cookieParser());
app.use(express.json());
app.use('/docs', swaggerUi.serve, swaggerUi.setup(sawggerDocs));
app.use('/', healthRoute);
app.use('/', loginRoute);
app.use('/', registerRoute);
app.use('/', logoutRoute);
app.use('/', newTokenRoute);
app.use('/', getProfileRoute);
app.use('/', updateProfileRoute);
app.use('/', createPostRoute);
app.use('/', updatePostRoute);
app.use('/', getPostRoute);
app.use('/', deletePostRoute);
app.listen(port, () => {
    logger.info(`Server runing on the port: ${port}`);
});
