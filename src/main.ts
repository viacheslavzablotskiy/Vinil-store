import { config } from 'dotenv';
import logger from './utils/logger';
import swaggerUi from 'swagger-ui-express';
import cookieParser from 'cookie-parser';
import express from 'express';
const app = express();
import { errorHandler } from './middlewares/error.middleware';
import healthRoute from './auth/health.route';
import userRoutes from './user/user.routes';
import authRoutes from './auth/auth.routes';
import postRoutes from './post/post.routes';
import { getPathsAndComponents } from './utils/swagger.load';

config();

const port: number = Number(process.env.PORT) || 3000;

app.use(cookieParser());
app.use(express.json());
app.use('/docs', swaggerUi.serve, swaggerUi.setup(getPathsAndComponents()));

app.use('/v1/auth', authRoutes);
app.use('/v1/user', userRoutes);
app.use('/v1/post', postRoutes);
app.use('/', healthRoute);

app.use(errorHandler);
app.listen(port, () => {
    logger.info(`Server runing on the port: ${port}`);
});
