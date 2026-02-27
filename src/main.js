const logger = require('./services/logger');
const { config } = require('dotenv');
const swaggerUi = require('swagger-ui-express');
const cookieParser = require('cookie-parser');
const express = require('express');
const app = express();
const swaggerSetUp = require('./services/swagger-load/swagger.paths');
const errorHandler = require('./services/error-service/error.middleware');
const healthRoute = require('./auth/health.route');
const userRoutes = require('./user/user.route');
const authRoutes = require('./auth/auth.route');
const postRoutes = require('./post/post.route');
config();

const port = process.env.PORT || 3000;

app.use(cookieParser());
app.use(express.json());
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSetUp));

app.use('/v1/auth', authRoutes);
app.use('/v1/user', userRoutes);
app.use('/v1/post', postRoutes);
app.use('/', healthRoute);

app.use(errorHandler);
app.listen(port, () => {
    logger.info(`Server runing on the port: ${port}`);
});
